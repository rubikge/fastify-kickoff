# Detailed Prompt for Cursor Code (Step 1: Database Schema)

**Context:** We are building an event processing backend using **TypeScript, Fastify, and PostgreSQL** following **TDD** and **Feature-Sliced Design (FSD)** principles.

Your current task is to design and implement the PostgreSQL database schema and write the corresponding repository layer (using standard `postgres.js` or `pg-promise`) to ensure **idempotent data insertion and entity resolution**.

## Goal

The system receives various JSON event payloads (OrderCreated, OrderPickedUp, OrderConfirmed, AppointmentConfirmed, omnichannel_account). Based on the provided examples and requirements, design a schema that captures every event, preserves raw JSONB, and extracts normalized, high-quality historical data for users, orders, and appointments. The key challenge is **Entity Resolution**: ensuring we know which customer or order is being modified by an incoming event, even if identifiers differ between systems.

## Requirements & Business Logic

Ensure your implementation supports the following:

### 1. `EVENT` Table (Universal Log & Idempotency)

- **Goal:** A complete audit trail. The same webhook must not be processed twice.
- **Fields:** `id` (UUID, PK), `event_id` (String, UK - from payload `eventId`), `event_type` (String), `occurred_at` (Timestamp), `raw_payload` (JSONB).
- **FKs:** Nullable FKs to `customers.id`, `orders.id`, and `appointments.id`. This traces every entity back to its raw sources.

### 2. `CUSTOMER` Entity (Entity Resolution Master Data)

- **Strategy:** Use a multi-identity approach to aggregate user data.
- **`customers` table:** Stores _master_ personal data (aggregated canonical data: name, birthdate, gender) and a primary `external_customer_id` (String, UK) to serve as the main reference.
- **`customer_identities` table:** Stores mappings between our internal `customer_id` and all secondary known external system IDs.
  - _Fields:_ `id`, `customer_id` (FK), `provider` (string, e.g., 'colibri', 'zenit', 'auth0'), `external_id` (string).
  - _Constraint:_ Unique composite index on `(provider, external_id)`.
- **Insertion Logic:** When an event arrives, first search by `external_customer_id` or within `customer_identities`. If a match is found, link the new event to that `customer_id`. If no match, create a new customer and insert the new mapping.
- **Data Accumulation (append-only history):** We need every phone and email. When processing events:
  - Append new unique contacts to `customer_contacts` (`contact_type`, `contact_value`). Do _not_ overwrite.
  - Append new addresses to `customer_addresses` (address fields, `is_billing`, `is_shipping`). Do _not_ overwrite.

### 3. `ORDER` Entity (State Tracking)

- **Goal:** Store order details and track its exact status history over time.
- **`orders` table:** Core details (`external_order_id`, `branch_id`, `total_amount`, etc.).
  - _Constraint:_ `external_order_id` must be `UNIQUE`.
- **`order_status_history` table:**
  - _Fields:_ `id`, `order_id` (FK), `status`, `changed_at`.
- **Insertion Logic:** Standard `UPSERT` on the `orders` table (create or update master details). **Crucial:** For _every_ order-related event (`Created`, `Confirmed`, `PickedUp`), insert a _new_ row into `order_status_history`. Never overwrite history.

### 4. `APPOINTMENT` Entity

- **Goal:** A basic master record.
- **`appointments` table:** Details (`external_appointment_id`, `type`, `scheduled_for`).
  - _Constraint:_ `external_appointment_id` must be `UNIQUE`.

## Task Deliverables for Cursor

1. Analyze the logic and examples to generate pure **SQL migration files** (`001_initial_schema.up.sql` and `001_initial_schema.down.sql`).
2. Include appropriate GIN and B-Tree indexes for fast querying.
3. Use `UUID` for all PKs.
4. Provide a sample TypeScript repository snippet demonstrating the `UPSERT` (e.g., `INSERT ... ON CONFLICT DO UPDATE`) logic for orders and the identification logic for customers.

---

### Database Schema (Mermaid ER Diagram)

Below is the ER diagram corresponding to the updated requirements. It visualizes how we aggregate identifiers (`CUSTOMER_IDENTITY`) and accumulate historical data (`CONTACT`, `ADDRESS`, `ORDER_STATUS_HISTORY`).

```mermaid
erDiagram
    CUSTOMER {
        uuid id PK
        string external_customer_id UK "primary external reference"
        string first_name
        string last_name
        date birth_date
        string gender
        timestamp created_at
    }

    CUSTOMER_IDENTITY {
        uuid id PK
        uuid customer_id FK
        string provider "e.g., zenit, scayle, colibri, auth0"
        string external_id "the ID from the source system"
        timestamp mapped_at
    }

    CUSTOMER_CONTACT {
        uuid id PK
        uuid customer_id FK
        string contact_type "phone, email"
        string contact_value
        timestamp recorded_at
    }

    CUSTOMER_ADDRESS {
        uuid id PK
        uuid customer_id FK
        string street
        string house_number
        string zip_code
        string city
        string country_code
        boolean is_billing
        boolean is_shipping
        timestamp recorded_at
    }

    ORDER {
        uuid id PK
        string external_order_id UK "the unique order ID from payload"
        uuid customer_id FK
        string branch_number
        decimal total_gross_amount
        string currency
        timestamp created_at
    }

    ORDER_STATUS_HISTORY {
        uuid id PK
        uuid order_id FK
        string status "created, confirmed, picked_up"
        timestamp changed_at
    }

    APPOINTMENT {
        uuid id PK
        string external_appointment_id UK
        uuid customer_id FK
        string appointment_type
        timestamp scheduled_for
        timestamp created_at
    }

    EVENT {
        uuid id PK
        string event_id UK "eventId from payload"
        string event_type
        timestamp occurred_at
        jsonb raw_payload
        uuid customer_id FK "nullable"
        uuid order_id FK "nullable"
        uuid appointment_id FK "nullable"
    }

    CUSTOMER ||--o{ CUSTOMER_IDENTITY : "matches various IDs"
    CUSTOMER ||--o{ CUSTOMER_CONTACT : "accumulates"
    CUSTOMER ||--o{ CUSTOMER_ADDRESS : "accumulates"
    CUSTOMER ||--o{ ORDER : "places"
    CUSTOMER ||--o{ APPOINTMENT : "books"

    ORDER ||--o{ ORDER_STATUS_HISTORY : "tracks timeline of states"

    EVENT }o--o| CUSTOMER : "traces raw data for"
    EVENT }o--o| ORDER : "traces raw data for"
    EVENT }o--o| APPOINTMENT : "traces raw data for"
```
