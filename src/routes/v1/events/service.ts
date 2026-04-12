import type { PrismaClient } from "@prisma/client";

export async function findUnprocessed(prisma: PrismaClient) {
  return prisma.event.findMany({
    where: {
      customerId: null,
      orderId: null,
      appointmentId: null,
    },
    orderBy: { occurredAt: "asc" },
  });
}
