/**
 * LLM Public API — The ONLY entry point for LLM operations.
 *
 * The rest of the application imports from here.
 * Never import provider SDKs directly.
 */

export { getProvider, validateProviderConfig } from "./provider-factory";
export type {
  LLMProvider,
  ConversationMessage,
  ExtractionResult,
  ExtractedCategory,
  ProviderName,
} from "./types";
export {
  buildConversationSystemPrompt,
  buildExtractionSystemPrompt,
  buildExtractionUserMessage,
} from "./prompts";
