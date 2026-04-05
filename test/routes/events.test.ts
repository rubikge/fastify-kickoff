import { randomUUID } from "node:crypto";
import { test } from "node:test";
import * as assert from "node:assert";
import { build } from "../helper.js";
import { createTestPrisma } from "../integration-prisma.js";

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
