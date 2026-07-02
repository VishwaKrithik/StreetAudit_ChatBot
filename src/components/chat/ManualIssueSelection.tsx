"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { AuditState } from "@/lib/audit/state";
import { getNotPresentCategories } from "@/lib/audit/state";
import { CATEGORY_DISPLAY_NAMES, CATEGORY_ICONS, type AuditCategoryId } from "@/lib/audit/categories";

interface ManualIssueSelectionProps {
  auditState: AuditState;
  onAddSelected: (categories: AuditCategoryId[]) => void;
  onCancel: () => void;
}

export function ManualIssueSelection({ auditState, onAddSelected, onCancel }: ManualIssueSelectionProps) {
  const [selected, setSelected] = useState<Set<AuditCategoryId>>(new Set());

  const availableCategories = getNotPresentCategories(auditState);

  const toggleSelection = (catId: AuditCategoryId) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) {
        next.delete(catId);
      } else {
        next.add(catId);
      }
      return next;
    });
  };

  const handleSubmit = () => {
    onAddSelected(Array.from(selected));
  };

  if (availableCategories.length === 0) {
    return (
      <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-glass)] mt-2 mx-11 mb-4">
        <p className="text-sm text-[var(--text-secondary)]">All issues have already been added.</p>
        <button
          onClick={onCancel}
          className="mt-3 text-sm font-medium text-[var(--accent-primary)] hover:underline"
        >
          Close
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="p-5 rounded-2xl border border-[var(--border-medium)] bg-[var(--bg-secondary)] mt-2 mb-4 mx-11 shadow-sm"
    >
      <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">
        Select issues to add:
      </h3>
      
      <div className="flex flex-wrap gap-2 mb-5">
        {availableCategories.map((cat) => {
          const isSelected = selected.has(cat);
          return (
            <button
              key={cat}
              onClick={() => toggleSelection(cat)}
              className={`
                flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all border
                ${isSelected 
                  ? "bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white shadow-md shadow-accent/20" 
                  : "bg-[var(--bg-glass)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]/50 hover:bg-[var(--bg-glass-hover)] hover:text-[var(--text-primary)]"
                }
              `}
            >
              <span>{CATEGORY_ICONS[cat]}</span>
              <span>{CATEGORY_DISPLAY_NAMES[cat]}</span>
            </button>
          );
        })}
      </div>

      <div className="flex gap-3 justify-end border-t border-[var(--border-subtle)] pt-4">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-glass-hover)] transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={selected.size === 0}
          className={`
            px-5 py-2 text-sm font-medium rounded-xl transition-all
            ${selected.size > 0
              ? "bg-[var(--accent-primary)] text-white hover:brightness-110 shadow-sm"
              : "bg-[var(--border-subtle)] text-[var(--text-tertiary)] cursor-not-allowed"
            }
          `}
        >
          Add Selected Issues
        </button>
      </div>
    </motion.div>
  );
}
