import { type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import type { Static } from "typebox";
import {
  customerDetailSchema,
  customerIdParamsSchema,
  customerListResponseSchema,
  DEFAULT_LIST_TAKE,
  MAX_LIST_TAKE,
  paginationQuerySchema,
} from "../schemas.js";

type CustomerListResponse = Static<typeof customerListResponseSchema>;
type CustomerDetailResponse = Static<typeof customerDetailSchema>;

const customers: FastifyPluginAsyncTypebox = async (fastify): Promise<void> => {
  fastify.get(
    "/",
    {
      schema: {
        querystring: paginationQuerySchema,
        response: {
          200: customerListResponseSchema,
        },
      },
    },
    async function handler(request) {
      const take = Math.min(request.query.take ?? DEFAULT_LIST_TAKE, MAX_LIST_TAKE);
      const skip = request.query.skip ?? 0;

      const rows = await fastify.prisma.customer.findMany({
        orderBy: { createdAt: "desc" },
        take,
        skip,
        select: {
          id: true,
          externalCustomerId: true,
          firstName: true,
          lastName: true,
          birthDate: true,
          gender: true,
          createdAt: true,
        },
      });
      return JSON.parse(JSON.stringify(rows)) as CustomerListResponse;
    },
  );

  fastify.get(
    "/:customerId",
    {
      schema: {
        params: customerIdParamsSchema,
        response: {
          200: customerDetailSchema,
        },
      },
    },
    async function handler(request, reply) {
      const { customerId } = request.params;

      const customer = await fastify.prisma.customer.findUnique({
        where: { id: customerId },
        include: {
          addresses: true,
          contacts: true,
          appointments: true,
          orders: {
            include: {
              statusHistory: {
                orderBy: { changedAt: "desc" },
              },
            },
          },
        },
      });

      if (!customer) {
        return reply.notFound();
      }

      const body = {
        ...customer,
        orders: customer.orders.map((order) => ({
          ...order,
          totalGrossAmount: order.totalGrossAmount.toString(),
        })),
      };
      return JSON.parse(JSON.stringify(body)) as CustomerDetailResponse;
    },
  );
};

export default customers;
