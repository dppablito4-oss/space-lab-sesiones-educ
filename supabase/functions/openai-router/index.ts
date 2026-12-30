import { getAuthenticatedContext } from "../_shared/auth.ts";
import { preflightResponse, jsonResponse, readJsonWithLimit } from "../_shared/cors.ts";
import { requireInternalGateway } from "../_shared/internal-gateway.ts";
import { providerErrorResponse, providerTimeoutResponse, configurationErrorResponse, internalErrorResponse, entitlementErrorResponse } from "../_shared/ai-errors.ts";
import { AiCreditError, completeAiUsage, creditErrorPayload, refundAiUsage, reserveAiCredits } from "../_shared/ai-credits.ts";
import { buildPromptRequest, type BuiltPrompt } from "../_shared/prompt-builder.ts";
import { calculateProviderCostUsd, resolveApiModel, MODEL_CATALOG } from "../_shared/model-catalog.ts";
import { checkFeatureEntitlements, getRequiredFeatureKeys } from "../_shared/entitlements.ts";
import { aiAvailabilityResponse, fetchWithTimeout, isAiTimeout, providerRequestTimeoutMs } from "../_shared/ai-runtime.ts";

const ALLOWED_MODELS = new Set(["gpt-6-luna", "gpt-6.1-sol", "gpt-6-sol", "gpt-5.6-terra", "gpt-6-astra", "gpt-5.6-luna", "gpt-5.4-mini", "fast", "max_quality", "automatic"]);
const MAX_REQUEST_BYTES = 6 * 1024 * 1024;
const MAX_IMAGE_BASE64_CHARS = 4 * 1024 * 1024;

Deno.serve(async (req) => {
  const preflight = preflightResponse(req);
  if (preflight) return preflight;
  if (req.method !== "POST") return jsonResponse(req, { error: "Método no permitido.", code: "METHOD_NOT_ALLOWED" }, 405);
  const gatewayDenied = requireInternalGateway(req);
  if (gatewayDenied) return gatewayDenied;
  const unavailable = aiAvailabilityResponse(req, "openai");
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

    const rawModel = payload && typeof payload === "object" ? (payload as Record<string, unknown>).model : undefined;
    const selectedModel = typeof rawModel === "string" ? rawModel : "gpt-6-luna";
    const apiModel = resolveApiModel(selectedModel, "gpt-6-luna");
    const modelMeta = MODEL_CATALOG[apiModel];
    if (!ALLOWED_MODELS.has(selectedModel) || modelMeta?.provider !== "openai") {
      return jsonResponse(req, { error: "Modelo no permitido.", code: "MODEL_NOT_ALLOWED", requestId: aiRequest.requestId }, 400);
    }

    const sourceFile = aiRequest.sourceFile;
    if (sourceFile?.base64 && !sourceFile.textContent && !sourceFile.type.startsWith("image/")) {
      return jsonResponse(req, {
        error: "Este proveedor no admite archivos binarios que no sean imágenes. Usa el modo automático o rápido.",
        code: "UNSUPPORTED_ATTACHMENT_FOR_PROVIDER",
        requestId: aiRequest.requestId,
      }, 400);
    }

    // Verificación de Entitlements (en modo SHADOW para beta)
    const hasAttachment = Boolean(sourceFile);
    const featureKeys = getRequiredFeatureKeys(aiRequest.action, {
      hasAttachment,
      modelQuality: modelMeta?.qualityTier,
    });

    const entitlement = await checkFeatureEntitlements(auth.client, featureKeys, {
      userId: auth.user.id,
      requestId: aiRequest.requestId,
    });

    if (!entitlement.allowed) {
      return entitlementErrorResponse(req, aiRequest.requestId, entitlement.featureKey, entitlement.plan);
    }

    const apiKey = Deno.env.get("OPENAI_API_KEY") || Deno.env.get("API_KEY_OPENAI");
    if (!apiKey) {
      console.error("Falta OPENAI_API_KEY en el entorno.");
      return configurationErrorResponse(req, aiRequest.requestId);
    }

    let reservation;
    try {
      reservation = await reserveAiCredits(auth.accounting, {
        requestId: aiRequest.requestId,
        action: aiRequest.action,
        provider: "openai",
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
      let userMessageContent: unknown = aiRequest.userPrompt;
      if (sourceFile?.base64 && !sourceFile.textContent && sourceFile.base64.length <= MAX_IMAGE_BASE64_CHARS && sourceFile.type.startsWith("image/")) {
        userMessageContent = [
          { type: "text", text: aiRequest.userPrompt },
          { type: "image_url", image_url: { url: `data:${sourceFile.type};base64,${sourceFile.base64}` } },
        ];
      }

      const requestBody: Record<string, unknown> = {
        model: apiModel,
        messages: [
          { role: "system", content: aiRequest.systemPrompt },
          { role: "user", content: userMessageContent },
        ],
        max_completion_tokens: aiRequest.maxOutputTokens,
      };
      if (apiModel === "gpt-6-luna") requestBody.reasoning_effort = "low";
      if (aiRequest.expectsJson) {
        requestBody.response_format = { type: "json_object" };
      }

      const startTime = Date.now();
      const response = await fetchWithTimeout("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
        body: JSON.stringify(requestBody),
      }, providerRequestTimeoutMs(req, aiRequest.action));
      latencyMs = Date.now() - startTime;

      if (!response.ok) {
        console.error(`OpenAI API Error (${response.status}):`, await response.text());
        throw new Error("PROVIDER_ERROR");
      }

      const data = await response.json();
      const rawReply = data.choices?.[0]?.message?.content;
      if (typeof rawReply !== "string" || !rawReply) throw new Error("EMPTY_PROVIDER_RESPONSE");
      if (data.choices?.[0]?.finish_reason === "length") {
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
      console.error("OpenAI provider invocation failed:", error);
      await refundAiUsage(auth.accounting, aiRequest.requestId);
      if (isAiTimeout(error)) return providerTimeoutResponse(req, aiRequest.requestId);
      return providerErrorResponse(req, aiRequest.requestId);
    }

    // Never refund or trigger fallback after the provider successfully produced a reply.
    const costUsd = calculateProviderCostUsd(apiModel, inputTokens, outputTokens);
    let balance: number | null = reservation.balance;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        balance = await completeAiUsage(
          auth.accounting,
          aiRequest.requestId,
          { input: inputTokens, output: outputTokens },
          { providerModel: apiModel, costUsd, latencyMs },
        );
        break;
      } catch (completeError) {
        console.error(`[OpenAI] Error registrando consumo (intento ${attempt + 1}):`, completeError);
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
    console.error("Error en Edge Function openai-router:", error);
    return internalErrorResponse(req, aiRequest?.requestId);
  }
});
