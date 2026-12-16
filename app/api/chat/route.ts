import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  STUDIO_SYSTEM_INSTRUCTION,
  type StudioAssistantResponse,
  type StudioLeadDraft,
} from "@/lib/studioKnowledge";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type IncomingMessage = {
  role: "user" | "assistant";
  text: string;
};

type InteractionStep =
  | { type: "user_input"; content: Array<{ type: "text"; text: string }> }
  | { type: "model_output"; content: Array<{ type: "text"; text: string }> };

const MODEL_ID = "gemini-3.5-flash-lite" as const;
const MAX_MESSAGES = 14;
const MAX_MESSAGE_LENGTH = 1500;

const emptyDraft: StudioLeadDraft = {
  name: "",
  email: "",
  phone: "",
  projectType: "",
  budget: "",
  details: "",
};

const responseSchema = {
  type: "object",
  properties: {
    reply: {
      type: "string",
      description:
        "Clear, helpful, concise response to the visitor in plain English.",
    },
    readyToSendLead: {
      type: "boolean",
      description:
        "True when the visitor has described a project or enquiry and provided an email or phone/WhatsApp number, or explicitly asks to submit their details to Ayodeji.",
    },
    leadDraft: {
      type: "object",
      properties: {
        name: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        projectType: { type: "string" },
        budget: { type: "string" },
        details: { type: "string" },
      },
      required: [
        "name",
        "email",
        "phone",
        "projectType",
        "budget",
        "details",
      ],
    },
  },
  required: ["reply", "readyToSendLead", "leadDraft"],
};

function sanitizeMessages(raw: unknown): IncomingMessage[] {
  if (!Array.isArray(raw)) return [];
  const clean: IncomingMessage[] = [];
  for (const item of raw.slice(-MAX_MESSAGES)) {
    if (!item || typeof item !== "object") continue;
    const role = (item as { role?: unknown }).role;
    const text = (item as { text?: unknown }).text;
    if (
      (role === "user" || role === "assistant") &&
      typeof text === "string" &&
      text.trim().length > 0
    ) {
      clean.push({
        role,
        text: text.trim().slice(0, MAX_MESSAGE_LENGTH),
      });
    }
  }
  return clean;
}

function buildSteps(messages: IncomingMessage[]): InteractionStep[] {
  const firstUserIndex = messages.findIndex((m) => m.role === "user");
  const trimmed = firstUserIndex >= 0 ? messages.slice(firstUserIndex) : [];

  const steps: InteractionStep[] = [];
  for (const msg of trimmed) {
    const type = msg.role === "user" ? "user_input" : "model_output";
    const last = steps[steps.length - 1];
    if (last && last.type === type) {
      last.content[0].text = `${last.content[0].text}\n\n${msg.text}`;
    } else {
      steps.push({
        type,
        content: [{ type: "text", text: msg.text }],
      });
    }
  }
  return steps;
}

function extractStatusAndMessage(err: unknown): {
  status: number;
  message: string;
} {
  if (err && typeof err === "object") {
    const record = err as {
      status?: unknown;
      statusCode?: unknown;
      code?: unknown;
      message?: unknown;
    };
    const status =
      typeof record.status === "number"
        ? record.status
        : typeof record.statusCode === "number"
          ? record.statusCode
          : 500;
    const message =
      typeof record.message === "string" ? record.message : "Unknown error";
    return { status, message };
  }
  return { status: 500, message: "Unknown error" };
}

async function createInteractionWithRetry(
  ai: GoogleGenAI,
  steps: InteractionStep[],
) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await ai.interactions.create({
        model: MODEL_ID,
        system_instruction: STUDIO_SYSTEM_INSTRUCTION,
        input: steps,
        store: false,
        generation_config: {
          thinking_level: "minimal",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: responseSchema,
        },
      });
    } catch (error) {
      lastError = error;
      const { status } = extractStatusAndMessage(error);
      if (status >= 400 && status < 500 && status !== 429) {
        throw error;
      }
      if (attempt < 2) {
        await new Promise((resolve) =>
          setTimeout(resolve, 450 * (attempt + 1)),
        );
      }
    }
  }
  throw lastError;
}

function parseAssistantOutput(rawText: string | undefined): StudioAssistantResponse {
  const trimmed = (rawText ?? "").trim();
  if (!trimmed) {
    throw new Error("Empty model response");
  }

  try {
    const parsed = JSON.parse(trimmed) as Partial<StudioAssistantResponse>;
    const reply =
      typeof parsed.reply === "string" && parsed.reply.trim()
        ? parsed.reply.trim()
        : trimmed;
    const draft = parsed.leadDraft;
    return {
      reply,
      readyToSendLead: Boolean(parsed.readyToSendLead),
      leadDraft: {
        name: typeof draft?.name === "string" ? draft.name.trim() : "",
        email: typeof draft?.email === "string" ? draft.email.trim() : "",
        phone: typeof draft?.phone === "string" ? draft.phone.trim() : "",
        projectType:
          typeof draft?.projectType === "string" ? draft.projectType.trim() : "",
        budget: typeof draft?.budget === "string" ? draft.budget.trim() : "",
        details: typeof draft?.details === "string" ? draft.details.trim() : "",
      },
    };
  } catch {
    return {
      reply: trimmed,
      readyToSendLead: false,
      leadDraft: { ...emptyDraft },
    };
  }
}

function resolveGeminiApiKey(): string {
  const fromEnv = process.env.GEMINI_API_KEY?.trim();
  if (fromEnv) return fromEnv;

  // Next.js standalone changes cwd to .next/standalone; check local env files as fallback.
  const candidates = [
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), ".env"),
    path.resolve(process.cwd(), "../..", ".env.local"),
    path.resolve(process.cwd(), "../..", ".env"),
  ];

  for (const filePath of candidates) {
    try {
      if (!fs.existsSync(filePath)) continue;
      const raw = fs.readFileSync(filePath, "utf8");
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eqIdx = trimmed.indexOf("=");
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        if (key === "GEMINI_API_KEY") {
          const val = trimmed
            .slice(eqIdx + 1)
            .trim()
            .replace(/^["']|["']$/g, "");
          if (val) return val;
        }
      }
    } catch {
      /* ignore unreadable env files */
    }
  }

  return "";
}

export async function POST(request: NextRequest) {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "The AI assistant needs a GEMINI_API_KEY configured in Settings > Secrets. You can still message Ayodeji directly via WhatsApp or Start a project.",
        code: "API_KEY_MISSING",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload.", code: "BAD_REQUEST" },
      { status: 400 },
    );
  }

  const messages = sanitizeMessages((body as { messages?: unknown })?.messages);
  const steps = buildSteps(messages);

  if (steps.length === 0 || steps[steps.length - 1].type !== "user_input") {
    return NextResponse.json(
      { error: "Please include a message.", code: "EMPTY_MESSAGE" },
      { status: 400 },
    );
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  try {
    const interaction = await createInteractionWithRetry(ai, steps);
    const parsed = parseAssistantOutput(interaction.output_text);
    return NextResponse.json(parsed, { status: 200 });
  } catch (error) {
    const { status, message } = extractStatusAndMessage(error);
    const lower = message.toLowerCase();

    if (
      status === 400 ||
      status === 403 ||
      lower.includes("api_key_invalid") ||
      lower.includes("permission_denied")
    ) {
      return NextResponse.json(
        {
          error:
            "Gemini API access could not be verified. Check GEMINI_API_KEY in Settings > Secrets, or reach Ayodeji directly via Start a project or WhatsApp.",
          code: "AUTH_ERROR",
        },
        { status: status === 400 ? 400 : 403 },
      );
    }

    if (status === 429 || lower.includes("resource_exhausted")) {
      return NextResponse.json(
        {
          error:
            "The assistant has reached its free-tier request limit for now. Try again shortly or send your brief directly via Start a project or WhatsApp.",
          code: "RATE_LIMIT",
        },
        { status: 429 },
      );
    }

    return NextResponse.json(
      {
        error:
          "The assistant is temporarily unavailable. You can reach Ayodeji directly on WhatsApp or via the Start a project form.",
        code: "UPSTREAM_ERROR",
      },
      { status: 502 },
    );
  }
}
