/**
 * Audit State — Pure functions for managing category observation state.
 *
 * Each category stores { present, discussed } creating three states:
 * - Not discussed:        { present: false, discussed: false }
 * - Discussed but absent: { present: false, discussed: true }
 * - Discussed and present:{ present: true,  discussed: true }
 *
 * Existing observations are NEVER overwritten.
 */

import { AUDIT_CATEGORIES, CATEGORY_DISPLAY_NAMES, type AuditCategoryId } from "./categories";
import type { ExtractedCategory } from "../llm/types";

// ─── Types ───────────────────────────────────────────────────────

export interface CategoryState {
  present: boolean;
  discussed: boolean;
}

export type AuditState = Record<AuditCategoryId, CategoryState>;

// ─── Factory ─────────────────────────────────────────────────────

export function createInitialState(): AuditState {
  const state = {} as AuditState;
  for (const cat of AUDIT_CATEGORIES) {
    state[cat] = { present: false, discussed: false };
  }
  return state;
}

// ─── Update ──────────────────────────────────────────────────────

/**
 * Apply extracted categories to audit state.
 * Never overwrites an already-discussed category.
 */
export function updateState(
  currentState: AuditState,
  extractedCategories: ExtractedCategory[]
): AuditState {
  const next = { ...currentState };

  for (const extracted of extractedCategories) {
    const catId = extracted.category as AuditCategoryId;

    // Only accept known categories
    if (!AUDIT_CATEGORIES.includes(catId)) continue;

    // Never overwrite existing observations
    if (next[catId].discussed) continue;

    next[catId] = {
      present: extracted.present,
      discussed: true,
    };
  }

  return next;
}

/**
 * Manually mark specific categories as present.
 * This overwrites previous observations for these categories.
 */
export function markCategoriesPresent(
  currentState: AuditState,
  categories: AuditCategoryId[]
): AuditState {
  const next = { ...currentState };

  for (const catId of categories) {
    if (!AUDIT_CATEGORIES.includes(catId)) continue;
    next[catId] = {
      present: true,
      discussed: true,
    };
  }

  return next;
}

// ─── Queries ─────────────────────────────────────────────────────

export function getUndiscussedCategories(state: AuditState): AuditCategoryId[] {
  return AUDIT_CATEGORIES.filter((cat) => !state[cat].discussed);
}

export function getPresentCategories(state: AuditState): AuditCategoryId[] {
  return AUDIT_CATEGORIES.filter((cat) => state[cat].present);
}

export function getNotPresentCategories(state: AuditState): AuditCategoryId[] {
  return AUDIT_CATEGORIES.filter((cat) => !state[cat].present);
}

export function getDiscussedCategories(state: AuditState): AuditCategoryId[] {
  return AUDIT_CATEGORIES.filter((cat) => state[cat].discussed);
}

export function getSummary(state: AuditState): string {
  const present = getPresentCategories(state);

  if (present.length === 0) {
    return "No street issues were detected during this audit.";
  }

  const items = present
    .map((cat) => `• ${CATEGORY_DISPLAY_NAMES[cat]}`)
    .join("\n");

  return `Street issues detected:\n${items}`;
}

export function generateReviewMessage(state: AuditState): string {
  const present = getPresentCategories(state);

  if (present.length === 0) {
    return "It sounds like your street is in good condition! I didn't note any issues based on our conversation.\n\nAre there any other issues affecting your street?";
  }

  const items = present
    .map((cat) => `• ${CATEGORY_DISPLAY_NAMES[cat]}`)
    .join("\n");

  return `I've recorded the following issues on your street:\n\n${items}\n\nAre these all the issues affecting your street?`;
}

export function isAuditComplete(state: AuditState): boolean {
  return getUndiscussedCategories(state).length === 0;
}
