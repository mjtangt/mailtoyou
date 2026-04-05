function normalizeTimeoutMs(value) {
  const parsed = Number(value || "8000");
  if (!Number.isFinite(parsed) || parsed < 1000) return 8000;
  if (parsed > 20000) return 20000;
  return Math.floor(parsed);
}

async function postInbound(url, apiKey, payload, timeoutMs) {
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
  async email(message, env, ctx) {
    if (!env.INBOUND_API_URL || !env.INBOUND_API_KEY) {
      console.error("Missing INBOUND_API_URL or INBOUND_API_KEY");
      message.setReject("451 Temporary configuration error");
      return;
    }

    const raw = await new Response(message.raw).text();
    const payload = {
      mailFrom: message.from || "",
      rcptTo: [message.to],
      raw
    };

    const timeoutMs = normalizeTimeoutMs(env.WORKER_HTTP_TIMEOUT_MS);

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
