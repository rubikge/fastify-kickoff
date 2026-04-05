import { PrismaPg } from "@prisma/adapter-pg";
import fp from "fastify-plugin";
import pg from "pg";
import { PrismaClient } from "@prisma/client";

declare module "fastify" {
  interface FastifyInstance {
    prisma: PrismaClient;
  }
}

export default fp(
  async (fastify, _opts) => {
    const pool = new pg.Pool({ connectionString: fastify.config.DATABASE_URL });
    const adapter = new PrismaPg(pool);
    const prisma = new PrismaClient({ adapter });

    await prisma.$connect();
    fastify.decorate("prisma", prisma);

    fastify.addHook("onClose", async (server) => {
      await server.prisma.$disconnect();
      await pool.end();
    });
  },
  { name: "prisma", dependencies: ["application-env"] },
);
