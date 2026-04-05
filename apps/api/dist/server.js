import "dotenv/config";
import Fastify from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import { z } from "zod";
import { Pool } from "pg";
import { customAlphabet } from "nanoid";
import { simpleParser } from "mailparser";
import sanitizeHtml from "sanitize-html";
import cron from "node-cron";
import Redis from "ioredis";
const env = z
    .object({
    NODE_ENV: z.string().default("development"),
    WEB_ORIGIN: z.string().default("http://localhost:3000"),
    API_BASE_URL: z.string().default("http://localhost:3001"),
    DATABASE_URL: z.string().default("postgres://m2u:m2u@localhost:5432/m2u"),
    REDIS_URL: z.string().optional(),
    TURNSTILE_SECRET_KEY: z.string().optional(),
    TURNSTILE_BYPASS: z.string().optional(),
    INBOUND_API_KEY: z.string().default("change_me"),
    TRUST_PROXY: z.string().optional(),
    MAILBOX_TTL_DAYS: z.coerce.number().int().positive().default(7),
    EMAIL_TTL_HOURS: z.coerce.number().int().positive().default(24),
    AUTO_LIMIT_PER_MIN: z.coerce.number().int().positive().default(30),
    CUSTOM_LIMIT_PER_MIN: z.coerce.number().int().positive().default(5),
    AUTO_LIMIT_PER_DAY: z.coerce.number().int().positive().default(20),
    SEED_DOMAINS: z.string().optional()
})
    .parse(process.env);
const pool = new Pool({ connectionString: env.DATABASE_URL, max: 20 });
const redis = env.REDIS_URL ? new Redis(env.REDIS_URL) : null;
// Use Fastify's built-in Pino logger for better performance
function resolveTrustProxy(value) {
    if (!value)
        return "loopback,linklocal,uniquelocal";
    if (value === "true")
        return true;
    if (value === "false")
        return false;
    const asNumber = Number(value);
    if (!Number.isNaN(asNumber))
        return asNumber;
    return value;
}
const app = Fastify({
    logger: env.NODE_ENV === "production"
        ? {
            level: "info",
            // Reduce log overhead in production with minimal serialization
            serializers: {
                req(request) {
                    return {
                        method: request.method,
                        url: request.url,
                        remoteAddress: request.ip
                    };
                },
                res(reply) {
                    return {
                        statusCode: reply.statusCode
                    };
                }
            }
        }
        : {
            level: "debug",
            transport: {
                target: "pino-pretty",
                options: {
                    translateTime: "HH:MM:ss Z",
                    ignore: "pid,hostname"
                }
            }
        },
    // Trust proxy headers from Cloudflare/reverse proxy
    trustProxy: resolveTrustProxy(env.TRUST_PROXY),
    // Limit body size to 10MB (default is 1MB)
    bodyLimit: 10 * 1024 * 1024,
    // Connection timeout to prevent hanging connections
    connectionTimeout: 30000,
    // Keep-alive timeout (slightly higher than typical load balancer timeout)
    keepAliveTimeout: 65000,
    // Request timeout to prevent slow requests
    requestTimeout: 10000
});
const inboundKeyUnsafe = env.INBOUND_API_KEY === "change_me";
if (inboundKeyUnsafe) {
    app.log.error("INBOUND_API_KEY is using the default value 'change_me'. Please set a secure value.");
    app.log.error("Service cannot start with insecure configuration.");
    process.exit(1);
}
await app.register(cors, {
    origin: env.WEB_ORIGIN,
    credentials: true
});
await app.register(helmet, {
    // API-only server; CSP is not needed here.
    contentSecurityPolicy: false
});
// Global error handler
app.setErrorHandler((error, request, reply) => {
    request.log.error({ err: error, url: request.url }, "Request error");
    if (error instanceof z.ZodError) {
        return reply.code(400).send({ error: "validation_failed", details: error.errors });
    }
    reply.code(500).send({ error: "internal_error" });
});
// Security: token and view_token use 32 chars for high entropy
// local_part now uses 16 chars (was 10) for better protection against enumeration
const tokenGen = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 32);
const viewTokenGen = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 32);
const localGen = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 16);
function getClientKey(req) {
    // Prioritize Cloudflare's real IP (cannot be spoofed when using Cloudflare)
    const cfIp = req.headers["cf-connecting-ip"];
    if (cfIp) {
        // Use Cloudflare IP (most trustworthy) + user agent
        const ua = req.headers["user-agent"] || "unknown";
        return `cf:${cfIp}:${ua}`;
    }
    // Fallback to X-Forwarded-For
    const xff = req.headers["x-forwarded-for"];
    const rawIp = xff || req.ip || "unknown";
    const ip = Array.isArray(rawIp) ? rawIp[0] : String(rawIp).split(",")[0].trim();
    const ua = req.headers["user-agent"] || "unknown";
    // Add language and encoding to fingerprint (harder to spoof)
    const acceptLang = (req.headers["accept-language"] || "").slice(0, 10);
    const acceptEnc = (req.headers["accept-encoding"] || "").slice(0, 10);
    // Create composite fingerprint
    return `${ip}:${ua.slice(0, 50)}:${acceptLang}:${acceptEnc}`;
}
const memoryLimits = new Map();
setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of memoryLimits.entries()) {
        if (entry.resetAt <= now)
            memoryLimits.delete(key);
    }
}, 60000).unref?.();
// ========================================================================
// REDIS KEY MANAGEMENT
// ========================================================================
// Redis 键命名规范：
// - rl:{key}           : Rate limit counters (with TTL)
// - mailbox:{token}*   : Mailbox-related cache (cleaned by unified cleanup)
// - auto_count:{key}   : Daily creation counters (with TTL)
// 
// 所有临时键必须设置 TTL，避免内存泄漏
// ========================================================================
async function rateLimit(key, limit, windowSeconds) {
    if (redis) {
        const bucket = `rl:${key}`;
        const count = await redis.incr(bucket);
        if (count === 1) {
            // 确保所有 Redis 键都有 TTL，防止内存泄漏
            await redis.expire(bucket, windowSeconds);
        }
        return { allowed: count <= limit, remaining: Math.max(0, limit - count) };
    }
    const now = Date.now();
    const entry = memoryLimits.get(key);
    if (!entry || entry.resetAt <= now) {
        memoryLimits.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
        return { allowed: true, remaining: limit - 1 };
    }
    entry.count += 1;
    memoryLimits.set(key, entry);
    return { allowed: entry.count <= limit, remaining: Math.max(0, limit - entry.count) };
}
async function verifyTurnstile(token, remoteIp) {
    if (!env.TURNSTILE_SECRET_KEY) {
        if (env.TURNSTILE_BYPASS === "true")
            return { ok: true };
        return { ok: false, reason: "Turnstile secret not configured" };
    }
    if (!token)
        return { ok: false, reason: "Missing Turnstile token" };
    try {
        const form = new URLSearchParams();
        form.set("secret", env.TURNSTILE_SECRET_KEY);
        form.set("response", token);
        // Add remoteip parameter as recommended by Cloudflare docs
        if (remoteIp) {
            form.set("remoteip", remoteIp);
        }
        const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
            method: "POST",
            body: form,
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            }
        });
        if (!res.ok) {
            app.log.error({ status: res.status }, "Turnstile API returned error");
            return { ok: false, reason: "Turnstile API error" };
        }
        const data = await res.json();
        if (!data.success && data["error-codes"]?.length > 0) {
            app.log.warn({ errors: data["error-codes"] }, "Turnstile verification failed");
        }
        return { ok: Boolean(data.success), reason: data["error-codes"]?.[0] };
    }
    catch (error) {
        app.log.error(error, "Turnstile verification exception");
        return { ok: false, reason: "Turnstile verification failed" };
    }
}
const streams = new Map();
function publish(token, payload) {
    const set = streams.get(token);
    if (!set)
        return;
    const data = `event: mail\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const res of set) {
        res.write(data);
    }
}
async function getMailboxByToken(token) {
    try {
        const { rows } = await pool.query("SELECT * FROM mailboxes WHERE token = $1 AND expires_at > NOW()", [token]);
        return rows[0];
    }
    catch (err) {
        app.log.error(err, "getMailboxByToken failed");
        throw err;
    }
}
// Security: Verify both mailbox token and view_token for message access
async function getMailboxByViewToken(token, viewToken) {
    try {
        const { rows } = await pool.query("SELECT * FROM mailboxes WHERE token = $1 AND view_token = $2 AND expires_at > NOW()", [token, viewToken]);
        return rows[0];
    }
    catch (err) {
        app.log.error(err, "getMailboxByViewToken failed");
        throw err;
    }
}
async function getDomains() {
    try {
        const { rows } = await pool.query("SELECT domain FROM domains WHERE is_active = TRUE ORDER BY domain");
        return rows
            .map((r) => r.domain)
            .filter((domain) => domain !== "localhost" && domain !== "127.0.0.1");
    }
    catch (err) {
        app.log.error(err, "getDomains failed");
        return [];
    }
}
async function ensureDomains() {
    if (!env.SEED_DOMAINS)
        return;
    const domains = env.SEED_DOMAINS
        .split(",")
        .map((d) => d.trim())
        .filter((d) => d && d !== "localhost" && d !== "127.0.0.1");
    if (domains.length === 0)
        return;
    const values = domains.map((_, i) => `($${i + 1})`).join(",");
    await pool.query(`INSERT INTO domains (domain) VALUES ${values}
     ON CONFLICT (domain) DO UPDATE SET is_active = TRUE`, domains);
}
await ensureDomains();
app.get("/v1/domains", async () => {
    const domains = await getDomains();
    return { domains };
});
app.get("/health", async () => {
    return { ok: true };
});
// Cleanup metrics monitoring endpoint
// 提供可观测性：查看最近的清理指标和统计信息
app.get("/v1/admin/cleanup-stats", async (req, reply) => {
    try {
        // 获取待清理数据统计
        const [expiredEmails, expiredMailboxes, totalEmails, totalMailboxes] = await Promise.all([
            pool.query("SELECT COUNT(*) as count FROM emails WHERE expires_at < NOW()"),
            pool.query("SELECT COUNT(*) as count FROM mailboxes WHERE expires_at < NOW()"),
            pool.query("SELECT COUNT(*) as count FROM emails"),
            pool.query("SELECT COUNT(*) as count FROM mailboxes")
        ]);
        return {
            status: "ok",
            timestamp: new Date().toISOString(),
            pending_cleanup: {
                emails: parseInt(expiredEmails.rows[0].count),
                mailboxes: parseInt(expiredMailboxes.rows[0].count)
            },
            current_totals: {
                emails: parseInt(totalEmails.rows[0].count),
                mailboxes: parseInt(totalMailboxes.rows[0].count)
            },
            retention_policy: {
                mailbox_ttl_days: env.MAILBOX_TTL_DAYS,
                email_ttl_hours: env.EMAIL_TTL_HOURS
            }
        };
    }
    catch (err) {
        app.log.error(err, "Failed to retrieve cleanup stats");
        reply.code(500);
        return { error: "Failed to retrieve stats" };
    }
});
// Manual cleanup trigger endpoint (for emergency situations)
// 手动触发清理，用于紧急情况或测试
app.post("/v1/admin/cleanup-trigger", async (req, reply) => {
    try {
        app.log.info("Manual cleanup triggered");
        const metrics = await performUnifiedCleanup();
        return {
            status: metrics.failedOperations > 0 ? "partial_success" : "success",
            metrics
        };
    }
    catch (err) {
        app.log.error(err, "Manual cleanup failed");
        reply.code(500);
        return { error: "Cleanup failed" };
    }
});
// Image proxy endpoint to prevent tracking pixels
app.get("/v1/image-proxy", async (req, reply) => {
    const { url } = z.object({ url: z.string().url() }).parse(req.query);
    try {
        // Validate URL scheme
        const parsedUrl = new URL(url);
        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            reply.code(400);
            return { error: "Invalid URL scheme" };
        }
        // Check cache first (24-hour cache for images)
        const cacheKey = `img:${Buffer.from(url).toString("base64")}`;
        if (redis) {
            const cached = await redis.getBuffer(cacheKey);
            if (cached) {
                const metadata = await redis.hgetall(`${cacheKey}:meta`);
                reply.header("Content-Type", metadata.contentType || "image/png");
                reply.header("Cache-Control", "public, max-age=86400");
                reply.header("X-Cache", "HIT");
                return reply.send(cached);
            }
        }
        // Fetch image with safety limits
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        const response = await fetch(url, {
            signal: controller.signal,
            headers: {
                "User-Agent": "M2U-ImageProxy/1.0",
            },
            redirect: "follow",
        });
        clearTimeout(timeout);
        if (!response.ok) {
            reply.code(502);
            return { error: "Failed to fetch image" };
        }
        // Validate content type
        const contentType = response.headers.get("content-type") || "";
        if (!contentType.startsWith("image/")) {
            reply.code(400);
            return { error: "Not an image" };
        }
        // Size limit: 5MB
        const contentLength = response.headers.get("content-length");
        if (contentLength && parseInt(contentLength) > 5 * 1024 * 1024) {
            reply.code(413);
            return { error: "Image too large" };
        }
        const buffer = Buffer.from(await response.arrayBuffer());
        // Cache for 24 hours
        if (redis) {
            await redis.setex(cacheKey, 86400, buffer);
            await redis.hset(`${cacheKey}:meta`, "contentType", contentType);
            await redis.expire(`${cacheKey}:meta`, 86400);
        }
        reply.header("Content-Type", contentType);
        reply.header("Cache-Control", "public, max-age=86400");
        reply.header("X-Cache", "MISS");
        return reply.send(buffer);
    }
    catch (err) {
        app.log.error({ url, error: err.message }, "Image proxy failed");
        reply.code(502);
        return { error: "Failed to proxy image" };
    }
});
app.post("/v1/mailboxes/auto", async (req) => {
    const body = z
        .object({ token: z.string().optional() })
        .parse(req.body ?? {});
    const limit = env.AUTO_LIMIT_PER_MIN;
    const rl = await rateLimit(`auto:${getClientKey(req)}`, limit, 60);
    if (!rl.allowed) {
        app.log.warn({ type: "auto", ip: getClientKey(req) }, "Rate limit exceeded");
        return { error: "rate_limited" };
    }
    // Check 24-hour limit using Redis cache for better performance
    const clientKey = getClientKey(req);
    const today = new Date().toISOString().split("T")[0];
    let count = 0;
    if (redis) {
        const key = `auto_count:${clientKey}:${today}`;
        count = await redis.incr(key);
        if (count === 1) {
            await redis.expire(key, 86400);
        }
    }
    else {
        const oneDayAgo = new Date(Date.now() - 86400000);
        const { rows: autoCount } = await pool.query("SELECT COUNT(*)::int AS count FROM mailboxes WHERE is_custom = FALSE AND client_key = $1 AND created_at > $2", [clientKey, oneDayAgo]);
        count = autoCount[0]?.count || 0;
    }
    if (count > env.AUTO_LIMIT_PER_DAY) {
        app.log.warn({ clientKey, count }, "Daily limit exceeded for auto mailboxes");
        return { error: "daily_limit_exceeded" };
    }
    if (body.token) {
        const existing = await getMailboxByToken(body.token);
        if (existing) {
            app.log.info({ token: body.token }, "Using existing mailbox");
            return { mailbox: existing };
        }
    }
    const domains = await getDomains();
    if (domains.length === 0) {
        app.log.error("No domains available");
        return { error: "no_domains" };
    }
    const local = localGen();
    const domain = domains[Math.floor(Math.random() * domains.length)];
    const token = tokenGen();
    const viewToken = viewTokenGen();
    const expiresAt = new Date(Date.now() + env.MAILBOX_TTL_DAYS * 86400000);
    try {
        const { rows } = await pool.query("INSERT INTO mailboxes (token, view_token, local_part, domain, is_custom, client_key, expires_at) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *", [token, viewToken, local, domain, false, clientKey, expiresAt]);
        app.log.info({ local, domain }, "Mailbox created");
        return { mailbox: rows[0] };
    }
    catch (err) {
        app.log.error(err, "Failed to create mailbox");
        throw err;
    }
});
app.post("/v1/mailboxes/custom", async (req) => {
    const body = z
        .object({
        localPart: z.string().min(1).max(30).regex(/^[a-z0-9._-]+$/, "Invalid characters"),
        domain: z.string().min(3),
        turnstileToken: z.string().optional()
    })
        .parse(req.body ?? {});
    const customLimit = env.CUSTOM_LIMIT_PER_MIN;
    const customRl = await rateLimit(`custom:${getClientKey(req)}`, customLimit, 60);
    if (!customRl.allowed) {
        app.log.warn({ type: "custom", ip: getClientKey(req) }, "Rate limit exceeded");
        return { error: "rate_limited" };
    }
    // Check Turnstile first
    const clientIp = req.headers["cf-connecting-ip"] ||
        req.headers["x-forwarded-for"]?.split(',')[0]?.trim() ||
        req.ip;
    const turnstile = await verifyTurnstile(body.turnstileToken, clientIp);
    if (!turnstile.ok) {
        app.log.warn({ reason: turnstile.reason }, "Turnstile verification failed");
        return { error: "turnstile_failed", reason: turnstile.reason };
    }
    const clientKey = getClientKey(req);
    // Check 24-hour limit using Redis cache for better performance
    const today = new Date().toISOString().split('T')[0];
    let count = 0;
    if (redis) {
        // Use Redis for fast counting
        const key = `custom_count:${clientKey}:${today}`;
        count = await redis.incr(key);
        // Set expiry on first increment (24 hours from now)
        if (count === 1) {
            await redis.expire(key, 86400);
        }
    }
    else {
        // Fallback to database query if Redis unavailable
        const oneDayAgo = new Date(Date.now() - 86400000);
        const { rows: customCount } = await pool.query("SELECT COUNT(*)::int AS count FROM mailboxes WHERE is_custom = TRUE AND client_key = $1 AND created_at > $2", [clientKey, oneDayAgo]);
        count = customCount[0]?.count || 0;
    }
    if (count > 3) {
        app.log.warn({ clientKey, count }, "Daily limit exceeded for custom mailboxes");
        return { error: "daily_limit_exceeded" };
    }
    const domains = await getDomains();
    if (!domains.includes(body.domain)) {
        app.log.warn({ domain: body.domain }, "Invalid domain");
        return { error: "invalid_domain" };
    }
    const token = tokenGen();
    const viewToken = viewTokenGen();
    const expiresAt = new Date(Date.now() + env.MAILBOX_TTL_DAYS * 86400000);
    try {
        const { rows } = await pool.query("INSERT INTO mailboxes (token, view_token, local_part, domain, is_custom, client_key, expires_at) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *", [token, viewToken, body.localPart, body.domain, true, clientKey, expiresAt]);
        app.log.info({ local: body.localPart, domain: body.domain, clientKey }, "Custom mailbox created");
        return { mailbox: rows[0] };
    }
    catch (err) {
        const code = err?.code;
        if (code === "23505") {
            app.log.warn({ local: body.localPart, domain: body.domain }, "Address already taken");
            return { error: "address_taken" };
        }
        app.log.error(err, "Failed to create custom mailbox");
        throw err;
    }
});
app.get("/v1/mailboxes/:token/messages", async (req) => {
    const params = z.object({ token: z.string() }).parse(req.params);
    const query = z.object({ view: z.string() }).parse(req.query);
    // Rate limit to prevent enumeration attacks
    const rl = await rateLimit(`read:${getClientKey(req)}`, 100, 60);
    if (!rl.allowed) {
        app.log.warn({ ip: getClientKey(req) }, "Read rate limit exceeded");
        return { error: "rate_limited" };
    }
    const mailbox = await getMailboxByViewToken(params.token, query.view);
    if (!mailbox) {
        app.log.warn({ token: params.token }, "Mailbox access denied or not found");
        return { error: "access_denied" };
    }
    const { rows } = await pool.query("SELECT id, from_addr, subject, received_at FROM emails WHERE mailbox_id = $1 ORDER BY received_at DESC LIMIT 50", [mailbox.id]);
    return { messages: rows };
});
app.get("/v1/mailboxes/:token/messages/:id", async (req) => {
    const params = z
        .object({ token: z.string(), id: z.string() })
        .parse(req.params);
    const query = z.object({ view: z.string() }).parse(req.query);
    // Rate limit to prevent enumeration attacks
    const rl = await rateLimit(`read:${getClientKey(req)}`, 100, 60);
    if (!rl.allowed) {
        app.log.warn({ ip: getClientKey(req) }, "Read rate limit exceeded");
        return { error: "rate_limited" };
    }
    const mailbox = await getMailboxByViewToken(params.token, query.view);
    if (!mailbox) {
        app.log.warn({ token: params.token }, "Mailbox access denied or not found");
        return { error: "access_denied" };
    }
    const { rows } = await pool.query("SELECT id, from_addr, subject, text_body, html_body, received_at FROM emails WHERE id = $1 AND mailbox_id = $2", [params.id, mailbox.id]);
    return { message: rows[0] ?? null };
});
app.get("/v1/mailboxes/:token/stream", async (req, reply) => {
    const params = z.object({ token: z.string() }).parse(req.params);
    const query = z.object({ view: z.string() }).parse(req.query);
    const mailbox = await getMailboxByViewToken(params.token, query.view);
    if (!mailbox) {
        reply.code(403).send({ error: "access_denied" });
        return;
    }
    reply.raw.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": env.WEB_ORIGIN,
        "Access-Control-Allow-Credentials": "true",
        Vary: "Origin"
    });
    const res = reply.raw;
    res.write(`event: connected\ndata: {"ok":true}\n\n`);
    const set = streams.get(params.token) ?? new Set();
    set.add(res);
    streams.set(params.token, set);
    const ping = setInterval(() => {
        res.write(`:keep-alive\n\n`);
    }, 20000);
    req.raw.on("close", () => {
        clearInterval(ping);
        const cur = streams.get(params.token);
        if (cur) {
            cur.delete(res);
            if (cur.size === 0)
                streams.delete(params.token);
        }
    });
    return reply.hijack();
});
function resolveInboundApiKey(headers) {
    const apiKeyHeader = headers["x-api-key"];
    if (typeof apiKeyHeader === "string" && apiKeyHeader.trim()) {
        return apiKeyHeader.trim();
    }
    const authHeader = headers["authorization"];
    if (typeof authHeader !== "string")
        return "";
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    return match?.[1]?.trim() || "";
}
app.post("/v1/inbound", async (req) => {
    const apiKey = resolveInboundApiKey(req.headers);
    if (!apiKey || apiKey !== env.INBOUND_API_KEY) {
        app.log.warn("Unauthorized inbound request");
        return { error: "unauthorized" };
    }
    const body = z
        .object({
        mailFrom: z.string(),
        rcptTo: z.array(z.string()).min(1),
        raw: z.string()
    })
        .parse(req.body ?? {});
    try {
        const parsed = await simpleParser(body.raw);
        const from = parsed.from?.text || body.mailFrom;
        const subject = parsed.subject || "";
        const text = parsed.text || "";
        const html = parsed.html ? sanitizeHtml(parsed.html, {
            allowedTags: [
                // Text formatting
                'p', 'br', 'span', 'div', 'blockquote', 'pre', 'code',
                // Lists
                'ul', 'ol', 'li',
                // Tables
                'table', 'thead', 'tbody', 'tr', 'td', 'th',
                // Headings
                'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
                // Text styling
                'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'del',
                // Links (will be rewritten in frontend)
                'a',
                // Images (external loading controlled in frontend)
                'img',
                // Horizontal rule
                'hr'
            ],
            allowedAttributes: {
                'a': ['href', 'title', 'rel'],
                'img': ['src', 'alt', 'title', 'width', 'height'],
                'table': ['border', 'cellpadding', 'cellspacing'],
                'td': ['colspan', 'rowspan'],
                'th': ['colspan', 'rowspan'],
                '*': ['style'] // Allow basic style but sanitize it
            },
            allowedStyles: {
                '*': {
                    // Allow safe CSS properties only
                    'color': [/^#[0-9a-f]{3,6}$/i, /^rgb\(/],
                    'background-color': [/^#[0-9a-f]{3,6}$/i, /^rgb\(/],
                    'text-align': [/^left$/, /^right$/, /^center$/],
                    'font-size': [/^\d+(?:px|em|%)$/],
                    'font-weight': [/^bold$/, /^normal$/, /^\d+$/],
                    'text-decoration': [/^underline$/, /^none$/],
                    'margin': [/^\d+(?:px|em|%)$/],
                    'padding': [/^\d+(?:px|em|%)$/]
                }
            },
            // Completely disallow these schemes in links/images
            allowedSchemes: ['http', 'https', 'mailto'],
            allowedSchemesByTag: {
                img: ['http', 'https', 'data']
            },
            // Remove all script event handlers
            allowedIframeHostnames: [],
            // Transform relative URLs to prevent attacks
            transformTags: {
                'a': (tagName, attribs) => {
                    return {
                        tagName: 'a',
                        attribs: {
                            ...attribs,
                            rel: 'noopener noreferrer nofollow',
                            target: '_blank'
                        }
                    };
                }
            }
        }) : "";
        let deliveredCount = 0;
        for (const rcpt of body.rcptTo) {
            const [local, domain] = rcpt.toLowerCase().split("@");
            if (!local || !domain)
                continue;
            try {
                const { rows } = await pool.query("SELECT * FROM mailboxes WHERE local_part = $1 AND domain = $2 AND expires_at > NOW()", [local, domain]);
                const mailbox = rows[0];
                if (!mailbox)
                    continue;
                const { rows: inserted } = await pool.query("INSERT INTO emails (mailbox_id, from_addr, subject, text_body, html_body) VALUES ($1,$2,$3,$4,$5) RETURNING id, received_at", [mailbox.id, from, subject, text, html]);
                publish(mailbox.token, {
                    id: inserted[0].id,
                    from,
                    subject,
                    receivedAt: inserted[0].received_at
                });
                deliveredCount++;
            }
            catch (err) {
                app.log.error({ rcpt, error: err.message }, "Failed to deliver email");
            }
        }
        if (deliveredCount > 0) {
            app.log.info({ from: body.mailFrom, recipients: deliveredCount }, "Email delivered");
        }
        return { ok: true, delivered: deliveredCount };
    }
    catch (err) {
        app.log.error(err, "Inbound processing failed");
        throw err;
    }
});
/**
 * Unified cleanup service that ensures consistency across all storage mediums
 * Uses database expires_at as the authoritative source for expiration
 */
async function performUnifiedCleanup() {
    const startTime = Date.now();
    const startTimeIso = new Date().toISOString();
    const metrics = {
        totalDeleted: 0,
        emailsDeleted: 0,
        mailboxesDeleted: 0,
        redisKeysDeleted: 0,
        failedOperations: 0,
        durationMs: 0,
        startTime: startTimeIso,
        endTime: ""
    };
    try {
        // Step 1: Delete expired emails (权威来源: emails.expires_at)
        // 邮件 24 小时后删除，确保数据库时间戳为准
        try {
            const emailResult = await pool.query("DELETE FROM emails WHERE expires_at < NOW() RETURNING id, mailbox_id");
            metrics.emailsDeleted = emailResult.rowCount || 0;
            app.log.info({
                count: metrics.emailsDeleted,
                table: "emails"
            }, "Emails cleanup completed");
        }
        catch (err) {
            metrics.failedOperations++;
            app.log.error(err, "Failed to delete expired emails");
        }
        // Step 2: Delete expired mailboxes (权威来源: mailboxes.expires_at)
        // 邮箱 7 天后删除，确保数据库时间戳为准
        let expiredMailboxTokens = [];
        try {
            const mailboxResult = await pool.query("DELETE FROM mailboxes WHERE expires_at < NOW() RETURNING id, token");
            metrics.mailboxesDeleted = mailboxResult.rowCount || 0;
            expiredMailboxTokens = mailboxResult.rows.map(r => r.token);
            app.log.info({
                count: metrics.mailboxesDeleted,
                table: "mailboxes"
            }, "Mailboxes cleanup completed");
        }
        catch (err) {
            metrics.failedOperations++;
            app.log.error(err, "Failed to delete expired mailboxes");
        }
        // Step 3: Clean Redis cache for deleted mailboxes
        // 清理所有介质：缓存、会话流等
        if (redis && expiredMailboxTokens.length > 0) {
            try {
                let redisDeleted = 0;
                for (const token of expiredMailboxTokens) {
                    // 删除邮箱相关的所有 Redis keys
                    const keys = await redis.keys(`mailbox:${token}*`);
                    if (keys.length > 0) {
                        await redis.del(...keys);
                        redisDeleted += keys.length;
                    }
                    // 清理 SSE 流连接
                    const streamSet = streams.get(token);
                    if (streamSet) {
                        streamSet.forEach(res => {
                            try {
                                res.end();
                            }
                            catch (e) {
                                // Ignore errors when closing streams
                            }
                        });
                        streams.delete(token);
                    }
                }
                metrics.redisKeysDeleted = redisDeleted;
                if (redisDeleted > 0) {
                    app.log.info({
                        count: redisDeleted,
                        mailboxes: expiredMailboxTokens.length
                    }, "Redis cache cleanup completed");
                }
            }
            catch (err) {
                metrics.failedOperations++;
                app.log.error(err, "Failed to clean Redis cache");
            }
        }
        metrics.totalDeleted = metrics.emailsDeleted + metrics.mailboxesDeleted;
    }
    finally {
        const endTime = Date.now();
        metrics.durationMs = endTime - startTime;
        metrics.endTime = new Date(endTime).toISOString();
    }
    return metrics;
}
// Cleanup expired data every 30 minutes
// 定时任务定期执行，确保数据一致性
cron.schedule("*/30 * * * *", async () => {
    app.log.info("Starting scheduled cleanup of expired data");
    try {
        const metrics = await performUnifiedCleanup();
        // 可观测性：记录详细指标
        if (metrics.totalDeleted > 0 || metrics.failedOperations > 0) {
            app.log.info({
                ...metrics,
                status: metrics.failedOperations > 0 ? "partial_success" : "success"
            }, "Cleanup cycle completed");
        }
        else {
            app.log.info({ durationMs: metrics.durationMs }, "Cleanup completed - no expired data found");
        }
        // 警告：如果有失败操作需要关注
        if (metrics.failedOperations > 0) {
            app.log.warn({
                failedOperations: metrics.failedOperations,
                totalDeleted: metrics.totalDeleted
            }, "Cleanup completed with failures - requires attention");
        }
    }
    catch (err) {
        app.log.error(err, "Cleanup job failed completely");
    }
});
const port = Number(process.env.PORT || 3001);
await app.listen({ port, host: "0.0.0.0" });
app.log.info(`Server listening on http://0.0.0.0:${port}`);
