import { handle, readBody } from "@/server/http.ts";
import { services } from "@/server/services.ts";
import { quoteTrip } from "@/lib/pricing.ts";
import { notFound } from "@/server/errors.ts";
import { quoteInput } from "@/server/schemas.ts";

export const POST = (req: Request) =>
  handle(async () => {
    const input = await readBody(req, quoteInput);
    const dest = await services().catalog.get(input.destinationSlug);
    if (!dest) throw notFound("Destination");
    const travellers = Array.from({ length: input.travellers }, (_, i) => ({
      id: String(i), name: "", vote: null, documents: {},
    }));
    return quoteTrip(dest, { options: input.options, travellers });
  });
