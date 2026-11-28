import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { destinations } from "../src/data/destinations.ts";
import { balances, quoteTrip, splitEvenly } from "../src/lib/pricing.ts";
import { serviceModes } from "../src/server/config.ts";
import { mock } from "../src/server/mock.ts";
import { createTripInput, leadInput, type CreateTripInput } from "../src/server/schemas.ts";
import { verifySignature } from "../src/server/webhook.ts";

const options: CreateTripInput["options"] = { nights: 5, stay: "comfort", includeTransport: true, activities: ["food"] };
const input: CreateTripInput = { destinationSlug: "bali", month: "2027-03", travellerType: "friends", travellers: ["A", "B", "C"], options };

test("shares are whole rupees and add up exactly", () => {
  for (const [total, n] of [[100, 3], [1, 4], [99999, 7]] as const) {
    const s = splitEvenly(total, n);
    assert.equal(s.reduce((a, b) => a + b, 0), total);
    assert.ok(Math.max(...s) - Math.min(...s) <= 1);
  }
});

test("quote lines add up; TCS only applies overseas", () => {
  for (const d of destinations) {
    const q = quoteTrip(d, { options, travellers: [{ id: "1", name: "A", vote: null, documents: {} }] });
    assert.equal(q.lines.reduce((n, l) => n + l.amount, 0), q.total);
    assert.equal(q.lines.some((l) => l.key === "tcs"), d.region === "world");
  }
});

test("catalogue slugs are unique", () => {
  assert.equal(new Set(destinations.map((d) => d.slug)).size, destinations.length);
});

test("a paid traveller owes the difference after the price rises, and gets credit after it falls", async () => {
  const trip = await mock.trips.create(input);
  const first = trip.travellers[0]!.id;
  const result = await mock.payments.checkout(trip.id, first);
  assert.equal(result.status, "paid");
  await assert.rejects(mock.payments.checkout(trip.id, first), { status: 409 });
  const up = await mock.trips.update(trip.id, { stay: "signature" });
  assert.ok(up.balances[0]!.due > 0);
  assert.equal(up.balances[0]!.due, up.balances[0]!.share - up.balances[0]!.paid);
  const down = await mock.trips.update(trip.id, { stay: "comfort", includeTransport: false });
  assert.equal(down.balances[0]!.due, 0);
  assert.ok(down.balances[0]!.credit > 0);
});

test("unknown trips, travellers and destinations are rejected", async () => {
  assert.equal(await mock.trips.get("nope"), null);
  const trip = await mock.trips.create(input);
  await assert.rejects(mock.trips.vote(trip.id, "ghost", "premium"), { status: 404 });
  await assert.rejects(mock.trips.create({ ...input, destinationSlug: "atlantis" }), { status: 404 });
  await assert.rejects(mock.trips.recordDocument(trip.id, { travellerId: trip.travellers[0]!.id, documentId: "x", fileName: "a.pdf" }), { status: 404 });
});

test("callers cannot mutate stored trips through a returned view", async () => {
  const trip = await mock.trips.create(input);
  trip.travellers.length = 0;
  assert.equal((await mock.trips.get(trip.id))!.travellers.length, 3);
});

test("the sample trip always exists with one paid share", async () => {
  const demo = (await mock.trips.get("demo"))!;
  assert.equal(demo.balances[0]!.due, 0);
  assert.equal(balances(demo, demo.quote.total).length, 4);
});

test("input validation", () => {
  assert.equal(createTripInput.safeParse(input).success, true);
  assert.equal(createTripInput.safeParse({ ...input, travellers: [] }).success, false);
  assert.equal(createTripInput.safeParse({ ...input, month: "2027-13" }).success, false);
  assert.equal(leadInput.safeParse({ topic: "visa", name: "A", phone: "9876543210", consent: false }).success, false);
});

test("service switches", () => {
  assert.equal(serviceModes({}).payments, "mock");
  const m = serviceModes({ BACKEND_MODE: "live", PAYMENTS_MODE: "mock" });
  assert.deepEqual([m.trips, m.payments], ["live", "mock"]);
  assert.throws(() => serviceModes({ BACKEND_MODE: "prod" }));
});

test("webhook signatures fail closed", () => {
  const secret = "0123456789abcdef";
  const good = createHmac("sha256", secret).update("{}").digest("hex");
  assert.equal(verifySignature("{}", good, secret), true);
  assert.equal(verifySignature("{} ", good, secret), false);
  assert.equal(verifySignature("{}", good, undefined), false);
  assert.equal(verifySignature("{}", null, secret), false);
  assert.equal(verifySignature("{}", "zz", secret), false);
});
