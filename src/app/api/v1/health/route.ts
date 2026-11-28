import { serviceModes } from "@/server/config.ts";
import { handle } from "@/server/http.ts";

export const dynamic = "force-dynamic";
export const GET = () => handle(async () => ({ ok: true, services: serviceModes() }));
