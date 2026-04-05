export const sampleOrderCreatedEvent = {
  eventId: "COL-ORDER-CREATED-332211",
  eventType: "OrderCreated",
  occurredAt: "2026-03-18T14:22:10.000Z",
  sourceSystem: "ColiBri",
  branch: {
    branchNumber: "0005",
    country: "DE",
    region: "BER",
  },
  order: {
    orderId: "CB-332211",
    salesChannel: "IN_STORE",
    orderCategory: "OPTICS",
    currency: "EUR",
    totalGrossAmount: 349.9,
    items: [
      {
        position: 1,
        sku: "FRAME-987",
        productName: "Fielmann Classic Frame",
        quantity: 1,
        unitGrossPrice: 199.9,
      },
    ],
    payment: {
      method: "EC_CARD",
      status: "PAID",
      paidAt: "2026-03-18T14:25:00.000Z",
    },
    createdAt: "2026-03-18T14:22:10.000Z",
  },
  customer: {
    customerRef: "C-98765",
    firstName: "Anna",
    lastName: "Schneider",
    email: "anna.schneider@example.com",
    type: "REGISTERED",
  },
  salesAdvisor: {
    employeeId: "EMP-2044",
    role: "OPTICIAN",
  },
} as const;

export const sampleOrderPickedUpEvent = {
  eventId: "COL-ORDER-PICKUP-778899",
  eventType: "OrderPickedUp",
  occurredAt: "2026-03-16T16:10:00.000Z",
  sourceSystem: "ColiBri",
  branch: {
    branchNumber: "0005",
    country: "DE",
  },
  order: {
    orderId: "CB-778899",
    origin: "IN_STORE",
    createdAt: "2026-03-10T14:00:00.000Z",
    pickedUpAt: "2026-03-16T16:05:00.000Z",
  },
  customer: {
    customerRef: "C-98765",
    firstName: "Anna",
    lastName: "Schneider",
  },
  handledBy: {
    employeeId: "EMP-2044",
  },
} as const;

export const sampleOrderConfirmedEvent = {
  key: "order-confirmed-987654",
  occurredAt: "2026-03-10T13:41:31.074Z",
  type: "OrderConfirmed",
  payload: {
    id: 987654,
    status: "CONFIRMED",
    confirmedAt: "2026-03-10T13:41:31.074Z",
    customer: {
      id: 445566,
      referenceKey: "C-98765",
      firstName: "Anna",
      lastName: "Schneider",
      email: "anna.schneider@example.com",
      type: "REGISTERED",
      groups: ["newsletter-subscriber"],
      status: {
        isActive: true,
        isGuestCustomer: false,
      },
      createdAt: "2026-03-01T09:15:00.000Z",
      updatedAt: "2026-03-10T13:40:00.000Z",
    },
    shopCountry: {
      id: 1,
      shopKey: "fielmann-de",
      countryCode: "DE",
      active: true,
      deleted: false,
    },
    createdAt: "2026-03-10T13:40:59.000Z",
    updatedAt: "2026-03-10T13:41:31.074Z",
  },
} as const;

export type SampleOrderCreatedEvent = typeof sampleOrderCreatedEvent;
export type SampleOrderPickedUpEvent = typeof sampleOrderPickedUpEvent;
export type SampleOrderConfirmedEvent = typeof sampleOrderConfirmedEvent;
