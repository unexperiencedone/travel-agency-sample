import { handle, readBody } from "@/server/http.ts";
import { services } from "@/server/services.ts";
import { notFound } from "@/server/errors.ts";

export const GET = (_req: Request, ctx: RouteContext<"/api/v1/destinations/[slug]">) =>
  handle(async () => {
    const found = await services().catalog.get((await ctx.params).slug);
    if (!found) throw notFound("Destination");
    return found;
  });
