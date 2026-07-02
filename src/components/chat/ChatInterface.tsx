"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { MessageInput } from "@/components/chat/MessageInput";
import { TypingIndicator } from "@/components/chat/TypingIndicator";
import { QuickActions } from "@/components/chat/QuickActions";
import { AuditSidebar } from "@/components/sidebar/AuditSidebar";
import type { AuditState } from "@/lib/audit/state";
import { createInitialState, updateState, isAuditComplete, generateReviewMessage, markCategoriesPresent } from "@/lib/audit/state";
import type { ConversationMessage, ExtractionResult } from "@/lib/llm/types";
import { ManualIssueSelection } from "@/components/chat/ManualIssueSelection";
import type { AuditCategoryId } from "@/lib/audit/categories";

const MAX_ASSISTANT_PROMPTS = 5;

// ─── Types ───────────────────────────────────────────────────────

interface DisplayMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

type ConversationPhase = "greeting" | "interview" | "summary" | "finished";

// ─── Initial greeting ────────────────────────────────────────────

const INITIAL_GREETING: DisplayMessage = {
  id: "greeting-1",
  role: "assistant",
  content: "Hi there! 👋 I'm your Street Audit Assistant. I'll help you report any issues you've noticed on your street. Can you describe your street?",
  timestamp: new Date(),
};

// ─── Component ───────────────────────────────────────────────────

export function ChatInterface() {
  const [messages, setMessages] = useState<DisplayMessage[]>([INITIAL_GREETING]);
  const [auditState, setAuditState] = useState<AuditState>(createInitialState());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<ConversationPhase>("greeting");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isManualSelecting, setIsManualSelecting] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sessionIdRef = useRef(`session-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // ─── Send Message ────────────────────────────────────────────

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      setError(null);

      const userMessage: DisplayMessage = {
        id: `user-${Date.now()}`,
        role: "user",
        content: content.trim(),
        timestamp: new Date(),
      };

      const lowerContent = content.trim().toLowerCase();
      if (lowerContent === "done" || lowerContent === "exit" || lowerContent === "yes, that's everything") {
        const assistantMessage: DisplayMessage = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: "Audit complete. Thank you for your time!",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, userMessage, assistantMessage]);
        setPhase("finished");
        return;
      }

      const userMessagesCount = messages.filter((m) => m.role === "user").length;

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        // Build conversation history for the API
        const conversationHistory: ConversationMessage[] = [
          ...messages.map((m) => ({ role: m.role, content: m.content })),
          { role: "user" as const, content: content.trim() },
        ];

        const response = await axios.post<{
          reply: string;
          extraction: ExtractionResult;
        }>("/api/chat", {
          messages: conversationHistory,
          auditState,
          sessionId: sessionIdRef.current,
        });

        const { reply, extraction } = response.data;

        // Update audit state with extracted categories
        if (extraction.categories.length > 0) {
          setAuditState((prev) => {
            const updated = updateState(prev, extraction.categories);
            return updated;
          });
        }

        // Check conversation phase
        const updatedState = updateState(auditState, extraction.categories);
        
        const isMaxQuestionsReached = userMessagesCount >= MAX_ASSISTANT_PROMPTS - 1;
        const shouldReview = isMaxQuestionsReached || isAuditComplete(updatedState);

        if (shouldReview) {
          setPhase("summary");
        } else if (phase === "greeting") {
          setPhase("interview");
        }

        const isNowSummary = shouldReview || phase === "summary";
        const contentToDisplay = isNowSummary ? generateReviewMessage(updatedState) : reply;

        const assistantMessage: DisplayMessage = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: contentToDisplay,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, assistantMessage]);

        // Detect final confirmation phase
        const lowerReply = reply.toLowerCase();
        if (
          lowerReply.includes("did i miss") ||
          lowerReply.includes("anything else") ||
          lowerReply.includes("any other issues") ||
          lowerReply.includes("miss any")
        ) {
          setPhase("summary");
        }

        // Detect end of conversation
        if (
          lowerReply.includes("thank you for") &&
          (lowerReply.includes("taking the time") ||
            lowerReply.includes("your help") ||
            lowerReply.includes("reporting") ||
            lowerReply.includes("audit is complete") ||
            lowerReply.includes("have a great"))
        ) {
          const userLower = content.trim().toLowerCase();
          if (
            userLower === "no" ||
            userLower === "nope" ||
            userLower === "nothing else" ||
            userLower === "that's everything" ||
            userLower === "thats everything" ||
            userLower === "no, that's everything" ||
            userLower === "no that's everything" ||
            userLower.includes("nothing else") ||
            userLower.includes("that's all") ||
            userLower.includes("thats all")
          ) {
            setPhase("finished");
          }
        }
      } catch (err) {
        let errorMessage = "Something went wrong. Please try again.";

        if (axios.isAxiosError(err) && err.response?.data) {
          const data = err.response.data;
          if (data.type === "configuration") {
            errorMessage = `⚙️ Configuration Error: ${data.error}`;
          } else if (data.type === "provider") {
            errorMessage = `🔌 Provider Error: ${data.error}`;
          } else {
            errorMessage = data.error || errorMessage;
          }
        }

        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [messages, auditState, isLoading, phase]
  );

  // ─── Quick Actions ───────────────────────────────────────────

  const handleNothingElse = useCallback(() => {
    sendMessage("Yes, that's everything");
  }, [sendMessage]);

  const handleAddAnother = useCallback(() => {
    setIsManualSelecting(true);
  }, []);

  const handleManualAdd = useCallback((categories: AuditCategoryId[]) => {
    const updatedState = markCategoriesPresent(auditState, categories);
    setAuditState(updatedState);
    
    // Add an assistant message with the updated summary
    const assistantMessage: DisplayMessage = {
      id: `assistant-${Date.now()}`,
      role: "assistant",
      content: generateReviewMessage(updatedState),
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, assistantMessage]);
    setIsManualSelecting(false);
  }, [auditState]);

  // ─── Render ──────────────────────────────────────────────────

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Main Chat Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Header */}
        <header className="glass flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white text-sm font-bold">
              SA
            </div>
            <div>
              <h1 className="text-base font-semibold text-[var(--text-primary)]">
                Street Audit AI
              </h1>
              <p className="text-xs text-[var(--text-tertiary)]">
                Conversational street condition assessment
              </p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text-secondary)] transition-all hover:bg-[var(--bg-glass-hover)] hover:text-[var(--text-primary)]"
            aria-label={sidebarOpen ? "Close audit panel" : "Open audit panel"}
            id="toggle-sidebar-btn"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M15 3v18" />
            </svg>
            <span className="hidden sm:inline">Audit Panel</span>
          </button>
        </header>

        {/* Messages */}
        <main
          className="flex-1 overflow-y-auto px-4 py-6"
          role="log"
          aria-label="Chat messages"
          id="chat-messages-area"
        >
          <div className="mx-auto max-w-3xl space-y-1">
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
            </AnimatePresence>

            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <TypingIndicator />
              </motion.div>
            )}

            {/* Quick Actions for final confirmation */}
            <AnimatePresence>
              {phase === "summary" && !isLoading && !isManualSelecting && (
                <QuickActions
                  onNothingElse={handleNothingElse}
                  onAddAnother={handleAddAnother}
                />
              )}
            </AnimatePresence>

            <AnimatePresence>
              {isManualSelecting && (
                <ManualIssueSelection 
                  auditState={auditState} 
                  onAddSelected={handleManualAdd} 
                  onCancel={() => setIsManualSelecting(false)} 
                />
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>
        </main>

        {/* Error Banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-[var(--border-subtle)] bg-red-500/5 px-6 py-3"
            >
              <p className="mx-auto max-w-3xl text-sm text-[var(--red)]">
                {error}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input */}
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-4 py-4">
          <div className="mx-auto max-w-3xl">
            <MessageInput
              ref={inputRef}
              onSend={sendMessage}
              disabled={isLoading || phase === "finished"}
              placeholder={
                phase === "finished"
                  ? "Audit complete. Thank you!"
                  : "Type your response..."
              }
            />
          </div>
        </div>
      </div>

      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <AuditSidebar
            auditState={auditState}
            onClose={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
