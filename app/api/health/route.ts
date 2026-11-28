import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "nexus-check",
      version: "0.1.0",
      checks: {
        application: "available",
        verificationEngines: "not_configured",
      },
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
