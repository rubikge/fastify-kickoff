import type { FastifyPluginAsync } from "fastify";

const health: FastifyPluginAsync = async (fastify, _opts): Promise<void> => {
  fastify.get("/", async function (_request, reply) {
    return reply.send("ok");
  });
};

export default health;
