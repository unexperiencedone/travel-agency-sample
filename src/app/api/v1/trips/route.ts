import { handle, readBody } from "@/server/http.ts";
import { services } from "@/server/services.ts";
import { createTripInput } from "@/server/schemas.ts";

export const POST = (req: Request) =>
  handle(async () => services().trips.create(await readBody(req, createTripInput)), 201);
