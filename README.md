# Finance Data Processing & Access Control Dashboard — API

A production-quality backend system for financial record management, role-based access control (RBAC), and dashboard analytics.

## Tech Stack

| Technology | Purpose |
|------------|---------|
| **Node.js** | Runtime |
| **Express.js** | Web framework |
| **PostgreSQL** | Database |
| **Prisma** | ORM |
| **JWT** | Authentication |
| **Zod** | Request validation |
| **Swagger/OpenAPI** | API documentation |
| **Jest + Supertest** | Testing |

## Project Structure

```
src/
├── controllers/         # Request handlers (thin layer)
│   ├── auth.controller.js
│   ├── user.controller.js
│   ├── record.controller.js
│   └── dashboard.controller.js
├── services/            # Business logic
│   ├── auth.service.js
│   ├── user.service.js
│   ├── record.service.js
│   └── dashboard.service.js
├── routes/              # Route definitions + Swagger docs
│   ├── auth.routes.js
│   ├── user.routes.js
│   ├── record.routes.js
│   └── dashboard.routes.js
├── middleware/           # Express middleware
│   ├── authenticate.js  # JWT verification
│   ├── authorize.js     # RBAC enforcement
│   ├── validate.js      # Zod schema validation
│   └── errorHandler.js  # Global error handler
├── validations/         # Zod schemas
│   ├── auth.validation.js
│   ├── user.validation.js
│   └── record.validation.js
├── utils/               # Shared utilities
│   ├── apiResponse.js   # Standardized response format
│   ├── AppError.js      # Custom error class
│   ├── constants.js     # Application constants
│   └── swagger.js       # Swagger configuration
├── prisma/              # Database
│   ├── client.js        # Singleton Prisma client
│   └── seed.js          # Database seeder
├── tests/               # Integration tests
│   ├── helpers.js
│   ├── auth.test.js
│   ├── records.test.js
│   └── dashboard.test.js
├── app.js               # Express app setup
└── server.js            # Server entry point
```

## Setup Instructions

### Prerequisites

- Node.js (≥ 18)
- PostgreSQL (running locally or remote)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Update `DATABASE_URL` with your PostgreSQL connection string:

```
DATABASE_URL="postgresql://postgres:password@localhost:5432/finance_dashboard?schema=public"
```

### 3. Run Database Migrations

```bash
npm run db:migrate
```

### 4. Seed the Database (Optional)

```bash
npm run db:seed
```

This creates sample users:
| Role | Email | Password |
|------|-------|----------|
| ADMIN | admin@finance.com | admin123 |
| ANALYST | analyst@finance.com | analyst123 |
| VIEWER | viewer@finance.com | viewer123 |

### 5. Start the Server

```bash
# Development (hot-reload)
npm run dev

# Production
npm start
```

### 6. Open API Documentation

Navigate to: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)

---

## API Documentation

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login and receive JWT |

### Users (Admin Only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users` | List all users |
| POST | `/users` | Create a new user |
| PATCH | `/users/:id` | Update user (role, status, name) |
| DELETE | `/users/:id` | Delete a user |

### Financial Records

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/records` | Admin | Create a record |
| GET | `/records` | Analyst, Admin | List with pagination/search/filter |
| GET | `/records/:id` | Analyst, Admin | Get single record |
| PATCH | `/records/:id` | Admin | Update a record |
| DELETE | `/records/:id` | Admin | Delete a record |

**Query Parameters for GET /records:**

| Param | Description | Example |
|-------|-------------|---------|
| `page` | Page number | `?page=2` |
| `limit` | Records per page | `?limit=20` |
| `q` | Search in category + note | `?q=rent` |
| `type` | Filter by INCOME/EXPENSE | `?type=EXPENSE` |
| `category` | Filter by category | `?category=Food` |
| `startDate` | Filter from date | `?startDate=2024-01-01T00:00:00.000Z` |
| `endDate` | Filter to date | `?endDate=2024-12-31T23:59:59.000Z` |

### Dashboard (All Authenticated Users)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/dashboard/summary` | Total income, expenses, net balance |
| GET | `/dashboard/category-breakdown` | Grouped totals by category |
| GET | `/dashboard/trends` | Monthly aggregation |
| GET | `/dashboard/recent` | Last 5 records |

---

## Role-Based Access Control (RBAC)

| Feature | VIEWER | ANALYST | ADMIN |
|---------|--------|---------|-------|
| Dashboard | ✅ | ✅ | ✅ |
| Read Records | ❌ | ✅ | ✅ |
| Write Records | ❌ | ❌ | ✅ |
| Manage Users | ❌ | ❌ | ✅ |

---

## Testing

```bash
# Run all tests
npm test

# Run with verbose output
npm run test:verbose
```

Tests require a running PostgreSQL database (uses the same `DATABASE_URL` from `.env`).

---

## Design Decisions

1. **Controller → Service → ORM Pattern**: Controllers are thin (handle HTTP), services contain business logic, Prisma handles persistence. This separation makes the codebase testable and maintainable.

2. **Singleton Prisma Client**: Prevents connection pool exhaustion during development with hot-reloading.

3. **Zod Validation Middleware**: Validates `req.body`, `req.params`, and `req.query` in a single pass with coercion for query parameters (e.g., `page` string → number).

4. **Standardized API Responses**: All endpoints return `{ success, message, data }` or `{ success, message, data, pagination }` for consistency.

5. **Global Error Handler**: Catches Prisma errors (P2002, P2025), JWT errors, Zod validation errors, and custom AppErrors — returns appropriate HTTP status codes.

6. **Raw SQL for Trends**: Monthly aggregation uses `$queryRaw` with PostgreSQL's `TO_CHAR()` for date grouping — Prisma's `groupBy` doesn't support date truncation.

7. **RBAC as Middleware**: `authorize(...roles)` is a factory function that returns middleware, making route-level access control declarative and readable.

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start with nodemon (hot-reload) |
| `npm start` | Start production server |
| `npm test` | Run test suite |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:seed` | Seed database with sample data |
| `npm run db:reset` | Reset database and re-run migrations |
| `npm run db:studio` | Open Prisma Studio GUI |
| `npm run prisma:generate` | Regenerate Prisma client |
