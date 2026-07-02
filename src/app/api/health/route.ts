/**
 * GET /api/health
 *
 * Health check endpoint that validates provider configuration.
 */

import { NextResponse } from "next/server";
import { validateProviderConfig } from "@/lib/llm";

export async function GET() {
  const configError = validateProviderConfig();

  if (configError) {
    return NextResponse.json(
      {
        status: "unhealthy",
        error: configError,
        provider: process.env.LLM_PROVIDER || "not set",
      },
      { status: 503 }
    );
  }

  return NextResponse.json({
    status: "healthy",
    provider: process.env.LLM_PROVIDER,
    timestamp: new Date().toISOString(),
  });
}
