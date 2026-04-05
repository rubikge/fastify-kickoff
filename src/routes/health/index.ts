import { Type, type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";

const health: FastifyPluginAsyncTypebox = async (fastify, _opts): Promise<void> => {
  fastify.get(
    "/",
    {
      schema: {
        response: {
          200: Type.String(),
        },
      },
    },
    async function handler(_request, reply) {
      return reply.send("ok");
    },
  );
};

export default health;
