import { Type } from "@fastify/type-provider-typebox";
import type { Static } from "typebox";

const jsonValueDefs = {
  JsonValue: Type.Union([
    Type.String(),
    Type.Number(),
    Type.Boolean(),
    Type.Null(),
    Type.Array(Type.Ref("JsonValue")),
    Type.Record(Type.String(), Type.Ref("JsonValue")),
  ]),
};

/** JSON-serializable value (recursive). */
export const jsonValueSchema = Type.Cyclic(jsonValueDefs, "JsonValue");

export type JsonValue = Static<typeof jsonValueSchema>;

/** POST /v1/events success body. */
export const postEventOkResponseSchema = Type.Object({
  ok: Type.Literal(true),
});

/** Pagination for list endpoints (take default 50, max 100). */
export const paginationQuerySchema = Type.Object({
  take: Type.Optional(Type.Integer({ minimum: 1, maximum: 100 })),
  skip: Type.Optional(Type.Integer({ minimum: 0 })),
});

export const DEFAULT_LIST_TAKE = 50;
export const MAX_LIST_TAKE = 100;

export const customerIdParamsSchema = Type.Object({
  customerId: Type.String({ format: "uuid" }),
});

const isoDateTime = Type.String({ format: "date-time" });

export const customerListItemSchema = Type.Object({
  id: Type.String({ format: "uuid" }),
  externalCustomerId: Type.String(),
  firstName: Type.String(),
  lastName: Type.String(),
  birthDate: isoDateTime,
  gender: Type.String(),
  createdAt: isoDateTime,
});

export const customerListResponseSchema = Type.Array(customerListItemSchema);

const customerAddressSchema = Type.Object({
  id: Type.String({ format: "uuid" }),
  customerId: Type.String({ format: "uuid" }),
  street: Type.String(),
  houseNumber: Type.String(),
  zipCode: Type.String(),
  city: Type.String(),
  countryCode: Type.String(),
  isBilling: Type.Boolean(),
  isShipping: Type.Boolean(),
  recordedAt: isoDateTime,
});

const customerContactSchema = Type.Object({
  id: Type.String({ format: "uuid" }),
  customerId: Type.String({ format: "uuid" }),
  contactType: Type.String(),
  contactValue: Type.String(),
  recordedAt: isoDateTime,
});

const orderStatusHistorySchema = Type.Object({
  id: Type.String({ format: "uuid" }),
  orderId: Type.String({ format: "uuid" }),
  status: Type.String(),
  changedAt: isoDateTime,
});

const orderWithHistorySchema = Type.Object({
  id: Type.String({ format: "uuid" }),
  externalOrderId: Type.String(),
  customerId: Type.String({ format: "uuid" }),
  branchNumber: Type.String(),
  totalGrossAmount: Type.String(),
  currency: Type.String(),
  createdAt: isoDateTime,
  statusHistory: Type.Array(orderStatusHistorySchema),
});

const appointmentSchema = Type.Object({
  id: Type.String({ format: "uuid" }),
  externalAppointmentId: Type.String(),
  customerId: Type.String({ format: "uuid" }),
  appointmentType: Type.String(),
  scheduledFor: isoDateTime,
  createdAt: isoDateTime,
});

export const customerDetailSchema = Type.Object({
  id: Type.String({ format: "uuid" }),
  externalCustomerId: Type.String(),
  firstName: Type.String(),
  lastName: Type.String(),
  birthDate: isoDateTime,
  gender: Type.String(),
  createdAt: isoDateTime,
  addresses: Type.Array(customerAddressSchema),
  contacts: Type.Array(customerContactSchema),
  appointments: Type.Array(appointmentSchema),
  orders: Type.Array(orderWithHistorySchema),
});

export const unprocessedEventSchema = Type.Object({
  id: Type.String({ format: "uuid" }),
  eventId: Type.String(),
  eventType: Type.String(),
  occurredAt: isoDateTime,
  rawPayload: Type.Unknown(),
  customerId: Type.Union([Type.String({ format: "uuid" }), Type.Null()]),
  orderId: Type.Union([Type.String({ format: "uuid" }), Type.Null()]),
  appointmentId: Type.Union([Type.String({ format: "uuid" }), Type.Null()]),
});

export const unprocessedEventsResponseSchema = Type.Array(unprocessedEventSchema);
