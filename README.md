# TrackMe — Package Tracking System (Backend Prototype)

- **Student:** Bautista, Nathaniel S.
- **Section:** BSIT-4A
- **Course:** ITEC 116 — Systems Integration and Architecture 2
- **Instructor:** John Vincent A. Dallego, MIT

## Project Overview
TrackMe is a RESTful backend prototype for a logistics package tracking system. It enables customers to register and track packages, drivers to manage assigned deliveries, staff to coordinate shipments and notifications, and administrators to oversee users and operational records.

## Technology Stack
- **Backend Framework:** NestJS (TypeScript)
- **ORM:** TypeORM
- **Database:** MySQL
- **Authentication & Security:** JWT (`@nestjs/jwt`, `passport-jwt`), `bcrypt` password hashing, RBAC + Ownership Guards, `class-validator`, `@nestjs/throttler` rate limiting
- **API Testing:** Postman (Collection included in `postman/TrackMe_API.postman_collection.json`)

## Setup & Installation

### 1. Prerequisites
- Node.js (v18+ recommended)
- MySQL Server (e.g., XAMPP, MySQL Workbench, or Docker)

### 2. Database Setup
1. Open phpMyAdmin or MySQL CLI.
2. Import `database/trackme_schema_and_seed.sql` to create the `trackme_db` database, all 6 tables (`Customer`, `Driver`, `Package`, `Delivery`, `Notification`, `UserAccount`), constraints, and sample seed accounts.

### 3. Configure Environment Variables
```bash
cp .env.example .env
```
Edit `.env` and update `DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET` to match your local setup.

### 4. Install Dependencies & Run
```bash
npm install
npm run start:dev
```
The server starts on `http://localhost:3000` with base path `/api/v1`.

## Default Seed Accounts (Password: `TrackMe@2026`)
| Role | Email | Linked Profile |
| :--- | :--- | :--- |
| **Admin** | `admin@trackme.ph` | System Administrator |
| **Staff** | `staff@trackme.ph` | Logistics Coordinator |
| **Driver** | `driver1@trackme.ph` | Driver ID `1` (Juan Dela Cruz) |
| **Customer** | `customer1@trackme.ph` | Customer ID `1` (Maria Santos) |

## API Endpoints Summary (`/api/v1`)
- **Auth (3 endpoints):** `POST /auth/login`, `GET /auth/profile`, `POST /auth/refresh`
- **Customers (3 endpoints):** `GET /customers`, `POST /customers`, `PATCH /customers/:id`
- **Drivers (3 endpoints):** `GET /drivers`, `POST /drivers`, `PATCH /drivers/:id`
- **Packages (6 endpoints):** `GET /packages`, `GET /packages/:id`, `POST /packages`, `PUT /packages/:id`, `PATCH /packages/:id`, `DELETE /packages/:id`
- **Deliveries (5 endpoints):** `GET /deliveries`, `GET /deliveries/:id`, `POST /deliveries`, `PATCH /deliveries/:id`, `DELETE /deliveries/:id`
- **Notifications (3 endpoints):** `GET /notifications`, `POST /notifications`, `DELETE /notifications/:id`
