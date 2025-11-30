# Clinic Booking Platform

A full-stack appointment booking platform built with Next.js 14 App Router, Prisma, Tailwind CSS, and SQLite. Patients can search clinics and doctors, reserve time slots, and receive confirmations. Clinic admins can log in to manage doctors, availability, and appointments from a secure dashboard.

## Features

- **Patient experience**: hero search, filtered clinic listings, clinic & doctor detail pages, slot booking with confirmation page.
- **Data layer**: Prisma ORM with SQLite by default plus a seed script that provisions demo clinics, doctors, slots, appointments, and an admin user.
- **API routes**: REST-style endpoints for clinic discovery, doctor details, appointment creation, admin login, doctor/time slot CRUD, and appointment management.
- **Admin portal**: password login, overview stats, doctor CRUD, time slot editor, appointment list with cancel action.
- **Styling & UX**: Tailwind CSS, responsive layouts, inline validation messaging, loading state feedback on all forms.

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy the example file and adjust as needed:

```bash
cp .env.example .env
```

Defaults include:

- `DATABASE_URL= "file:./dev.db"` (local SQLite file)
- `ADMIN_JWT_SECRET` – replace with a strong secret in production.
- `ADMIN_DEFAULT_EMAIL` / `ADMIN_DEFAULT_PASSWORD` – seeded admin credentials.

### 3. Run migrations & seed data

```bash
npx prisma migrate dev
npx prisma db seed
```

The seed creates three clinics, multiple doctors, upcoming time slots, sample appointments, and the admin account defined in `.env`.

### 4. Start the dev server

```bash
npm run dev
```

Visit `http://localhost:3000` for the public site and `http://localhost:3000/admin/login` for the admin dashboard (use the seeded credentials).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js in development mode |
| `npm run build` | Create an optimized production build |
| `npm run start` | Run the production server |
| `npm run lint` | Run ESLint via Next.js (see note below) |
| `npm run prisma:generate` | Regenerate the Prisma client |
| `npm run prisma:migrate` | Create/apply Prisma migrations (interactive) |
| `npm run prisma:deploy` | Apply existing migrations (non-interactive) |

> **Linting note:** Recent Next.js releases expect the `next` CLI in `node_modules/.bin` to be executed with a project directory argument. Running `npm run lint` may currently error with `Invalid project directory provided`. You can lint inside VS Code/Cursor via ESLint or run `npx eslint .` as a fallback until the upstream CLI issue is resolved.

## Switching to PostgreSQL

1. Update `DATABASE_URL` in `.env` to a valid PostgreSQL connection string, e.g. `postgresql://user:password@host:5432/clinic_db`.
2. Edit `prisma/schema.prisma` and change the datasource provider to `postgresql`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. Run `npx prisma migrate deploy` (production) or `npx prisma migrate dev` (local) to apply migrations against PostgreSQL.
4. Rerun `npm run prisma:generate` so the Prisma client targets the new database.

## API overview

| Endpoint | Method | Description |
| --- | --- | --- |
| `/api/clinics` | GET | List clinics with optional `city` & `speciality` filters |
| `/api/clinics/[id]` | GET | Clinic details + doctor list |
| `/api/doctors/[id]` | GET | Doctor details + upcoming slots |
| `/api/appointments` | POST | Create appointment + mark slot booked |
| `/api/appointments/[id]` | GET | Appointment details |
| `/api/admin/login` | POST | Issue admin session cookie |
| `/api/admin/logout` | POST | Clear admin session |
| `/api/admin/doctors` | GET/POST | List or create doctors |
| `/api/admin/doctors/[id]` | PUT/DELETE | Update or delete a doctor |
| `/api/admin/timeslots` | GET/POST | List or create time slots (doctor filter) |
| `/api/admin/timeslots/[id]` | DELETE | Remove a time slot |
| `/api/admin/appointments` | GET | List appointments (clinic + doctor info) |
| `/api/admin/appointments/[id]` | PATCH | Update appointment status |

All admin routes require the session cookie returned by the login endpoint.

## Default credentials

After seeding, log into the admin dashboard using the values from `.env` / `.env.example` (defaults: `admin@clinic.com` / `ClinicAdmin123`). Update or rotate these credentials for production deployments.
