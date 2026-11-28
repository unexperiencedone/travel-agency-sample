import { handle, readBody } from "@/server/http.ts";
import { services } from "@/server/services.ts";
import { addTravellerInput } from "@/server/schemas.ts";

export const POST = (req: Request, ctx: RouteContext<"/api/v1/trips/[id]/travellers">) =>
  handle(async () => {
    const { id } = await ctx.params;
    const input = await readBody(req, addTravellerInput);
    return services().trips.addTraveller(id, input.name);
  }, 201);
