import { handle, readBody } from "@/server/http.ts";
import { services } from "@/server/services.ts";
import { paymentInput } from "@/server/schemas.ts";

export const POST = (req: Request, ctx: RouteContext<"/api/v1/trips/[id]/payments">) =>
  handle(async () => {
    const { id } = await ctx.params;
    const input = await readBody(req, paymentInput);
    return services().payments.checkout(id, input.travellerId);
  }, 201);
