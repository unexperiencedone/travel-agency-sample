import { handle, readBody } from "@/server/http.ts";
import { services } from "@/server/services.ts";

export const dynamic = "force-dynamic";
export const GET = () => handle(() => services().catalog.list());
