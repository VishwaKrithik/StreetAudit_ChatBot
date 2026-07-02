"use client";

import { forwardRef, useState, useCallback, type KeyboardEvent, type ChangeEvent } from "react";

interface MessageInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export const MessageInput = forwardRef<HTMLTextAreaElement, MessageInputProps>(
  function MessageInput({ onSend, disabled = false, placeholder = "Type your response..." }, ref) {
    const [value, setValue] = useState("");

    const handleSend = useCallback(() => {
      if (!value.trim() || disabled) return;
      onSend(value);
      setValue("");
    }, [value, disabled, onSend]);

    const handleKeyDown = useCallback(
      (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          handleSend();
        }
      },
      [handleSend]
    );

    const handleChange = useCallback((e: ChangeEvent<HTMLTextAreaElement>) => {
      setValue(e.target.value);
    }, []);

    return (
      <div className="glass flex items-end gap-3 rounded-2xl px-4 py-3 transition-all focus-within:border-[var(--accent-primary)]/40 focus-within:shadow-[0_0_0_1px_var(--accent-primary),0_0_20px_var(--accent-glow)]">
        <textarea
          ref={ref}
          id="message-input"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          rows={1}
          className="max-h-40 min-h-[24px] flex-1 resize-none bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Message input"
        />
        <button
          onClick={handleSend}
          disabled={!value.trim() || disabled}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white transition-all hover:bg-[var(--accent-primary-hover)] disabled:opacity-30 disabled:cursor-not-allowed active:scale-95"
          aria-label="Send message"
          id="send-message-btn"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </button>
      </div>
    );
  }
);
