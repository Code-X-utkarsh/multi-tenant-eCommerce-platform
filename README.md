# Store Analytics Dashboard

## 1. Overview

Store Analytics Dashboard is a multi-tenant analytics system designed for high-volume eCommerce event traffic (targeting ~10,000 events/minute).

It ingests behavioral and purchase events, incrementally aggregates metrics, and serves low-latency analytics APIs to power a real-time dashboard experience (revenue, conversion rate, top products, and recent activity).

## 2. Features

- Real-time event ingestion simulation for multi-store workloads
- Incremental aggregation system (`aggregated_metrics`) with write-time updates
- Fast analytics APIs (target: sub-500ms under normal indexed workloads)
- Responsive Next.js dashboard UI with loading/error/empty states
- Production-style file logging (`app.log`, `error.log`)
- Project tracking via `docs/tasks.md` and `docs/progress.md`

## 3. Tech Stack

- **NestJS (Backend):** Provides clear module boundaries, dependency injection, and scalable service architecture.
- **MongoDB + Mongoose (Database):** Flexible schema model for event streams and efficient document-based aggregation patterns.
- **Next.js (Frontend):** Fast App Router experience, client/server rendering options, and good production ergonomics.
- **Tailwind CSS (UI):** Rapid, consistent, utility-first styling for responsive interfaces.
- **Optional In-Memory Caching:** Lightweight short-TTL cache on hot read paths (overview analytics).

## 4. Setup Instructions

### Prerequisites

- Node.js 18+
- npm 9+
- MongoDB Atlas (or compatible MongoDB instance)

### 1) Clone the repository

```bash
git clone <your-repo-url>
cd Amboras_Full-Stack_Intern
```

### 2) Backend setup

```bash
cd backend
cp .env.example .env
npm install
```

Set the backend `.env` values:

```dotenv
MONGODB_URI=
PORT=
```

Start backend:

```bash
npm run start:dev
```

### 3) Frontend setup

```bash
cd ../frontend
cp .env.local.example .env.local
npm install
```

Set the frontend `.env.local` value:

```dotenv
NEXT_PUBLIC_API_URL=
```

Example value used in this project:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
```

Start frontend:

```bash
npm run dev
```

### 4) Open dashboard

- `http://localhost:3000/dashboard`

## 5. Architecture Decisions

### Data Aggregation Strategy
**Decision:** Incremental aggregation (write-time updates) using `bulkWrite + $inc + upsert`.
**Why:** Avoid repeated expensive scans over raw event collections as traffic grows.
**Trade-offs:** Fast read performance on dashboard at the cost of complex write logic and consistency considerations.

### Database Choice (MongoDB vs PostgreSQL)
**Decision:** Retained MongoDB / Mongoose architecture instead of migrating to PostgreSQL.
**Why:** To ensure rapid delivery and utilize the existing `bulkWrite` aggregation systems.
**Trade-offs:** Trade relational exactness and robust SQL expressions for flexible schema ingestion. Ensure compound indexes compensate for scale.

### Multi-Tenant Isolation
**Decision:** JWT-based tenant resolution.
**Why:** Previously, APIs accepted `?store_id=...` causing severe BOLA vulnerabilities. We migrated to a strict `JwtAuthGuard`, attaching `req.user.storeId` derived securely from a validated token payload.
**Trade-offs:** Requires stateful token storage on the frontend; ensures 100% strict data boundary per tenant.

### Performance Optimizations
- `aggregated_metrics` schema index: `{ store_id: 1, date: 1 }`
- `event` schema indexes: `{ store_id: 1 }`, `{ timestamp: -1 }`, `{ store_id: 1, timestamp: -1, event_type: 1 }`
- In-memory 10-second cache on `/overview` endpoint.

## 6. API Endpoints

Current analytics endpoints are mounted under `/v1/analytics` and strictly require a Bearer Token:

- `POST /api/v1/auth/signup` and `POST /api/v1/auth/login`
- `GET /api/v1/analytics/overview` (Infers store_id from JWT)
- `GET /api/v1/analytics/top-products` (Infers store_id from JWT)
- `GET /api/v1/analytics/recent-activity` (Infers store_id from JWT)

## 7. Project Tracking
- `docs/tasks.md` and `docs/progress.md`

## 8. Logging System
Logs written to `backend/logs/app.log` and `error.log`.

## 9. Known Limitations
- Caching is in-memory only; not yet migrated to Redis.
- Top products endpoint scans raw events—needs pre-aggregation.

## 10. Future Improvements
- Add true streaming path (e.g., WebSockets)
- Dockerize the stack
- Redis cache layer

## 11. Time Spent

Approximate implementation time: **3-4 hours**.


