"use client";

import { motion } from "framer-motion";

interface QuickActionsProps {
  onNothingElse: () => void;
  onAddAnother: () => void;
}

export function QuickActions({ onNothingElse, onAddAnother }: QuickActionsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="flex justify-start pl-11 gap-3 mb-3"
    >
      <button
        onClick={onNothingElse}
        className="group flex items-center gap-2 rounded-xl border border-[var(--green-border)] bg-[var(--green-bg)] px-4 py-2.5 text-sm font-medium text-[var(--green)] transition-all hover:bg-[var(--green)]/20 hover:border-[var(--green)]/40 active:scale-[0.97]"
        id="confirm-nothing-else-btn"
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
          className="transition-transform group-hover:scale-110"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
        Yes, that&apos;s everything
      </button>

      <button
        onClick={onAddAnother}
        className="group flex items-center gap-2 rounded-xl border border-[var(--border-medium)] bg-[var(--bg-glass)] px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-all hover:bg-[var(--bg-glass-hover)] hover:text-[var(--text-primary)] hover:border-[var(--accent-primary)]/30 active:scale-[0.97]"
        id="add-another-issue-btn"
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
          className="transition-transform group-hover:rotate-90"
        >
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
        I&apos;d like to add another issue
      </button>
    </motion.div>
  );
}
