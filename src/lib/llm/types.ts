/**
 * LLM Provider Abstraction — Type Definitions
 *
 * Every provider must implement the LLMProvider interface.
 * The rest of the application NEVER directly imports provider SDKs.
 */

// ─── Message Types ───────────────────────────────────────────────

export type MessageRole = "user" | "assistant" | "system";

export interface ConversationMessage {
  role: MessageRole;
  content: string;
}

// ─── Extraction Types ────────────────────────────────────────────

export interface ExtractedCategory {
  category: string;
  present: boolean;
}

export interface ExtractionResult {
  categories: ExtractedCategory[];
}

// ─── Provider Interface ──────────────────────────────────────────

export interface LLMProvider {
  readonly name: string;

  /**
   * Generate a conversational response for the street audit interview.
   *
   * @param systemPrompt  - The system-level instructions
   * @param messages       - Full conversation history
   * @returns The assistant's reply text
   */
  generateConversation(
    systemPrompt: string,
    messages: ConversationMessage[]
  ): Promise<string>;

  /**
   * Extract structured audit categories from the latest exchange.
   *
   * @param systemPrompt  - The extraction instructions
   * @param messages       - Recent conversation context
   * @returns Parsed extraction result with categories
   */
  extractAuditInformation(
    systemPrompt: string,
    messages: ConversationMessage[]
  ): Promise<ExtractionResult>;
}

// ─── Configuration ───────────────────────────────────────────────

export type ProviderName = "gemini" | "openai" | "anthropic";

export interface ProviderConfig {
  provider: ProviderName;
  apiKey: string;
}
