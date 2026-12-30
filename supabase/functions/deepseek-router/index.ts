import { getAuthenticatedContext } from "../_shared/auth.ts";
import { preflightResponse, jsonResponse, readJsonWithLimit } from "../_shared/cors.ts";
import { requireInternalGateway } from "../_shared/internal-gateway.ts";
import { providerErrorResponse, providerTimeoutResponse, configurationErrorResponse, internalErrorResponse, entitlementErrorResponse } from "../_shared/ai-errors.ts";
import { AiCreditError, completeAiUsage, creditErrorPayload, refundAiUsage, reserveAiCredits } from "../_shared/ai-credits.ts";
import { buildPromptRequest, type BuiltPrompt } from "../_shared/prompt-builder.ts";
import { calculateProviderCostUsd } from "../_shared/model-catalog.ts";
import { checkFeatureEntitlements, getRequiredFeatureKeys } from "../_shared/entitlements.ts";
import { aiAvailabilityResponse, fetchWithTimeout, isAiTimeout, providerRequestTimeoutMs } from "../_shared/ai-runtime.ts";

const MAX_REQUEST_BYTES = 6 * 1024 * 1024;
const DEEPSEEK_CHAT_MAX_OUTPUT_TOKENS = 8192;

Deno.serve(async (req) => {
  const preflight = preflightResponse(req);
  if (preflight) return preflight;
  if (req.method !== "POST") return jsonResponse(req, { error: "Método no permitido.", code: "METHOD_NOT_ALLOWED" }, 405);
  const gatewayDenied = requireInternalGateway(req);
  if (gatewayDenied) return gatewayDenied;
  const unavailable = aiAvailabilityResponse(req, "deepseek");
  if (unavailable) return unavailable;

  const auth = await getAuthenticatedContext(req);
  if (auth instanceof Response) return auth;

  let aiRequest: BuiltPrompt | null = null;
  try {
    const parsedBody = await readJsonWithLimit(req, MAX_REQUEST_BYTES);
    if (!parsedBody.ok) {
      return jsonResponse(req, { error: parsedBody.error, code: parsedBody.code }, parsedBody.status);
    }
    const payload = parsedBody.data;
    try {
      aiRequest = buildPromptRequest(payload);
    } catch (error) {
      return jsonResponse(req, {
        error: error instanceof Error ? error.message : "Solicitud de IA inválida.",
        code: "INVALID_AI_REQUEST",
      }, 400);
    }

    const apiKey = Deno.env.get("API-KEY-DEEPSEEK") || Deno.env.get("DEEPSEEK_API_KEY");
    if (!apiKey) {
      console.error("Falta DEEPSEEK_API_KEY en el entorno.");
      return configurationErrorResponse(req, aiRequest.requestId);
    }

    // Resolver si se solicita deepseek-reasoner (R1) o deepseek-chat (V3)
    const rawModel = payload && typeof payload === "object" ? (payload as Record<string, unknown>).model : undefined;
    const selectedModel = typeof rawModel === "string" && (rawModel.includes("reasoner") || rawModel.includes("r1"))
      ? "deepseek-reasoner"
      : "deepseek-chat";

    // Verificación de Entitlements (en modo SHADOW para beta)
    const hasAttachment = Boolean(aiRequest.sourceFile);
    const modelQuality = selectedModel === "deepseek-reasoner" ? "max_quality" : "balanced";
    const featureKeys = getRequiredFeatureKeys(aiRequest.action, {
      hasAttachment,
      modelQuality,
    });

    const entitlement = await checkFeatureEntitlements(auth.client, featureKeys, {
      userId: auth.user.id,
      requestId: aiRequest.requestId,
    });

    if (!entitlement.allowed) {
      return entitlementErrorResponse(req, aiRequest.requestId, entitlement.featureKey, entitlement.plan);
    }

    let reservation;
    try {
      reservation = await reserveAiCredits(auth.accounting, {
        requestId: aiRequest.requestId,
        action: aiRequest.action,
        provider: "deepseek",
        model: selectedModel,
      });
    } catch (error) {
      if (error instanceof AiCreditError) {
        return jsonResponse(req, creditErrorPayload(error, aiRequest.requestId), error.status);
      }
      throw error;
    }

    let reply: string;
    let inputTokens = 0;
    let outputTokens = 0;
    let latencyMs = 0;

    try {
      const startTime = Date.now();
      const maxTokens = selectedModel === "deepseek-chat"
        ? Math.min(aiRequest.maxOutputTokens, DEEPSEEK_CHAT_MAX_OUTPUT_TOKENS)
        : aiRequest.maxOutputTokens;
      const requestPayload: Record<string, unknown> = {
        model: selectedModel,
        messages: [
          { role: "system", content: aiRequest.systemPrompt },
          { role: "user", content: aiRequest.userPrompt },
        ],
        max_tokens: maxTokens,
      };

      // Nota: DeepSeek Reasoner (R1) no admite temperature en su API oficial
      if (selectedModel === "deepseek-chat") {
        requestPayload.temperature = 0.7;
        if (aiRequest.expectsJson) {
          requestPayload.response_format = { type: "json_object" };
        }
      }

      const response = await fetchWithTimeout("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify(requestPayload),
      }, providerRequestTimeoutMs(req, aiRequest.action));
      latencyMs = Date.now() - startTime;

      if (!response.ok) {
        console.error(`DeepSeek API Error (${response.status}):`, await response.text());
        throw new Error("PROVIDER_ERROR");
      }

      const data = await response.json();
      const choice = data.choices?.[0];
      const rawReply = choice?.message?.content;
      if (typeof rawReply !== "string" || !rawReply) throw new Error("EMPTY_PROVIDER_RESPONSE");
      if (choice?.finish_reason === "length") {
        throw new Error("TRUNCATED_PROVIDER_RESPONSE");
      }
      if (aiRequest.expectsJson) {
        try {
          JSON.parse(rawReply);
        } catch {
          throw new Error("INVALID_PROVIDER_JSON");
        }
      }

      reply = rawReply;
      inputTokens = data.usage?.prompt_tokens ?? 0;
      outputTokens = data.usage?.completion_tokens ?? 0;
    } catch (error) {
      console.error("DeepSeek provider invocation failed:", error);
      await refundAiUsage(auth.accounting, aiRequest.requestId);
      if (isAiTimeout(error)) return providerTimeoutResponse(req, aiRequest.requestId);
      return providerErrorResponse(req, aiRequest.requestId);
    }

    // Never refund or trigger fallback after the provider successfully produced a reply.
    const costUsd = calculateProviderCostUsd(selectedModel, inputTokens, outputTokens);
    let balance: number | null = reservation.balance;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        balance = await completeAiUsage(
          auth.accounting,
          aiRequest.requestId,
          { input: inputTokens, output: outputTokens },
          { providerModel: selectedModel, costUsd, latencyMs },
        );
        break;
      } catch (completeError) {
        console.error(`[DeepSeek] Error registrando consumo (intento ${attempt + 1}):`, completeError);
        if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 150));
      }
    }

    return jsonResponse(req, reply, 200, {
      "X-Request-Id": aiRequest.requestId,
      "X-Prompt-Version": aiRequest.promptVersion,
      "X-AI-Credits-Remaining": String(balance ?? reservation.balance),
      "X-AI-No-Fallback": "1",
    });
  } catch (error) {
    console.error("Error en Edge Function deepseek-router:", error);
    return internalErrorResponse(req, aiRequest?.requestId);
  }
});
