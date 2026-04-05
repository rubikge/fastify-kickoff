import { Type, type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";

const root: FastifyPluginAsyncTypebox = async (fastify, _opts): Promise<void> => {
  fastify.get(
    "/",
    {
      schema: {
        response: {
          200: Type.Object({
            root: Type.Boolean(),
          }),
        },
      },
    },
    async function handler(_request, _reply) {
      return { root: true };
    },
  );
};

export default root;
