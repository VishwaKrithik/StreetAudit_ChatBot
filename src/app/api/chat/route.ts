/**
 * POST /api/chat
 *
 * Server-side API route handling:
 * 1. Receive conversation history + audit state from client
 * 2. Generate conversational response via LLM provider
 * 3. Extract audit categories from latest exchange
 * 4. Persist updated observations
 * 5. Return response + extracted categories
 *
 * API keys never leave the server.
 */

import { NextRequest, NextResponse } from "next/server";
import {
  getProvider,
  buildConversationSystemPrompt,
  buildExtractionSystemPrompt,
  buildExtractionUserMessage,
  type ConversationMessage,
  type ExtractionResult,
} from "@/lib/llm";
import type { AuditState } from "@/lib/audit/state";
import { saveToDatabase } from "@/lib/audit/database";
import { withRetry, ProviderError, ConfigurationError } from "@/lib/errors";
import { logger } from "@/lib/logger";

// ─── Request / Response Types ────────────────────────────────────

interface ChatRequest {
  messages: ConversationMessage[];
  auditState: AuditState;
  sessionId: string;
}

interface ChatResponse {
  reply: string;
  extraction: ExtractionResult;
}

// ─── Route Handler ───────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { messages, auditState, sessionId } = body;

    // Validate request
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required and must not be empty." },
        { status: 400 }
      );
    }

    if (!auditState) {
      return NextResponse.json(
        { error: "auditState is required." },
        { status: 400 }
      );
    }

    // Get provider (throws ConfigurationError if misconfigured)
    const provider = getProvider();

    // 1. Generate conversation response
    const conversationPrompt = buildConversationSystemPrompt(auditState);

    const reply = await withRetry(
      () => provider.generateConversation(conversationPrompt, messages),
      { maxRetries: 2, baseDelayMs: 1000 }
    );

    // 2. Extract audit information from the latest exchange
    let extraction: ExtractionResult = { categories: [] };

    // Only extract if there's at least one user message and one assistant context
    const lastUserMessage = messages[messages.length - 1];
    if (lastUserMessage && lastUserMessage.role === "user") {
      // Find the last assistant message for context
      const lastAssistantMessage =
        [...messages]
          .reverse()
          .find((m) => m.role === "assistant")?.content || "";

      const extractionPrompt = buildExtractionSystemPrompt();
      const extractionUserMsg = buildExtractionUserMessage(
        messages,
        lastAssistantMessage,
        lastUserMessage.content
      );

      try {
        extraction = await withRetry(
          () =>
            provider.extractAuditInformation(extractionPrompt, [
              { role: "user", content: extractionUserMsg },
            ]),
          { maxRetries: 2, baseDelayMs: 500 }
        );
      } catch (extractionError) {
        // Extraction failure should not block conversation
        logger.warn("Extraction failed, continuing without", {
          error: String(extractionError),
        });
        extraction = { categories: [] };
      }
    }

    // 3. Persist observations
    try {
      await saveToDatabase(sessionId || "anonymous", auditState);
    } catch (dbError) {
      logger.warn("Database save failed", { error: String(dbError) });
      // Don't block the response for a DB failure
    }

    logger.info("Chat response generated", {
      provider: provider.name,
      extractedCategories: extraction.categories.length,
      sessionId,
    });

    const response: ChatResponse = { reply, extraction };
    return NextResponse.json(response);
  } catch (error) {
    // ─── Error classification ──────────────────────────────────
    if (error instanceof ConfigurationError) {
      logger.error("Configuration error", { error: error.message });
      return NextResponse.json(
        { error: error.message, type: "configuration" },
        { status: 500 }
      );
    }

    if (error instanceof ProviderError) {
      logger.error("Provider error", {
        provider: error.provider,
        error: error.message,
      });
      return NextResponse.json(
        {
          error: `LLM provider error: ${error.message}`,
          type: "provider",
        },
        { status: 502 }
      );
    }

    logger.error("Unexpected error in /api/chat", {
      error: String(error),
    });
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again.", type: "unknown" },
      { status: 500 }
    );
  }
}
