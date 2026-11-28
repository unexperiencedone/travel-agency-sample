import { handle, readBody } from "@/server/http.ts";
import { services } from "@/server/services.ts";
import { leadInput } from "@/server/schemas.ts";

export const POST = (req: Request) =>
  handle(async () => services().leads.create(await readBody(req, leadInput)), 201);
