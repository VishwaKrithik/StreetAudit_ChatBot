/**
 * Database Placeholder — Persist audit observations.
 *
 * This is a placeholder implementation. Replace with a real database
 * (Postgres, Supabase, MongoDB, etc.) for production use.
 */

import type { AuditState } from "./state";
import { logger } from "../logger";

export interface AuditRecord {
  sessionId: string;
  observations: AuditState;
  timestamp: string;
}

/**
 * Save the current audit state to the database.
 * Called after every user message to persist observations immediately.
 */
export async function saveToDatabase(
  sessionId: string,
  observations: AuditState
): Promise<void> {
  const record: AuditRecord = {
    sessionId,
    observations,
    timestamp: new Date().toISOString(),
  };

  // ──────────────────────────────────────────────────────────────
  // PLACEHOLDER: Replace this with actual database persistence.
  //
  // Example implementations:
  //
  // PostgreSQL (with Prisma):
  //   await prisma.auditSession.upsert({
  //     where: { sessionId },
  //     update: { observations, updatedAt: new Date() },
  //     create: { sessionId, observations, createdAt: new Date() },
  //   });
  //
  // Supabase:
  //   await supabase.from("audit_sessions").upsert({
  //     session_id: sessionId,
  //     observations,
  //     updated_at: new Date().toISOString(),
  //   });
  //
  // MongoDB:
  //   await db.collection("auditSessions").updateOne(
  //     { sessionId },
  //     { $set: { observations, updatedAt: new Date() } },
  //     { upsert: true }
  //   );
  // ──────────────────────────────────────────────────────────────

  logger.info("Database save", {
    sessionId: record.sessionId,
    timestamp: record.timestamp,
    categoriesDiscussed: Object.values(observations).filter((v) => v.discussed).length,
    categoriesPresent: Object.values(observations).filter((v) => v.present).length,
  });
}
