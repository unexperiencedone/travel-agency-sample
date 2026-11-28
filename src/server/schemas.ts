import { z } from "zod";

const stay = z.enum(["comfort", "premium", "signature"]);
const activity = z.enum(["guided", "food", "adventure", "transfers"]);
const name = z.string().trim().min(1, "Enter a name").max(60);
const slug = z.string().regex(/^[a-z0-9-]{1,60}$/);
const id = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);

export const options = z.object({
  nights: z.number().int().min(2).max(21),
  stay,
  includeTransport: z.boolean(),
  activities: z.array(activity).max(4).transform((a) => [...new Set(a)]),
});

export const quoteInput = z.object({
  destinationSlug: slug,
  travellers: z.number().int().min(1).max(12),
  options,
});

export const createTripInput = z.object({
  destinationSlug: slug,
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Pick a travel month"),
  travellerType: z.enum(["couple", "family", "friends", "solo", "seniors"]),
  travellers: z.array(name).min(1).max(12),
  options,
});

export const updateTripInput = options.partial().refine((o) => Object.keys(o).length > 0, "Nothing to change");
export const addTravellerInput = z.object({ name });
export const voteInput = z.object({ travellerId: id, stay });
export const paymentInput = z.object({ travellerId: id });
export const documentInput = z.object({
  travellerId: id,
  documentId: id,
  fileName: z.string().trim().min(1).max(200),
});
export const leadInput = z.object({
  topic: z.enum(["plan", "visa", "insurance", "forex", "flights", "group", "consultation", "contact"]),
  name,
  phone: z.string().trim().regex(/^\+?[0-9 ]{8,16}$/, "Enter a valid phone number"),
  message: z.string().trim().max(1000).default(""),
  consent: z.literal(true, { error: "Please agree so we can contact you" }),
});
export const paymentEvent = z.object({
  tripId: id,
  paymentId: id,
  status: z.enum(["paid", "failed"]),
});

export type CreateTripInput = z.infer<typeof createTripInput>;
export type UpdateTripInput = z.infer<typeof updateTripInput>;
export type DocumentInput = z.infer<typeof documentInput>;
export type PaymentEvent = z.infer<typeof paymentEvent>;
