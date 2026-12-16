import { handleStudioChat } from "../../lib/studioChat";

type PagesContext = {
  request: Request;
  env: {
    GEMINI_API_KEY?: string;
  };
};

export async function onRequestPost(context: PagesContext): Promise<Response> {
  let body: unknown;
  try {
    body = await context.request.json();
  } catch {
    return Response.json(
      { error: "Invalid request payload.", code: "BAD_REQUEST" },
      { status: 400 },
    );
  }

  const { status, payload } = await handleStudioChat(
    body,
    context.env.GEMINI_API_KEY,
  );
  return Response.json(payload, { status });
}
