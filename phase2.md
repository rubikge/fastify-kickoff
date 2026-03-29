# Detailed Prompt for Cursor Code (Step 2: E2E / Smoke Testing Setup)

**Context:** We are building an event processing backend using **TypeScript, Fastify, and PostgreSQL** following **TDD** and **Feature-Sliced Design (FSD)** principles. In Step 1, we designed the database schema to handle event ingestion, entity resolution (Customers, Orders, Appointments), and idempotency.

Your current task is to execute Step 2: Set up the End-to-End (E2E) testing suite _before_ we write the actual business logic. We will use a modern testing framework (e.g., `Vitest` or `Jest`) and Fastify's native `.inject()` method.

## Goal

Write comprehensive E2E tests that simulate a SaaS system or message broker pushing webhook JSON events to our ingestion API, and then retrieving the parsed, aggregated data via a consumption API. The tests must fail initially (since the routes aren't implemented yet) and will serve as our definition of done.

## Requirements & Test Scenarios

Please implement the following test suites and setup logic:

### 1. Test Environment Setup

- **Database:** Configure a setup/teardown hook to connect to a test PostgreSQL database, run the UP migrations before the test suite, and run DOWN migrations (or truncate tables) after the suite to ensure a clean state.
- **Fastify Instance:** Create a helper function `buildApp()` that initializes the Fastify instance with our required plugins (DB connection, routing) for testing.

### 2. Mock Data (Fixtures)

- Create a `fixtures` directory or file containing the exact JSON payloads provided in the task examples:
  - `orderCreatedPayload` (`eventId`: "COL-ORDER-CREATED-332211")
  - `orderConfirmedPayload` (`eventId`: "order-confirmed-987654", references the same order)
  - `customerOmnichannelPayload` (Contains Zenit, Scayle, and Auth0 IDs, plus address/contact)
  - `appointmentConfirmedPayload`

### 3. E2E Test Scenarios to Implement

**Scenario A: Event Ingestion & Idempotency**

- **Action:** `POST /api/v1/events` with `orderCreatedPayload`.
- **Expect:** HTTP 201 Created.
- **Action (Idempotency):** `POST /api/v1/events` with the _exact same_ `orderCreatedPayload`.
- **Expect:** HTTP 200 OK (or 202 Accepted) - should not fail, but should not create duplicate DB records.

**Scenario B: Entity Resolution & State Accumulation (Orders)**

- **Action:** `POST /api/v1/events` with `orderCreatedPayload`, then `POST` with `orderConfirmedPayload`.
- **Verify DB State (using raw SQL query in test):** * Expect exactly *one\* order in the `orders` table.
  - Expect exactly _two_ records for this order in the `order_status_history` table (one for 'Created', one for 'Confirmed').

**Scenario C: Entity Resolution (Customers)**

- **Action:** `POST /api/v1/events` with `customerOmnichannelPayload`.
- **Verify DB State:**
  - Expect exactly _one_ customer in the `customers` table.
  - Expect multiple rows in `customer_identities` mapping the different external IDs (auth0, Zenit, Scayle) to this single customer.
  - Expect the `customer_addresses` and `customer_contacts` to be populated.

**Scenario D: Data Consumption API (SaaS Integration)**

- **Action:** `GET /api/v1/customers/:id` or `GET /api/v1/orders/:id` (using an ID created in previous steps).
- **Expect:** HTTP 200 OK. The response JSON should return a unified view of the entity (e.g., an Order object containing its current status, total amount, and an array of its status history).

## Task Deliverables for Cursor

1.  A test setup file (e.g., `test/setup.ts` or `test/helper.ts`) to manage the Fastify lifecycle and DB connections.
2.  A fixtures file (e.g., `test/fixtures/events.json.ts`) containing the typed mock payloads.
3.  The main E2E test file (e.g., `test/e2e/events.test.ts`) implementing the scenarios above using `app.inject()`.
4.  Ensure TypeScript types for Fastify and the testing framework are correctly applied.
