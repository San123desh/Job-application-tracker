# Job Application Tracker - Detailed Documentation

## Project Overview
This is a full-stack Job Application Tracker built with Next.js (frontend and API), Prisma ORM with SQLite (database), TypeScript, Tailwind CSS, and Zod for validation. It demonstrates clean full-stack development without over-engineering.

## Tech Stack
- **Frontend**: Next.js 16 (App Router), React, TypeScript
- **Backend/API**: Next.js API Routes (RESTful)
- **Database**: SQLite via Prisma (easy to switch to PostgreSQL)
- **Validation**: Zod
- **Styling**: Tailwind CSS
- **Date Handling**: date-fns

## Architecture and Flow

1. **Database Layer (Prisma)**:
   - schema.prisma defines the Application model with enums for jobType and status.
   - lib/prisma.ts provides singleton PrismaClient instance.
   - Migrations/Setup: Run `npx prisma db push` or `npx prisma migrate dev` to sync schema to DB.

2. **API Layer (REST)**:
   - `/api/applications` (GET list with filters/search, POST create)
   - `/api/applications/[id]` (GET, PATCH, DELETE)
   - All endpoints handle errors, validation with Zod.
   - Connection: API routes import prisma client to interact with DB.

3. **Frontend Layer**:
   - `app/page.tsx`: Main UI with list table, filters, modal form.
   - Uses React hooks (useState, useEffect) for state management.
   - Fetch data from API endpoints.
   - Form submission triggers create/update/delete and refreshes list.
   - Responsive design with Tailwind.

### Data Flow Example:
- User clicks "New Application" -> Modal opens -> Fill form -> Submit -> POST to API -> Prisma creates record -> Response -> Refetch list -> UI updates.
- Filter change -> Updates query params -> API filters data -> UI re-renders table.
- Similar for edit/delete.

## Key Features Implemented
- Full CRUD operations
- Status filtering and search
- Form validation
- Responsive UI
- Error handling and loading states
- Confirmation for delete

## Bonus (Partial)
- Search implemented
- Clean responsive UI
- TypeScript (strict-ish, no 'any')
- Basic error messages

## Setup and Connections
See README.md for instructions. The code is structured modularly: DB <-> API <-> UI components for maintainability.

This ensures a working, clean solution focused on core functionality.
