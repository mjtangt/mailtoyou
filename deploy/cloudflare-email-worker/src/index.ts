interface Env {
  INBOUND_API_URL: string;
  INBOUND_API_KEY: string;
  WORKER_HTTP_TIMEOUT_MS?: string;
}

interface ForwardableEmailMessage {
  from: string;
  to: string;
  raw: ReadableStream<Uint8Array>;
  setReject(reason: string): void;
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
}

interface InboundPayload {
  mailFrom: string;
  rcptTo: string[];
  raw: string;
}

function normalizeTimeoutMs(value?: string) {
  const parsed = Number(value || "8000");
  if (!Number.isFinite(parsed) || parsed < 1000) return 8000;
  if (parsed > 20000) return 20000;
  return Math.floor(parsed);
}

async function postInbound(
  url: string,
  apiKey: string,
  payload: InboundPayload,
  timeoutMs: number
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    const text = await res.text();
    return { ok: res.ok, status: res.status, text };
  } finally {
    clearTimeout(timer);
  }
}

export default {
  async email(message: ForwardableEmailMessage, env: Env, ctx: ExecutionContext) {
    if (!env.INBOUND_API_URL || !env.INBOUND_API_KEY) {
      console.error("Missing INBOUND_API_URL or INBOUND_API_KEY");
      message.setReject("451 Temporary configuration error");
      return;
    }

    const raw = await new Response(message.raw).text();
    const payload: InboundPayload = {
      mailFrom: message.from || "",
      rcptTo: [message.to],
      raw
    };

    const timeoutMs = normalizeTimeoutMs(env.WORKER_HTTP_TIMEOUT_MS);

    // Retry once for transient upstream/network failures.
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const result = await postInbound(
          env.INBOUND_API_URL,
          env.INBOUND_API_KEY,
          payload,
          timeoutMs
        );

        if (result.ok) {
          return;
        }

        if (result.status >= 500 && attempt < 2) {
          continue;
        }

        console.error("Inbound API rejected email", {
          status: result.status,
          body: result.text.slice(0, 300)
        });
        message.setReject("451 Temporary upstream error");
        return;
      } catch (error) {
        if (attempt < 2) {
          continue;
        }

        console.error("Inbound API call failed", {
          error: error instanceof Error ? error.message : String(error)
        });
        message.setReject("451 Temporary upstream error");
        return;
      }
    }
  }
};
