import { Type, type FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import type { Static } from "typebox";
import {
  customerDetailSchema,
  customerIdParamsSchema,
  customerListResponseSchema,
  DEFAULT_LIST_TAKE,
  MAX_LIST_TAKE,
  paginationQuerySchema,
} from "../schemas.js";
import { deleteCustomerCascade, findAll, findById } from "./service.js";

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

      const rows = await findAll(fastify.prisma, { take, skip });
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

      const customer = await findById(fastify.prisma, customerId);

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

  fastify.delete(
    "/:customerId",
    {
      schema: {
        params: customerIdParamsSchema,
        response: {
          204: Type.Null(),
        },
      },
    },
    async function handler(request, reply) {
      const { customerId } = request.params;

      const deleted = await deleteCustomerCascade(fastify.prisma, customerId);

      if (!deleted) {
        return reply.notFound();
      }

      return reply.code(204).send(null);
    },
  );
};

export default customers;
