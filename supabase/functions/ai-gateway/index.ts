import { getAuthenticatedContext } from "../_shared/auth.ts";
import { corsHeaders, jsonResponse, preflightResponse } from "../_shared/cors.ts";
import {
  decideAiRoute,
  fallbackRoute,
  shouldFallbackStatus,
  type AiProvider,
  type AiRouteDecision,
  type AiRoutingInput,
} from "../_shared/ai-routing.ts";
import { createTrustedLinkedSnapshot, replaceLinkedSnapshot, requestedLinkedSnapshot } from "../_shared/linked-session-context.ts";
import { fetchWithTimeout, gatewayAttemptTimeoutMs } from "../_shared/ai-runtime.ts";
import { availableSessionQualities } from "../_shared/ai-capabilities.ts";
import { AiCreditError, creditErrorPayload } from "../_shared/ai-credits.ts";
import { internalGatewayHeaders } from "../_shared/internal-gateway.ts";

interface GatewayAttempt {
  requestId: string;
  provider: AiProvider;
  model: string;
  reason: string;
  status: number;
  latencyMs: number;
  error?: string;
}

interface RpcResult {
  ok?: boolean;
  code?: string;
  status?: string;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function providerEnabled(provider: AiProvider): boolean {
  return Deno.env.get(`PROVIDER_${provider.toUpperCase()}_ENABLED`) !== "false";
}

function asRpcResult(data: unknown): RpcResult {
  return data && typeof data === "object" ? data as RpcResult : {};
}

function routeCandidates(primary: AiRouteDecision): AiRouteDecision[] {
  const candidates: AiRouteDecision[] = [];
  if (providerEnabled(primary.provider)) candidates.push(primary);

  const backup = fallbackRoute(primary.provider, primary.quality);
  if (providerEnabled(backup.provider) && !candidates.some((route) => route.provider === backup.provider)) {
    candidates.push({
      ...backup,
      reason: candidates.length > 0 ? `runtime_fallback_from_${primary.provider}` : backup.reason,
    });
  }
  return candidates;
}

function responseErrorCode(body: Uint8Array, contentType: string): string | null {
  if (!contentType.includes("application/json")) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(body));
    return parsed && typeof parsed === "object" && typeof parsed.code === "string" ? parsed.code : null;
  } catch {
    return null;
  }
}

function publicResponseBody(
  body: Uint8Array<ArrayBuffer>,
  contentType: string,
  requestId: string,
): Uint8Array<ArrayBuffer> {
  if (!contentType.includes("application/json")) return body;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(body));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || !("requestId" in parsed)) return body;
    return new TextEncoder().encode(JSON.stringify({ ...parsed, requestId }));
  } catch {
    return body;
  }
}

async function handleRequest(req: Request): Promise<Response> {
  const requestStartedAt = Date.now();
  const preflight = preflightResponse(req);
  if (preflight) return preflight;
  if (req.method !== "POST") {
    return jsonResponse(req, { error: "Método no permitido.", code: "METHOD_NOT_ALLOWED" }, 405);
  }
  if (Deno.env.get("AI_GLOBAL_ENABLED") === "false") {
    return jsonResponse(req, { error: "El servicio de IA está temporalmente deshabilitado.", code: "AI_DISABLED" }, 503);
  }

  const auth = await getAuthenticatedContext(req);
  if (auth instanceof Response) return auth;

  let payload: AiRoutingInput & Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return jsonResponse(req, { error: "Solicitud JSON inválida.", code: "INVALID_JSON" }, 400);
  }

  const requestId = typeof payload.requestId === "string" ? payload.requestId : "";
  const action = typeof payload.action === "string" ? payload.action.trim() : "";
  if (!UUID_PATTERN.test(requestId) || !action) {
    return jsonResponse(req, { error: "Solicitud de IA inválida.", code: "INVALID_AI_REQUEST" }, 400);
  }

  // Read-only discovery uses the same authenticated context, before any credit ledger write.
  if (action === "capabilities") {
    const { data, error } = await auth.client.rpc("get_user_entitlements");
    const configured = (provider: AiProvider): boolean => {
      if (!providerEnabled(provider)) return false;
      const keys = provider === "openai" ? ["OPENAI_API_KEY", "API_KEY_OPENAI"]
        : provider === "gemini" ? ["API-KEY-GEMINI", "GEMINI_API_KEY"] : ["API-KEY-DEEPSEEK", "DEEPSEEK_API_KEY"];
      return keys.some(key => Boolean(Deno.env.get(key)?.trim()));
    };
    return jsonResponse(req, { qualities: error ? [] : availableSessionQualities(data, configured) });
  }

  const requestedSnapshot = requestedLinkedSnapshot(payload);
  if (requestedSnapshot) {
    const planningContainerId = typeof requestedSnapshot.planningContainerId === "string"
      ? requestedSnapshot.planningContainerId
      : "";
    const { data: planningRecord, error: planningError } = await auth.client
      .from("planning_containers")
      .select("container_data")
      .eq("id", planningContainerId)
      .is("deleted_at", null)
      .maybeSingle();
    if (planningError) {
      console.error("[AI Gateway] No se pudo verificar la planificación vinculada:", planningError);
      return jsonResponse(req, { error: "No se pudo verificar la planificación vinculada.", code: "LINKED_PLANNING_UNAVAILABLE" }, 503);
    }
    try {
      if (!planningRecord?.container_data) throw new Error("No se encontró la planificación revisada.");
      const trustedSnapshot = createTrustedLinkedSnapshot(planningRecord.container_data, requestedSnapshot);
      payload = replaceLinkedSnapshot(payload, trustedSnapshot) as AiRoutingInput & Record<string, unknown>;
    } catch (error) {
      return jsonResponse(req, {
        error: error instanceof Error ? error.message : "La planificación vinculada no es válida.",
        code: "LINKED_PLANNING_REJECTED",
      }, 409);
    }
  }

  const primary = decideAiRoute(payload);
  const candidates = routeCandidates(primary);
  if (candidates.length === 0) {
    return jsonResponse(req, { error: "No hay proveedores de IA disponibles.", code: "NO_PROVIDER_AVAILABLE" }, 503);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  if (!supabaseUrl) {
    return jsonResponse(req, { error: "El gateway de IA no está configurado.", code: "GATEWAY_UNAVAILABLE" }, 500);
  }

  const { data: beginData, error: beginError } = await auth.accounting.rpc("begin_ai_gateway_request", {
    p_request_id: requestId,
    p_action: action,
    p_requested_quality: primary.quality,
    p_primary_provider: candidates[0].provider,
    p_primary_model: candidates[0].model,
    p_route_reason: candidates[0].reason,
  });
  const beginResult = asRpcResult(beginData);
  if (beginError) {
    console.error("[AI Gateway] No se pudo iniciar la solicitud:", beginError);
    return jsonResponse(req, { error: "No se pudo iniciar la solicitud de IA.", code: "GATEWAY_STATE_UNAVAILABLE" }, 500);
  }
  if (!beginResult.ok) {
    if (beginResult.code === "ACCOUNT_RESTRICTED" || beginResult.code === "AI_DISABLED") {
      const restriction = new AiCreditError(beginResult.code);
      return jsonResponse(req, creditErrorPayload(restriction, requestId), restriction.status);
    }
    const duplicate = beginResult.code === "DUPLICATE_REQUEST";
    return jsonResponse(req, {
      error: duplicate ? "Esta solicitud ya fue recibida." : "La solicitud de IA no es válida.",
      code: beginResult.code || "GATEWAY_REQUEST_REJECTED",
      status: beginResult.status,
      requestId,
    }, duplicate ? 409 : 400);
  }

  const authorization = req.headers.get("Authorization") || "";
  const apiKey = req.headers.get("apikey") || Deno.env.get("SUPABASE_ANON_KEY") || "";
  const attempts: GatewayAttempt[] = [];
  let finalResponse: Response | null = null;
  let finalDecision = candidates[0];
  let finalAttemptId = "";

  for (let index = 0; index < candidates.length; index += 1) {
    const attemptTimeout = gatewayAttemptTimeoutMs(action, Date.now() - requestStartedAt);
    if (attemptTimeout === null) break;
    const decision = candidates[index];
    const attemptRequestId = crypto.randomUUID();
    const startedAt = Date.now();
    finalDecision = decision;
    finalAttemptId = attemptRequestId;

    try {
      const upstream = await fetchWithTimeout(`${supabaseUrl}/functions/v1/${decision.functionName}`, {
        method: "POST",
        headers: {
          "Authorization": authorization,
          "apikey": apiKey,
          "Content-Type": "application/json",
          "X-AI-Gateway": "v1",
          ...internalGatewayHeaders(),
          "X-AI-Parent-Request-Id": requestId,
          "X-AI-Timeout-Ms": String(attemptTimeout),
        },
        body: JSON.stringify({
          ...payload,
          requestId: attemptRequestId,
          quality: decision.quality,
          model: decision.model,
        }),
      }, attemptTimeout + 5000);

      attempts.push({
        requestId: attemptRequestId,
        provider: decision.provider,
        model: decision.model,
        reason: decision.reason,
        status: upstream.status,
        latencyMs: Date.now() - startedAt,
      });

      const { error } = await auth.accounting.rpc("record_ai_route", {
        p_request_id: attemptRequestId,
        p_requested_quality: decision.quality,
        p_route_reason: decision.reason,
      });
      if (error) console.warn("[AI Gateway] No se pudo registrar la ruta del intento:", error);

      finalResponse = upstream;
      const canRetry = shouldFallbackStatus(upstream.status) && index < candidates.length - 1;
      if (!canRetry) break;

      // Keep the last error readable if the request budget prevents another attempt.
      await upstream.clone().arrayBuffer();
      console.warn(`[AI Gateway] Fallback ${decision.provider} -> ${candidates[index + 1].provider}`);
    } catch (error) {
      attempts.push({
        requestId: attemptRequestId,
        provider: decision.provider,
        model: decision.model,
        reason: decision.reason,
        status: 0,
        latencyMs: Date.now() - startedAt,
        error: "NETWORK_ERROR",
      });
      console.error(`[AI Gateway] Falló ${decision.provider}:`, error);
      if (index === candidates.length - 1) finalResponse = null;
    }
  }

  let responseStatus = finalResponse?.status || 502;
  let contentType = finalResponse?.headers.get("Content-Type") || "application/json";
  let responseBody: Uint8Array<ArrayBuffer> = finalResponse
    ? new Uint8Array(await finalResponse.arrayBuffer())
    : new TextEncoder().encode(JSON.stringify({
      error: "No se pudo contactar al proveedor de IA.",
      code: "GATEWAY_PROVIDER_ERROR",
      requestId,
    }));
  const errorCode = responseErrorCode(responseBody, contentType) ||
    (responseStatus >= 500 ? "GATEWAY_PROVIDER_ERROR" : null);
  const gatewayStatus = responseStatus >= 200 && responseStatus < 300
    ? "success"
    : (responseStatus >= 500 ? "failed" : "rejected");

  const { error: finishError } = await auth.accounting.rpc("finish_ai_gateway_request", {
    p_request_id: requestId,
    p_status: gatewayStatus,
    p_final_provider: finalDecision.provider,
    p_final_model: finalDecision.model,
    p_attempts: attempts,
    p_response_status: responseStatus,
    p_error_code: errorCode,
  });
  if (finishError) console.error("[AI Gateway] No se pudo cerrar la solicitud:", finishError);

  responseBody = publicResponseBody(responseBody, contentType, requestId);
  const responseHeaders: Record<string, string> = {
    ...corsHeaders(req),
    "Content-Type": contentType,
    "X-Request-Id": requestId,
    "X-AI-Attempt-Id": finalAttemptId,
    "X-AI-Provider": finalDecision.provider,
    "X-AI-Model": finalDecision.model,
    "X-AI-Route-Reason": finalDecision.reason,
    "X-AI-Fallback-Count": String(Math.max(0, attempts.length - 1)),
  };
  for (const header of ["X-Prompt-Version", "X-AI-Credits-Remaining"]) {
    const value = finalResponse?.headers.get(header);
    if (value) responseHeaders[header] = value;
  }

  return new Response(responseBody, { status: responseStatus, headers: responseHeaders });
}

Deno.serve(async (req) => {
  try {
    return await handleRequest(req);
  } catch (error) {
    console.error("[AI Gateway] Fallo interno:", error);
    return jsonResponse(req, {
      error: "El servicio de IA no pudo procesar la solicitud.", code: "GATEWAY_INTERNAL_ERROR",
    }, 500);
  }
});
