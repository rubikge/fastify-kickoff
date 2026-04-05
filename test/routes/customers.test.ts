import { randomUUID } from "node:crypto";
import { test } from "node:test";
import * as assert from "node:assert";
import { build } from "../helper.js";
import { createTestPrisma } from "../integration-prisma.js";

test("GET /v1/customers returns 200 and an array", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: "/v1/customers",
  });

  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.payload) as unknown;
  assert.ok(Array.isArray(body));
});

test("GET /v1/customers rejects take above maximum", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: "/v1/customers?take=101",
  });

  assert.equal(res.statusCode, 400);
});

test("GET /v1/customers/:customerId returns 400 for invalid UUID", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: "/v1/customers/not-a-uuid",
  });

  assert.equal(res.statusCode, 400);
});

test("GET /v1/customers/:customerId returns 404 for unknown id", async (t) => {
  const app = await build(t);

  const res = await app.inject({
    url: "/v1/customers/00000000-0000-4000-8000-000000000001",
  });

  assert.equal(res.statusCode, 404);
});

test("GET /v1/customers/:customerId returns 200 with nested relations", async (t) => {
  const app = await build(t);
  const { prisma, close } = createTestPrisma();
  const externalCustomerId = `test-${randomUUID()}`;

  const customer = await prisma.customer.create({
    data: {
      externalCustomerId,
      firstName: "Test",
      lastName: "User",
      birthDate: new Date("1990-06-15T00:00:00.000Z"),
      gender: "unspecified",
    },
  });

  t.after(async () => {
    await prisma.customer.delete({ where: { id: customer.id } });
    await close();
  });

  const res = await app.inject({
    url: `/v1/customers/${customer.id}`,
  });

  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.payload) as Record<string, unknown>;
  assert.equal(body.id, customer.id);
  assert.equal(body.externalCustomerId, externalCustomerId);
  assert.ok(Array.isArray(body.addresses));
  assert.ok(Array.isArray(body.contacts));
  assert.ok(Array.isArray(body.appointments));
  assert.ok(Array.isArray(body.orders));
  assert.equal((body.orders as unknown[]).length, 0);
});
