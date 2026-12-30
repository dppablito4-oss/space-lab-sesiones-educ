const PRODUCTION_ORIGIN = "https://sesiones.sypablitodp.site";
const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/;
const ALLOWED_HEADERS = "authorization, x-client-info, apikey, content-type, x-retry-count, traceparent, tracestate, baggage";

function readOptionalEnv(name: string): string | undefined {
  try {
    return Deno.env.get(name);
  } catch {
    return undefined;
  }
}

export function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin");
  const allowLocalOrigins = readOptionalEnv("ALLOW_LOCAL_ORIGINS") !== "false";
  const allowedOrigin = origin && (origin === PRODUCTION_ORIGIN || (allowLocalOrigins && LOCAL_ORIGIN.test(origin)))
    ? origin
    : PRODUCTION_ORIGIN;
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Headers": ALLOWED_HEADERS,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Expose-Headers": "X-Request-Id, X-Prompt-Version, X-AI-Credits-Remaining, X-AI-Provider, X-AI-Model, X-AI-Route-Reason, X-AI-Attempt-Id, X-AI-Fallback-Count",
    "Vary": "Origin",
  };
}

export function preflightResponse(req: Request): Response | null {
  if (req.method !== "OPTIONS") return null;
  const headers = corsHeaders(req);
  const origin = req.headers.get("Origin");
  const requestedHeaders = (req.headers.get("Access-Control-Request-Headers") || "")
    .toLowerCase().split(",").map(name => name.trim()).filter(name => /^[a-z0-9-]+$/.test(name));
  const allowed = new Set(ALLOWED_HEADERS.split(", "));
  const rejectedHeaders = requestedHeaders.filter(name => !allowed.has(name));
  if ((origin && headers["Access-Control-Allow-Origin"] !== origin) || rejectedHeaders.length) {
    // Header names and Origin only: never log Authorization, API keys or request bodies.
    console.warn("[AI CORS] Preflight no permitido por el navegador.", {
      origin, path: new URL(req.url).pathname, rejectedHeaders,
    });
  }
  return new Response("ok", { headers });
}

export function jsonResponse(
  req: Request,
  payload: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders(req), "Content-Type": "application/json", ...extraHeaders },
  });
}

export type ReadJsonResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; status: 400 | 413; error: string; code: "INVALID_JSON" | "PAYLOAD_TOO_LARGE" };

export async function readJsonWithLimit<T = unknown>(
  req: Request,
  maxBytes: number,
): Promise<ReadJsonResult<T>> {
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: "La solicitud excede el tamaño máximo permitido.",
        code: "PAYLOAD_TOO_LARGE",
      };
    }
  }

  let totalBytes = 0;
  const chunks: Uint8Array[] = [];
  if (req.body) {
    const reader = req.body.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => {});
          return {
            ok: false,
            status: 413,
            error: "La solicitud excede el tamaño máximo permitido.",
            code: "PAYLOAD_TOO_LARGE",
          };
        }
        chunks.push(value);
      }
    } finally {
      reader.releaseLock();
    }
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const text = new TextDecoder().decode(combined);
    return { ok: true, data: JSON.parse(text) as T };
  } catch {
    return {
      ok: false,
      status: 400,
      error: "Solicitud JSON inválida.",
      code: "INVALID_JSON",
    };
  }
}
