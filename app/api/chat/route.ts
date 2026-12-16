import { NextRequest, NextResponse } from "next/server";
import { handleStudioChat } from "@/lib/studioChat";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload.", code: "BAD_REQUEST" },
      { status: 400 },
    );
  }

  const { status, payload } = await handleStudioChat(
    body,
    process.env.GEMINI_API_KEY,
  );
  return NextResponse.json(payload, { status });
}
