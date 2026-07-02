"use client";

export function TypingIndicator() {
  return (
    <div className="flex justify-start mb-3">
      <div className="flex max-w-[85%] gap-3">
        {/* Avatar */}
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-tertiary)] text-xs font-bold text-[var(--text-secondary)] border border-[var(--border-subtle)]">
          AI
        </div>
        {/* Dots */}
        <div className="glass flex items-center gap-1.5 rounded-2xl rounded-tl-md px-5 py-4">
          <span className="typing-dot block h-2 w-2 rounded-full bg-[var(--text-tertiary)]" />
          <span className="typing-dot block h-2 w-2 rounded-full bg-[var(--text-tertiary)]" />
          <span className="typing-dot block h-2 w-2 rounded-full bg-[var(--text-tertiary)]" />
        </div>
      </div>
    </div>
  );
}
