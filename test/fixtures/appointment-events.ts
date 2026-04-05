export const sampleAppointmentConfirmedEvent = {
  eventId: "APT-20260315-001",
  eventType: "AppointmentConfirmed",
  occurredAt: "2026-03-10T15:20:00.000Z",
  branchNumber: "0005",
  country: "DE",
  customer: {
    customerRef: "C-98765",
    firstName: "Anna",
    lastName: "Schneider",
    email: "anna.schneider@example.com",
  },
  appointment: {
    appointmentId: "A-555-20260315",
    type: "EyeTest",
    scheduledFor: "2026-03-15T10:00:00.000Z",
    advisorId: "EMP-10021",
  },
  channel: "online",
} as const;

export type SampleAppointmentConfirmedEvent = typeof sampleAppointmentConfirmedEvent;
