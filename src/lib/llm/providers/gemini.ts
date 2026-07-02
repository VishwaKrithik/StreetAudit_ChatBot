/**
 * Google Gemini Provider
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import type {
  LLMProvider,
  ConversationMessage,
  ExtractionResult,
} from "../types";
import { ProviderError, ExtractionError } from "../../errors";
import { logger } from "../../logger";

export class GeminiProvider implements LLMProvider {
  readonly name = "gemini";
  private readonly client: GoogleGenerativeAI;

  constructor(apiKey: string) {
    this.client = new GoogleGenerativeAI(apiKey);
  }

  async generateConversation(
    systemPrompt: string,
    messages: ConversationMessage[]
  ): Promise<string> {
    try {
      const model = this.client.getGenerativeModel({
        model: "gemini-2.5-flash",
        systemInstruction: systemPrompt,
      });

      // logger.info("Gemini messages", {
      //   messages: messages.map(m => ({
      //     role: m.role,
      //     content: m.content.substring(0, 50),
      //   })),
      // });

      let history = messages.slice(0, -1).map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      // Gemini requires the first history message to have role 'user'
      while (history.length > 0 && history[0].role === "model") {
        history.shift();
      }

      const chat = model.startChat({ history });

      const lastMessage = messages[messages.length - 1];
      const result = await chat.sendMessage(lastMessage.content);
      const text = result.response.text();

      if (!text) {
        throw new ProviderError("gemini", "Empty response from model");
      }

      return text;
    } catch (error) {
      if (error instanceof ProviderError) throw error;
      logger.error("Gemini conversation error", {
        error: String(error),
      });
      throw new ProviderError(
        "gemini",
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
      const model = this.client.getGenerativeModel({
        model: "gemini-2.5-flash",
        systemInstruction: systemPrompt,
        generationConfig: {
          responseMimeType: "application/json",
        },
      });

      let history = messages.slice(0, -1).map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

      // Gemini requires the first history message to have role 'user'
      while (history.length > 0 && history[0].role === "model") {
        history.shift();
      }

      const chat = model.startChat({ history });

      const lastMessage = messages[messages.length - 1];
      const result = await chat.sendMessage(lastMessage.content);
      const text = result.response.text();

      return this.parseExtractionResponse(text);
    } catch (error) {
      if (error instanceof ExtractionError) throw error;
      if (error instanceof ProviderError) throw error;
      logger.error("Gemini extraction error", { error: String(error) });
      throw new ProviderError(
        "gemini",
        "Failed to extract audit information",
        error
      );
    }
  }

  private parseExtractionResponse(raw: string): ExtractionResult {
    try {
      // Strip markdown fences if present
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
      logger.warn("Failed to parse Gemini extraction response", {
        raw: raw.substring(0, 500),
      });
      return { categories: [] };
    }
  }
}
