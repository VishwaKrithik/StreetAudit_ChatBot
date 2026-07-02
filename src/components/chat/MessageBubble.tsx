"use client";

import { motion } from "framer-motion";

interface DisplayMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface MessageBubbleProps {
  message: DisplayMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={`flex w-full ${isUser ? "justify-end" : "justify-start"} mb-3`}
    >
      <div className={`flex max-w-[85%] gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
        {/* Avatar */}
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
            isUser
              ? "bg-[var(--accent-primary)] text-white"
              : "bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border-subtle)]"
          }`}
          aria-hidden="true"
        >
          {isUser ? "U" : "AI"}
        </div>

        {/* Bubble */}
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
            isUser
              ? "bg-[var(--accent-primary)] text-white rounded-tr-md"
              : "glass text-[var(--text-primary)] rounded-tl-md"
          }`}
        >
          {/* Render content with basic line breaks */}
          {message.content.split("\n").map((line, i) => (
            <span key={i}>
              {line.startsWith("•") ? (
                <span className="flex items-start gap-2 mt-1">
                  <span className="text-[var(--green)] mt-0.5">•</span>
                  <span>{line.substring(1).trim()}</span>
                </span>
              ) : (
                line
              )}
              {i < message.content.split("\n").length - 1 && <br />}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
