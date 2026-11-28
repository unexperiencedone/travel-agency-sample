import { z } from "zod";
import { ApiError } from "./errors.ts";

const MAX_BODY = 16_384;

export async function readBody<T extends z.ZodType>(req: Request, schema: T): Promise<z.output<T>> {
  if (!req.headers.get("content-type")?.includes("application/json")) {
    throw new ApiError(415, "unsupported_media_type", "Send JSON.");
  }
  const text = await req.text();
  if (text.length > MAX_BODY) throw new ApiError(413, "too_large", "Request is too large.");
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new ApiError(400, "bad_json", "Request body is not valid JSON.");
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new ApiError(422, "invalid_input", parsed.error.issues[0]?.message ?? "Check your details.");
  }
  return parsed.data;
}

export async function handle(fn: () => Promise<unknown>, status = 200): Promise<Response> {
  const headers = { "Cache-Control": "no-store" };
  try {
    return Response.json(await fn(), { status, headers });
  } catch (e) {
    if (e instanceof ApiError) {
      return Response.json({ error: { code: e.code, message: e.message } }, { status: e.status, headers });
    }
    console.error(e);
    return Response.json({ error: { code: "internal", message: "Something went wrong." } }, { status: 500, headers });
  }
}
