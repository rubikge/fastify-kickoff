import type { PrismaClient } from "@prisma/client";

const LIST_SELECT = {
  id: true,
  externalCustomerId: true,
  firstName: true,
  lastName: true,
  birthDate: true,
  gender: true,
  createdAt: true,
} as const;

const DETAIL_INCLUDE = {
  addresses: true,
  contacts: true,
  appointments: true,
  orders: {
    include: {
      statusHistory: {
        orderBy: { changedAt: "desc" as const },
      },
    },
  },
} as const;

export async function findAll(prisma: PrismaClient, opts: { take: number; skip: number }) {
  return prisma.customer.findMany({
    orderBy: { createdAt: "desc" },
    take: opts.take,
    skip: opts.skip,
    select: LIST_SELECT,
  });
}

export async function findById(prisma: PrismaClient, customerId: string) {
  return prisma.customer.findUnique({
    where: { id: customerId },
    include: DETAIL_INCLUDE,
  });
}

export async function deleteCustomerCascade(
  prisma: PrismaClient,
  customerId: string,
): Promise<boolean> {
  const existing = await prisma.customer.findUnique({
    where: { id: customerId },
    select: { id: true },
  });

  if (!existing) return false;

  const [orders, appointments] = await Promise.all([
    prisma.order.findMany({
      where: { customerId },
      select: { id: true },
    }),
    prisma.appointment.findMany({
      where: { customerId },
      select: { id: true },
    }),
  ]);

  const orderIds = orders.map((o) => o.id);
  const appointmentIds = appointments.map((a) => a.id);

  await prisma.$transaction(async (tx) => {
    await tx.event.deleteMany({ where: { customerId } });

    if (orderIds.length > 0) {
      await tx.event.updateMany({
        where: { orderId: { in: orderIds } },
        data: { orderId: null },
      });
    }

    if (appointmentIds.length > 0) {
      await tx.event.updateMany({
        where: { appointmentId: { in: appointmentIds } },
        data: { appointmentId: null },
      });
    }

    if (orderIds.length > 0) {
      await tx.orderStatusHistory.deleteMany({
        where: { orderId: { in: orderIds } },
      });
    }

    await tx.order.deleteMany({ where: { customerId } });
    await tx.appointment.deleteMany({ where: { customerId } });
    await tx.customerIdentity.deleteMany({ where: { customerId } });
    await tx.customerContact.deleteMany({ where: { customerId } });
    await tx.customerAddress.deleteMany({ where: { customerId } });
    await tx.customer.delete({ where: { id: customerId } });
  });

  return true;
}
