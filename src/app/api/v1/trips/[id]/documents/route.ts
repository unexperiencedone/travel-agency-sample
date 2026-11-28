import { handle, readBody } from "@/server/http.ts";
import { services } from "@/server/services.ts";
import { documentInput } from "@/server/schemas.ts";

export const POST = (req: Request, ctx: RouteContext<"/api/v1/trips/[id]/documents">) =>
  handle(async () => {
    const { id } = await ctx.params;
    const input = await readBody(req, documentInput);
    return services().trips.recordDocument(id, input);
  }, 201);
