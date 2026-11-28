import { handle, readBody } from "@/server/http.ts";
import { services } from "@/server/services.ts";
import { voteInput } from "@/server/schemas.ts";

export const POST = (req: Request, ctx: RouteContext<"/api/v1/trips/[id]/votes">) =>
  handle(async () => {
    const { id } = await ctx.params;
    const input = await readBody(req, voteInput);
    return services().trips.vote(id, input.travellerId, input.stay);
  }, 200);
