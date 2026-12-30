/**
 * Catálogo canónico de modelos de IA, mapeo de modos y cálculo de costo real en USD.
 * Fuente de verdad técnica para enrutamiento y telemetría económica de Space Lab.
 */

export interface ModelPricing {
  inputPerMillion: number;
  outputPerMillion: number;
}

export interface ModelMetadata {
  provider: "openai" | "gemini" | "deepseek";
  apiModel: string;
  displayName: string;
  qualityTier: "fast" | "balanced" | "max_quality";
  pricing: ModelPricing;
}

export const CURRENT_COST_VERSION = "2026-09";

/**
 * Precios oficiales aproximados por millón de tokens (USD) a septiembre de 2026.
 */
export const MODEL_CATALOG: Record<string, ModelMetadata> = {
  "gpt-6-luna": {
    provider: "openai",
    apiModel: "gpt-6-luna",
    displayName: "GPT-6 Luna (Principal / Predeterminado)",
    qualityTier: "fast",
    pricing: { inputPerMillion: 0.15, outputPerMillion: 0.60 },
  },
  "gpt-6.1-sol": {
    provider: "openai",
    apiModel: "gpt-6.1-sol",
    displayName: "GPT-6.1 Sol (Avanzado y Curricular)",
    qualityTier: "max_quality",
    pricing: { inputPerMillion: 2.00, outputPerMillion: 10.00 },
  },
  "gpt-5.6-terra": {
    provider: "openai",
    apiModel: "gpt-6.1-sol",
    displayName: "GPT-5.6 Terra (Alias legacy a GPT-6.1 Sol)",
    qualityTier: "max_quality",
    pricing: { inputPerMillion: 2.00, outputPerMillion: 10.00 },
  },
  "gemini-helium": {
    provider: "gemini",
    apiModel: "gemini-helium",
    displayName: "Gemini Helium (Multimodal Nativo)",
    qualityTier: "fast",
    pricing: { inputPerMillion: 1.50, outputPerMillion: 7.50 },
  },
  "deepseek-chat": {
    provider: "deepseek",
    apiModel: "deepseek-chat",
    displayName: "DeepSeek Chat V3 (Conversacional)",
    qualityTier: "balanced",
    pricing: { inputPerMillion: 0.14, outputPerMillion: 0.28 },
  },
  "deepseek-reasoner": {
    provider: "deepseek",
    apiModel: "deepseek-reasoner",
    displayName: "DeepSeek R1 (Razonamiento Pedagógico)",
    qualityTier: "max_quality",
    pricing: { inputPerMillion: 0.55, outputPerMillion: 2.19 },
  },
};

/**
 * Mapeo de identificadores recibidos del cliente (modelos activos + alias de compatibilidad)
 * hacia el modelo canónico real invocado en la API.
 */
export const MODEL_ALIAS_MAP: Record<string, string> = {
  // Modelos canónicos activos (invocación directa sin degradar)
  "gpt-6-luna": "gpt-6-luna",
  "gpt-6.1-sol": "gpt-6.1-sol",
  "gpt-6-sol": "gpt-6.1-sol",
  "gemini-helium": "gemini-helium",
  "gemini-2.5-flash": "gemini-helium",
  "deepseek-chat": "deepseek-chat",
  "deepseek-reasoner": "deepseek-reasoner",

  // Alias y variantes DeepSeek
  "deepseek-v3": "deepseek-chat",
  "deepseek-r1": "deepseek-reasoner",

  // Modos comerciales de calidad
  "fast": "gpt-6-luna",
  "balanced": "deepseek-chat",
  "max_quality": "gpt-6.1-sol",
  "automatic": "gpt-6-luna",

  // Compatibilidad hacia atrás / redirección a los modelos nuevos
  "gpt-5.6-terra": "gpt-6.1-sol",
  "gpt-4o-mini": "gpt-6-luna",
  "gpt-4o": "gpt-6.1-sol",
  "gpt-5.4-mini": "gpt-6-luna",
  "gpt-5.6-luna": "gpt-6.1-sol",
  "gpt-6-astra": "gpt-6.1-sol",
  "gemini-2.0-flash": "gemini-helium",
};

/**
 * Resuelve el modelo real de la API a partir de un identificador o modo.
 */
export function resolveApiModel(requestedModelOrMode: string, defaultModel = "gpt-6-luna"): string {
  const normalized = (requestedModelOrMode || "").trim().toLowerCase();
  return MODEL_ALIAS_MAP[normalized] || normalized || defaultModel;
}

/**
 * Calcula el costo real en USD basado en el consumo de tokens y el precio del modelo.
 * Devuelve un número redondeado a 6 decimales.
 */
export function calculateProviderCostUsd(
  apiModel: string,
  inputTokens: number = 0,
  outputTokens: number = 0,
): number {
  const meta = MODEL_CATALOG[apiModel] || MODEL_CATALOG["gpt-6-luna"];
  const inputCost = (Math.max(0, inputTokens) / 1_000_000) * meta.pricing.inputPerMillion;
  const outputCost = (Math.max(0, outputTokens) / 1_000_000) * meta.pricing.outputPerMillion;
  const total = inputCost + outputCost;
  return Math.round(total * 1_000_000) / 1_000_000;
}
