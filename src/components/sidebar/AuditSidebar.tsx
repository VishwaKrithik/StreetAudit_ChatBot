"use client";

import { motion } from "framer-motion";
import type { AuditState } from "@/lib/audit/state";
import {
  AUDIT_CATEGORIES,
  CATEGORY_DISPLAY_NAMES,
  CATEGORY_ICONS,
  type AuditCategoryId,
} from "@/lib/audit/categories";

interface AuditSidebarProps {
  auditState: AuditState;
  onClose: () => void;
}

export function AuditSidebar({ auditState, onClose }: AuditSidebarProps) {
  const presentCount = AUDIT_CATEGORIES.filter(
    (cat) => auditState[cat]?.present
  ).length;
  const discussedCount = AUDIT_CATEGORIES.filter(
    (cat) => auditState[cat]?.discussed
  ).length;

  return (
    <motion.aside
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: 320, opacity: 1 }}
      exit={{ width: 0, opacity: 0 }}
      transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="flex h-screen flex-col overflow-hidden border-l border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
      aria-label="Audit categories panel"
      id="audit-sidebar"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Audit Categories
          </h2>
          <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
            {discussedCount}/{AUDIT_CATEGORIES.length} discussed · {presentCount} found
          </p>
        </div>
        <button
          onClick={onClose}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-tertiary)] transition-all hover:bg-[var(--bg-glass-hover)] hover:text-[var(--text-secondary)]"
          aria-label="Close audit panel"
          id="close-sidebar-btn"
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
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>

      {/* Progress bar */}
      <div className="px-5 py-3">
        <div className="h-1.5 w-full rounded-full bg-[var(--bg-tertiary)] overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[var(--accent-primary)] to-[var(--green)]"
            initial={{ width: 0 }}
            animate={{
              width: `${(discussedCount / AUDIT_CATEGORIES.length) * 100}%`,
            }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Category List */}
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <div className="space-y-1">
          {AUDIT_CATEGORIES.map((catId) => (
            <CategoryRow
              key={catId}
              categoryId={catId}
              state={auditState[catId]}
            />
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="border-t border-[var(--border-subtle)] px-5 py-3">
        <div className="flex items-center gap-4 text-[10px] text-[var(--text-tertiary)]">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--green)]" />
            Detected
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--text-tertiary)]" />
            Absent
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-subtle)]" />
            Unknown
          </span>
        </div>
      </div>
    </motion.aside>
  );
}

// ─── Category Row ────────────────────────────────────────────────

interface CategoryRowProps {
  categoryId: AuditCategoryId;
  state: { present: boolean; discussed: boolean } | undefined;
}

function CategoryRow({ categoryId, state }: CategoryRowProps) {
  const discussed = state?.discussed ?? false;
  const present = state?.present ?? false;

  let statusColor: string;
  let statusBg: string;
  let statusBorder: string;
  let statusLabel: string;

  if (!discussed) {
    // Unknown — gray
    statusColor = "text-[var(--text-tertiary)]";
    statusBg = "bg-[var(--neutral-badge)]";
    statusBorder = "border-[var(--border-subtle)]";
    statusLabel = "Not discussed";
  } else if (present) {
    // Detected — green
    statusColor = "text-[var(--green)]";
    statusBg = "bg-[var(--green-bg)]";
    statusBorder = "border-[var(--green-border)]";
    statusLabel = "Detected";
  } else {
    // Discussed but absent — neutral
    statusColor = "text-[var(--text-tertiary)]";
    statusBg = "bg-transparent";
    statusBorder = "border-[var(--border-subtle)]";
    statusLabel = "Not found";
  }

  return (
    <motion.div
      layout
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all ${
        present ? statusBg : "hover:bg-[var(--bg-glass-hover)]"
      } ${present ? `border ${statusBorder}` : ""}`}
    >
      {/* Icon */}
      <span className="text-base shrink-0" role="img" aria-hidden="true">
        {CATEGORY_ICONS[categoryId]}
      </span>

      {/* Name */}
      <span
        className={`flex-1 text-sm ${
          present
            ? "text-[var(--text-primary)] font-medium"
            : discussed
              ? "text-[var(--text-tertiary)] line-through decoration-[var(--border-medium)]"
              : "text-[var(--text-secondary)]"
        }`}
      >
        {CATEGORY_DISPLAY_NAMES[categoryId]}
      </span>

      {/* Status Indicator */}
      <span className={`text-[10px] font-medium ${statusColor}`}>
        {discussed ? (present ? "✓" : "—") : ""}
      </span>
    </motion.div>
  );
}
