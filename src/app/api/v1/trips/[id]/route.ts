import { handle, readBody } from "@/server/http.ts";
import { services } from "@/server/services.ts";
import { notFound } from "@/server/errors.ts";
import { updateTripInput } from "@/server/schemas.ts";

type Ctx = RouteContext<"/api/v1/trips/[id]">;

export const GET = (_req: Request, ctx: Ctx) =>
  handle(async () => {
    const trip = await services().trips.get((await ctx.params).id);
    if (!trip) throw notFound("Trip");
    return trip;
  });

export const PATCH = (req: Request, ctx: Ctx) =>
  handle(async () => services().trips.update((await ctx.params).id, await readBody(req, updateTripInput)));
