import { handle } from "@/server/http.ts";
import { services } from "@/server/services.ts";
import { ApiError } from "@/server/errors.ts";
import { paymentEvent } from "@/server/schemas.ts";
import { verifySignature } from "@/server/webhook.ts";

/** Header "x-signature": hex HMAC-SHA256 of the raw body. Fails closed without a secret. */
export const POST = (req: Request) =>
  handle(async () => {
    const raw = await req.text();
    if (!verifySignature(raw, req.headers.get("x-signature"), process.env.PAYMENTS_WEBHOOK_SECRET)) {
      throw new ApiError(401, "bad_signature", "Signature check failed.");
    }
    let json: unknown;
    try { json = JSON.parse(raw); } catch { throw new ApiError(400, "bad_json", "Invalid JSON."); }
    const event = paymentEvent.safeParse(json);
    if (!event.success) throw new ApiError(422, "invalid_input", "Unknown event shape.");
    await services().payments.applyEvent(event.data);
    return { received: true };
  });
