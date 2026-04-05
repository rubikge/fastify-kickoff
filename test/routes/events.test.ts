import { randomUUID } from "node:crypto";
import { test } from "node:test";
import * as assert from "node:assert";
import { build } from "../helper.js";
import { createTestPrisma } from "../integration-prisma.js";

test("POST /v1/events returns 200 with nested JSON body", async (t) => {
  const app = await build(t);
  const payload = { source: "test", nested: { items: [1, true, null, { k: "v" }] } };

  const res = await app.inject({
    method: "POST",
    url: "/v1/events",
    headers: { "content-type": "application/json" },
    payload,
  });

  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.payload) as { ok?: unknown };
  assert.deepStrictEqual(body, { ok: true });
});

test("POST /v1/events returns 400 on malformed JSON body", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    method: "POST",
    url: "/v1/events",
    headers: { "content-type": "application/json" },
    payload: "{not-json",
  });

  assert.equal(res.statusCode, 400);
});

test("GET /v1/events/unprocessed returns 200 and an array", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: "/v1/events/unprocessed",
  });

  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.payload) as unknown;
  assert.ok(Array.isArray(body));
});

test("GET /v1/events/unprocessed includes events with all linkage FKs null", async (t) => {
  const app = await build(t);
  const { prisma, close } = createTestPrisma();
  const eventId = `evt-${randomUUID()}`;
  const rawPayload = { source: "test", n: 42 };

  const created = await prisma.event.create({
    data: {
      eventId,
      eventType: "integration.test",
      occurredAt: new Date("2024-01-02T12:00:00.000Z"),
      rawPayload,
    },
  });

  t.after(async () => {
    await prisma.event.delete({ where: { id: created.id } });
    await close();
  });

  const res = await app.inject({
    url: "/v1/events/unprocessed",
  });

  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.payload) as Array<Record<string, unknown>>;
  const found = body.find((e) => e.id === created.id);
  assert.ok(found, "expected created event in unprocessed list");
  assert.deepStrictEqual(found?.rawPayload, rawPayload);
  assert.strictEqual(found?.customerId, null);
  assert.strictEqual(found?.orderId, null);
  assert.strictEqual(found?.appointmentId, null);
});
