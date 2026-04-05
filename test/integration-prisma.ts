import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import pg from "pg";

export type TestPrisma = {
  prisma: PrismaClient;
  close: () => Promise<void>;
};

/**
 * Standalone Prisma client for test fixtures (separate pool from the Fastify app).
 * Call {@link TestPrisma.close} in the same `t.after` hook as DB clean-up so it runs
 * before {@link build}'s `fastify.close()` (after hooks run in reverse registration order).
 */
export function createTestPrisma(): TestPrisma {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is required for integration tests");
  }

  const pool = new pg.Pool({ connectionString: url });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

  return {
    prisma,
    close: async () => {
      await prisma.$disconnect();
      await pool.end();
    },
  };
}
