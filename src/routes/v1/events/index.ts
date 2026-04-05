import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import type { Static } from "typebox";
import {
  jsonValueSchema,
  postEventOkResponseSchema,
  unprocessedEventsResponseSchema,
} from "../schemas.js";

type UnprocessedEventsResponse = Static<typeof unprocessedEventsResponseSchema>;

const events: FastifyPluginAsyncTypebox = async (fastify): Promise<void> => {
  fastify.post(
    "/",
    {
      schema: {
        body: jsonValueSchema,
        response: {
          200: postEventOkResponseSchema,
        },
      },
    },
    async function handler(request) {
      request.log.info({ body: request.body }, "received event payload");
      return { ok: true } as const;
    },
  );

  fastify.get(
    "/unprocessed",
    {
      schema: {
        response: {
          200: unprocessedEventsResponseSchema,
        },
      },
    },
    async function handler() {
      const rows = await fastify.prisma.event.findMany({
        where: {
          customerId: null,
          orderId: null,
          appointmentId: null,
        },
        orderBy: { occurredAt: "asc" },
      });
      return JSON.parse(JSON.stringify(rows)) as UnprocessedEventsResponse;
    },
  );
};

export default events;
