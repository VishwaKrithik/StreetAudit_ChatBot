/**
 * Provider Factory — Reads LLM_PROVIDER from environment and returns
 * the correct provider instance. Validates configuration at startup.
 */

import type { LLMProvider, ProviderName } from "./types";
import { ConfigurationError } from "../errors";
import { logger } from "../logger";

import { GeminiProvider } from "./providers/gemini";
import { OpenAIProvider } from "./providers/openai";
import { AnthropicProvider } from "./providers/anthropic";

// ─── Provider Registry ───────────────────────────────────────────
// To add a new provider, add an entry here and create the provider file.

type ProviderConstructor = new (apiKey: string) => LLMProvider;

const PROVIDER_REGISTRY: Record<
  string,
  { constructor: ProviderConstructor; envKey: string }
> = {
  gemini: { constructor: GeminiProvider, envKey: "GEMINI_API_KEY" },
  openai: { constructor: OpenAIProvider, envKey: "OPENAI_API_KEY" },
  anthropic: { constructor: AnthropicProvider, envKey: "ANTHROPIC_API_KEY" },
};

// ─── Singleton Cache ─────────────────────────────────────────────

let cachedProvider: LLMProvider | null = null;
let cachedProviderName: string | null = null;

// ─── Factory ─────────────────────────────────────────────────────

export function getProvider(): LLMProvider {
  const providerName = (
    process.env.LLM_PROVIDER || ""
  ).toLowerCase() as ProviderName;

  // Return cached if same provider
  if (cachedProvider && cachedProviderName === providerName) {
    return cachedProvider;
  }

  if (!providerName) {
    throw new ConfigurationError(
      "LLM_PROVIDER is not set. Set it to one of: " +
        Object.keys(PROVIDER_REGISTRY).join(", ") +
        " in your .env file."
    );
  }

  const entry = PROVIDER_REGISTRY[providerName];

  if (!entry) {
    throw new ConfigurationError(
      `Unsupported LLM provider: "${providerName}". ` +
        `Supported providers: ${Object.keys(PROVIDER_REGISTRY).join(", ")}. ` +
        `To add a new provider, implement the LLMProvider interface and register it in provider-factory.ts.`
    );
  }

  const apiKey = process.env[entry.envKey];

  if (!apiKey) {
    throw new ConfigurationError(
      `${entry.envKey} is not set. Add ${entry.envKey}=your_key to your .env file ` +
        `when using LLM_PROVIDER=${providerName}.`
    );
  }

  logger.info("Initializing LLM provider", { provider: providerName });

  cachedProvider = new entry.constructor(apiKey);
  cachedProviderName = providerName;

  return cachedProvider;
}

/**
 * Validate provider configuration without creating an instance.
 * Returns null if valid, or an error message if not.
 */
export function validateProviderConfig(): string | null {
  const providerName = (process.env.LLM_PROVIDER || "").toLowerCase();

  if (!providerName) {
    return "LLM_PROVIDER is not set.";
  }

  const entry = PROVIDER_REGISTRY[providerName];

  if (!entry) {
    return `Unsupported provider: "${providerName}". Supported: ${Object.keys(PROVIDER_REGISTRY).join(", ")}`;
  }

  const apiKey = process.env[entry.envKey];

  if (!apiKey) {
    return `${entry.envKey} is not set for provider "${providerName}".`;
  }

  return null;
}
