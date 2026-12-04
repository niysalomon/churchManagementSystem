# Church Christian Registration and Management System

A full-stack, database-driven **modular monolithic** web application built with **NestJS**, **Next.js (App Router)**, **MySQL**, **TypeORM**, **Mantine UI**, and **Tailwind CSS**.

---

## Architecture Overview

- **Monolithic Repository**: Backend REST API (`src/`) and Frontend UI (`apps/web/`) live in a single repository and deploy together.
- **Backend**: NestJS modular monolith (`AuthModule`, `ChristiansModule`, `HomecellsModule`, `CertificatesModule`, `UsersModule`, `DashboardModule`, `ChurchSettingsModule`, `DatabaseModule`) with TypeORM migrations, Argon2 password hashing, JWT authentication, role-based guards, and PDFKit A4 certificate generation.
- **Frontend**: Next.js 15 App Router, React 19, TypeScript, Mantine UI v7, Tailwind CSS, TanStack Query, React Hook Form, and Zod.
- **Database**: MySQL 8.0 with TypeORM migrations.

---

## Prerequisites

- **Node.js** >= 20
- **npm** >= 10
- **MySQL 8.0** (local installation or Docker)

---

## Installation & Setup

### 1. Configure Environment Variables

```bash
cp .env.example .env
```

Update `.env` with your MySQL credentials and a strong `JWT_SECRET` (minimum 32 characters).

### 2. Start MySQL (via Docker)

```bash
docker compose up -d
```

### 3. Install Dependencies

```bash
npm install
npm --prefix apps/web install
```

### 4. Run Database Migrations & Seed Sample Data

```bash
npm run migration:run
npm run seed
```

#### Default Seeded Accounts
- **Admin**: `admin@church.org` / `Password123!`
- **Sample Active Christian**: `alice.uwimana@example.com` / `Password123!`
- **Sample Pending Christian**: `esther.mukeshimana@example.com` / `Password123!`

---

## Running the Application

### Development (API + Web concurrently)

```bash
npm run start:dev
```

- **Frontend UI**: http://localhost:3000
- **Backend API**: http://localhost:4000/api

### Production Build & Start

```bash
npm run build
npm run start:prod
# And in a process manager (e.g. PM2) or second terminal for the Next.js UI:
npm --prefix apps/web run start
```

---

## Testing

```bash
# Run NestJS unit tests
npm test

# Build verification
npm run build
```

---

## Key Features

1. **Public Self-Registration & Admin Registration**: Shared Zod-validated registration form with searchable active homecells dropdown and configurable approval policy (`PENDING` vs `ACTIVE`).
2. **Authentication & Security**: Argon2 hashing, JWT auth (`Authorization: Bearer` + `httpOnly` cookie), rate limiting, forgot/reset password, and change password. Blocked login for `PENDING`, `INACTIVE`, `SUSPENDED`, or soft-deleted accounts.
3. **Christian Dashboard & Profile**: Personal dashboard, profile editing (protected against modifying role/status/certificate fields), homecell details, and certificate access.
4. **Admin Dashboard & Management**: Real-time statistics, searchable/paginated/filterable Christians table, registration approval, account status management, soft delete & restoration, and Homecell CRUD.
5. **Certificates & Printing**: Auto-generated unique certificate numbers (`CHC-YYYY-XXXXXX`), A4 portrait preview & `window.print()` stylesheet, server-generated PDF download (`PDFKit`), reprint tracking, and reissue workflow preserving history.
6. **Church Settings**: Configurable church name, logo, address, contact info, authorized leader signatory, footer text, and approval policy.

