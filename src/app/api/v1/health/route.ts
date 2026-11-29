import { serviceModes } from "@/server/config.ts";
import { handle } from "@/server/http.ts";
import { tripStore } from "@/server/tripStore.ts";

export const dynamic = "force-dynamic";
// tripStore says where demo trips are kept: "redis" (shared by every server instance) or "memory".
export const GET = () => handle(async () => ({ ok: true, services: serviceModes(), tripStore: tripStore().kind }));
