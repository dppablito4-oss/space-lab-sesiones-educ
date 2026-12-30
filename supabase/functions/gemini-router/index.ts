import { getAuthenticatedContext } from "../_shared/auth.ts";
import { preflightResponse, jsonResponse, readJsonWithLimit } from "../_shared/cors.ts";
import { requireInternalGateway } from "../_shared/internal-gateway.ts";
import { providerErrorResponse, providerTimeoutResponse, configurationErrorResponse, internalErrorResponse, entitlementErrorResponse } from "../_shared/ai-errors.ts";
import { AiCreditError, completeAiUsage, creditErrorPayload, refundAiUsage, reserveAiCredits } from "../_shared/ai-credits.ts";
import { buildPromptRequest, type BuiltPrompt } from "../_shared/prompt-builder.ts";
import { calculateProviderCostUsd } from "../_shared/model-catalog.ts";
import { checkFeatureEntitlements, getRequiredFeatureKeys } from "../_shared/entitlements.ts";
import { aiAvailabilityResponse, fetchWithTimeout, isAiTimeout, providerRequestTimeoutMs } from "../_shared/ai-runtime.ts";

const DEFAULT_MODEL = "gemini-helium";
const API_REVISION = "2026-05-20";
const MAX_REQUEST_BYTES = 6 * 1024 * 1024;
const MAX_SOURCE_BASE64_CHARS = 4 * 1024 * 1024;

const ALLOWED_MEDIA_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/ogg",
  "audio/webm",
  "audio/mp4",
  "audio/aac",
]);

function mediaBlockType(mimeType: string): "image" | "document" | "audio" | null {
  if (!ALLOWED_MEDIA_MIME_TYPES.has(mimeType)) return null;
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType === "application/pdf") return "document";
  if (mimeType.startsWith("audio/")) return "audio";
  return null;
}

interface InteractionContentItem {
  type?: string;
  text?: string;
}

interface InteractionStep {
  type?: string;
  content?: InteractionContentItem[];
}

interface InteractionResponse {
  status?: string;
  steps?: InteractionStep[];
  usage?: {
    total_input_tokens?: number;
    total_output_tokens?: number;
    total_thought_tokens?: number;
  };
}

function extractModelOutputText(data: InteractionResponse): string {
  const steps = Array.isArray(data.steps) ? data.steps : [];
  const chunks: string[] = [];
  for (const step of steps) {
    if (step?.type !== "model_output" || !Array.isArray(step.content)) continue;
    for (const item of step.content) {
      if (item?.type === "text" && typeof item.text === "string") {
        chunks.push(item.text);
      }
    }
  }
  return chunks.join("").trim();
}

Deno.serve(async (req) => {
  const preflight = preflightResponse(req);
  if (preflight) return preflight;
  if (req.method !== "POST") return jsonResponse(req, { error: "Método no permitido.", code: "METHOD_NOT_ALLOWED" }, 405);
  const gatewayDenied = requireInternalGateway(req);
  if (gatewayDenied) return gatewayDenied;
  const unavailable = aiAvailabilityResponse(req, "gemini");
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

    const effectiveModel = Deno.env.get("GEMINI_MODEL")?.trim() || DEFAULT_MODEL;
    const sourceFile = aiRequest.sourceFile;
    if (sourceFile?.base64 && !sourceFile.textContent) {
      const mimeType = (sourceFile.type || "").toLowerCase();
      if (!mediaBlockType(mimeType)) {
        return jsonResponse(req, {
          error: "Tipo de archivo adjunto no permitido para análisis multimodal.",
          code: "UNSUPPORTED_ATTACHMENT_MIME",
          requestId: aiRequest.requestId,
        }, 400);
      }
    }

    // Verificación de Entitlements (en modo SHADOW para beta)
    const hasAttachment = Boolean(sourceFile);
    const featureKeys = getRequiredFeatureKeys(aiRequest.action, {
      hasAttachment,
      modelQuality: "fast",
    });

    const entitlement = await checkFeatureEntitlements(auth.client, featureKeys, {
      userId: auth.user.id,
      requestId: aiRequest.requestId,
    });

    if (!entitlement.allowed) {
      return entitlementErrorResponse(req, aiRequest.requestId, entitlement.featureKey, entitlement.plan);
    }

    const apiKey = Deno.env.get("API-KEY-GEMINI") || Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      console.error("Falta GEMINI_API_KEY en el entorno.");
      return configurationErrorResponse(req, aiRequest.requestId);
    }

    let reservation;
    try {
      reservation = await reserveAiCredits(auth.accounting, {
        requestId: aiRequest.requestId,
        action: aiRequest.action,
        provider: "gemini",
        model: effectiveModel,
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
      const inputBlocks: Array<Record<string, unknown>> = [{ type: "text", text: aiRequest.userPrompt }];
      if (sourceFile?.base64 && sourceFile.base64.length <= MAX_SOURCE_BASE64_CHARS) {
        const mimeType = (sourceFile.type || "").toLowerCase();
        const blockType = mediaBlockType(mimeType);
        if (blockType) {
          inputBlocks.push({ type: blockType, mime_type: mimeType, data: sourceFile.base64 });
        }
      }

      const requestBody: Record<string, unknown> = {
        model: effectiveModel,
        system_instruction: aiRequest.systemPrompt,
        input: inputBlocks,
        store: false,
        generation_config: {
          thinking_level: "minimal",
          max_output_tokens: Math.max(aiRequest.maxOutputTokens || 8192, 32768),
        },
      };
      if (aiRequest.expectsJson) {
        requestBody.response_format = { type: "text", mime_type: "application/json" };
      }

      const startTime = Date.now();
      const response = await fetchWithTimeout("https://generativelanguage.googleapis.com/v1/interactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
          "Api-Revision": API_REVISION,
        },
        body: JSON.stringify(requestBody),
      }, providerRequestTimeoutMs(req, aiRequest.action));
      latencyMs = Date.now() - startTime;

      if (!response.ok) {
        console.error(`Gemini Interactions API Error (${response.status}):`, await response.text());
        throw new Error("PROVIDER_ERROR");
      }

      const data = await response.json() as InteractionResponse;
      if (data.status && data.status !== "completed") {
        console.error("Gemini interaction incomplete/failed status:", data.status);
        throw new Error("INCOMPLETE_PROVIDER_RESPONSE");
      }

      const rawReply = extractModelOutputText(data);
      if (!rawReply) throw new Error("EMPTY_PROVIDER_RESPONSE");
      if (aiRequest.expectsJson) {
        try {
          JSON.parse(rawReply);
        } catch {
          throw new Error("INVALID_PROVIDER_JSON");
        }
      }

      reply = rawReply;
      inputTokens = data.usage?.total_input_tokens ?? 0;
      outputTokens = (data.usage?.total_output_tokens ?? 0) + (data.usage?.total_thought_tokens ?? 0);
    } catch (error) {
      console.error("Gemini provider invocation failed:", error);
      await refundAiUsage(auth.accounting, aiRequest.requestId);
      if (isAiTimeout(error)) return providerTimeoutResponse(req, aiRequest.requestId);
      return providerErrorResponse(req, aiRequest.requestId);
    }

    // Never refund or trigger fallback after the provider successfully produced a reply.
    const costUsd = calculateProviderCostUsd(effectiveModel, inputTokens, outputTokens);
    let balance: number | null = reservation.balance;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        balance = await completeAiUsage(
          auth.accounting,
          aiRequest.requestId,
          { input: inputTokens, output: outputTokens },
          { providerModel: effectiveModel, costUsd, latencyMs },
        );
        break;
      } catch (completeError) {
        console.error(`[Gemini] Error registrando consumo (intento ${attempt + 1}):`, completeError);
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
    console.error("Error en Edge Function gemini-router:", error);
    return internalErrorResponse(req, aiRequest?.requestId);
  }
});
