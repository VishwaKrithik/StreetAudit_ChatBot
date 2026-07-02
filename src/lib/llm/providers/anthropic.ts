/**
 * Anthropic Claude Provider
 */

import Anthropic from "@anthropic-ai/sdk";
import type {
  LLMProvider,
  ConversationMessage,
  ExtractionResult,
} from "../types";
import { ProviderError, ExtractionError } from "../../errors";
import { logger } from "../../logger";

export class AnthropicProvider implements LLMProvider {
  readonly name = "anthropic";
  private readonly client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async generateConversation(
    systemPrompt: string,
    messages: ConversationMessage[]
  ): Promise<string> {
    try {
      const anthropicMessages: Anthropic.MessageParam[] = messages.map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      }));

      const response = await this.client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: systemPrompt,
        messages: anthropicMessages,
      });

      const textBlock = response.content.find((b) => b.type === "text");
      const text = textBlock && "text" in textBlock ? textBlock.text : null;

      if (!text) {
        throw new ProviderError("anthropic", "Empty response from model");
      }

      return text;
    } catch (error) {
      if (error instanceof ProviderError) throw error;
      logger.error("Anthropic conversation error", { error: String(error) });
      throw new ProviderError(
        "anthropic",
        "Failed to generate conversation response",
        error
      );
    }
  }

  async extractAuditInformation(
    systemPrompt: string,
    messages: ConversationMessage[]
  ): Promise<ExtractionResult> {
    try {
      const anthropicMessages: Anthropic.MessageParam[] = messages.map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      }));

      const response = await this.client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 512,
        system:
          systemPrompt +
          "\n\nIMPORTANT: Return ONLY the raw JSON object. No markdown formatting, no code fences, no extra text.",
        messages: anthropicMessages,
      });

      const textBlock = response.content.find((b) => b.type === "text");
      const text = textBlock && "text" in textBlock ? textBlock.text : null;

      if (!text) {
        throw new ExtractionError("Empty extraction response from Anthropic");
      }

      return this.parseExtractionResponse(text);
    } catch (error) {
      if (error instanceof ExtractionError) throw error;
      if (error instanceof ProviderError) throw error;
      logger.error("Anthropic extraction error", { error: String(error) });
      throw new ProviderError(
        "anthropic",
        "Failed to extract audit information",
        error
      );
    }
  }

  private parseExtractionResponse(raw: string): ExtractionResult {
    try {
      let cleaned = raw.trim();
      if (cleaned.startsWith("```")) {
        cleaned = cleaned
          .replace(/^```(?:json)?\s*\n?/, "")
          .replace(/\n?\s*```$/, "");
      }

      const parsed = JSON.parse(cleaned);

      if (!parsed.categories || !Array.isArray(parsed.categories)) {
        return { categories: [] };
      }

      return parsed as ExtractionResult;
    } catch {
      logger.warn("Failed to parse Anthropic extraction response", {
        raw: raw.substring(0, 500),
      });
      return { categories: [] };
    }
  }
}
