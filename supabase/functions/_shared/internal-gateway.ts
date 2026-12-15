import { jsonResponse } from "./cors.ts";

export const INTERNAL_GATEWAY_HEADER = "X-Internal-Gateway-Secret";

function constantTimeEquals(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.length !== bb.length || ab.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i += 1) {
    diff |= ab[i] ^ bb[i];
  }
  return diff === 0;
}

export function getInternalGatewaySecret(): string {
  return (Deno.env.get("INTERNAL_GATEWAY_SECRET") || "").trim();
}

export function internalGatewayHeaders(): Record<string, string> {
  const secret = getInternalGatewaySecret();
  return secret ? { [INTERNAL_GATEWAY_HEADER]: secret } : {};
}

/**
 * Enforces that provider routers (deepseek/openai/gemini-router) can only be
 * invoked by ai-gateway using a shared secret configured in Supabase secrets.
 * Set ALLOW_DIRECT_ROUTER_CALLS=true only for controlled local debugging.
 */
export function requireInternalGateway(req: Request): Response | null {
  if (Deno.env.get("ALLOW_DIRECT_ROUTER_CALLS") === "true") {
    return null;
  }
  const expected = getInternalGatewaySecret();
  if (!expected) {
    console.error("[Internal Gateway] Falta INTERNAL_GATEWAY_SECRET en el entorno.");
    return jsonResponse(
      req,
      {
        error: "El router de IA requiere configuración de seguridad interna.",
        code: "GATEWAY_SECRET_NOT_CONFIGURED",
      },
      503,
    );
  }
  const provided = (req.headers.get(INTERNAL_GATEWAY_HEADER) || "").trim();
  if (!constantTimeEquals(provided, expected)) {
    return jsonResponse(
      req,
      {
        error: "Acceso directo al router no permitido. Usa ai-gateway.",
        code: "DIRECT_ROUTER_ACCESS_DENIED",
      },
      403,
    );
  }
  return null;
}
