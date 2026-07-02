/**
 * OpenAI Provider
 */

import OpenAI from "openai";
import type {
  LLMProvider,
  ConversationMessage,
  ExtractionResult,
} from "../types";
import { ProviderError, ExtractionError } from "../../errors";
import { logger } from "../../logger";

export class OpenAIProvider implements LLMProvider {
  readonly name = "openai";
  private readonly client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async generateConversation(
    systemPrompt: string,
    messages: ConversationMessage[]
  ): Promise<string> {
    try {
      const openaiMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] =
        [
          { role: "system", content: systemPrompt },
          ...messages.map((m) => ({
            role: m.role as "user" | "assistant",
            content: m.content,
          })),
        ];

      const completion = await this.client.chat.completions.create({
        model: "gpt-4o",
        messages: openaiMessages,
        temperature: 0.7,
        max_tokens: 1024,
      });

      const text = completion.choices[0]?.message?.content;

      if (!text) {
        throw new ProviderError("openai", "Empty response from model");
      }

      return text;
    } catch (error) {
      if (error instanceof ProviderError) throw error;
      logger.error("OpenAI conversation error", { error: String(error) });
      throw new ProviderError(
        "openai",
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
      const openaiMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] =
        [
          { role: "system", content: systemPrompt },
          ...messages.map((m) => ({
            role: m.role as "user" | "assistant",
            content: m.content,
          })),
        ];

      const completion = await this.client.chat.completions.create({
        model: "gpt-4o",
        messages: openaiMessages,
        temperature: 0,
        max_tokens: 512,
        response_format: { type: "json_object" },
      });

      const text = completion.choices[0]?.message?.content;

      if (!text) {
        throw new ExtractionError("Empty extraction response from OpenAI");
      }

      return this.parseExtractionResponse(text);
    } catch (error) {
      if (error instanceof ExtractionError) throw error;
      if (error instanceof ProviderError) throw error;
      logger.error("OpenAI extraction error", { error: String(error) });
      throw new ProviderError(
        "openai",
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
      logger.warn("Failed to parse OpenAI extraction response", {
        raw: raw.substring(0, 500),
      });
      return { categories: [] };
    }
  }
}
