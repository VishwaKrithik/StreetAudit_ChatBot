/**
 * Audit Categories — The 18 allowed street audit categories.
 * This is the single source of truth for category IDs and display names.
 */

export const AUDIT_CATEGORIES = [
  "trees",
  "blackspot",
  "exposedtransformers",
  "footpath",
  "pothole",
  "streetlights",
  "streetsigns",
  "vehicles",
  "opendefecation",
  "garbageburning",
  "overflowingbins",
  "streetbins",
  "wastecollection",
  "wastesegregation",
  "pests",
  "stagnation",
  "straydogs",
  "flooding",
] as const;

export type AuditCategoryId = (typeof AUDIT_CATEGORIES)[number];

export const CATEGORY_DISPLAY_NAMES: Record<AuditCategoryId, string> = {
  trees: "Trees",
  blackspot: "Blackspot (Accident-Prone Area)",
  exposedtransformers: "Exposed Transformers",
  footpath: "Footpath / Sidewalk",
  pothole: "Potholes",
  streetlights: "Streetlights",
  streetsigns: "Street Signs",
  vehicles: "Vehicles",
  opendefecation: "Open Defecation",
  garbageburning: "Garbage Burning",
  overflowingbins: "Overflowing Bins",
  streetbins: "Street Bins",
  wastecollection: "Waste Collection",
  wastesegregation: "Waste Segregation",
  pests: "Pests",
  stagnation: "Water Stagnation",
  straydogs: "Stray Dogs",
  flooding: "Flooding / Waterlogging",
};

export const CATEGORY_ICONS: Record<AuditCategoryId, string> = {
  trees: "🌳",
  blackspot: "⚠️",
  exposedtransformers: "⚡",
  footpath: "🚶",
  pothole: "🕳️",
  streetlights: "💡",
  streetsigns: "🪧",
  vehicles: "🚗",
  opendefecation: "🚫",
  garbageburning: "🔥",
  overflowingbins: "🗑️",
  streetbins: "♻️",
  wastecollection: "🚛",
  wastesegregation: "📦",
  pests: "🐀",
  stagnation: "💧",
  straydogs: "🐕",
  flooding: "🌊",
};
