### 1. Database Design & Schema Definition (PostgreSQL)

Design the initial database structure to handle diverse incoming events. Given the 60-minute time constraint and the need to extract generic data, implement a hybrid schema: create a main `events` table with normalized columns for common attributes (e.g., `id`, `event_type`, `timestamp`) and a `JSONB` column to flexibly store the varying payload structures (Customer, Order, Appointment). Define the migration scripts.

### 2. E2E / Smoke Testing Setup (TDD Approach)

Before writing any application code, write the automated E2E/smoke tests using a testing framework (like Jest or Tap) and a Fastify test instance. Create test cases that `POST` the exact JSON payloads provided in the examples to an ingestion endpoint, and then `GET` them via a consumption endpoint. The goal is set: once these tests pass (turn green), the core requirements of the task are met.

### 3. Project Initialization & FSD Architecture Scaffold

Initialize the Node.js project with TypeScript and Fastify. Set up the directory structure following an adapted Feature-Sliced Design (FSD) methodology for the backend:

- **App**: Fastify server initialization, global plugins, and route registration.
- **Features**: The core business logic for processing different event categories (e.g., `process-order-event`, `process-customer-event`).
- **Entities**: Domain models, interfaces, and database repositories (e.g., `Event`, `Customer`).
- **Shared**: Global utilities, database connection instances, and type definitions.

### 4. Event Ingestion API & Parsing Logic

Implement the Fastify `POST` routes to receive the webhooks. Map the incoming requests to the appropriate FSD `Features` based on the event type. Write the extraction logic to parse the disparate JSON payloads, validate them, and persist them to PostgreSQL using the structures defined in step 1.

### 5. Data Consumption API (SaaS Integration)

Build a generic `GET` API endpoint (or a set of endpoints) to serve as the interface for the hypothetical SaaS system. This endpoint should retrieve the processed events from the database, allowing basic filtering (e.g., by `event_type` or date range) and returning the data in a clean, unified JSON format.

### 6. Containerization & Execution (Docker)

Write a `Dockerfile` for the Fastify application and a `docker-compose.yml` file to orchestrate both the application container and the PostgreSQL database container. Ensure that the database migrations and the E2E test suite can be easily executed within the Docker environment, resulting in a fully isolated, runnable MVP.
