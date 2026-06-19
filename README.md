# Job Application Tracker

A clean full-stack web application to track job applications through different hiring stages. Built for the FullStack Internship at InternSathi.

## Project Overview
Simple job application management tool with CRUD operations, filtering, and search. Demonstrates clean architecture with Next.js, TypeScript, Prisma, and SQLite.

## Tech Stack
- **Frontend & Backend**: Next.js 16 (App Router + API Routes)
- **Database**: SQLite (Prisma ORM) - Easily switchable to PostgreSQL
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Validation**: Zod
- **Other**: date-fns

(Note: Backend uses Next.js API Routes for simplicity and integration; Fastify can be integrated similarly if needed by creating a separate server.)

## Prerequisites
- Node.js 18+
- npm

## Installation Steps
1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd artifacts  # or project name
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up Database:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
   (This creates the SQLite database with schema)

4. Create .env (already provided with DATABASE_URL for SQLite)

## How to Run in Development Mode
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

## Environment Variables
See `.env.example` (or .env):
```
DATABASE_URL="file:./prisma/dev.db"
```

## API Documentation
REST API:
- `GET /api/applications?status=APPLIED&search=company` - List with filters
- `POST /api/applications` - Create
- `GET /api/applications/:id` - Get one
- `PATCH /api/applications/:id` - Update
- `DELETE /api/applications/:id` - Delete

## Features
- ✅ Application List with company, title, status, date
- ✅ Add/Edit form with validation
- ✅ Delete with confirmation
- ✅ Filter by status
- ✅ Search by company/job title
- ✅ Responsive UI
- ✅ Loading states and error handling
- ✅ TypeScript without 'any'

## Project Structure
- `app/` - Next.js pages and API routes
- `prisma/schema.prisma` - Database schema
- `lib/prisma.ts` - DB client
- `document.md` - Detailed flow explanation

See `document.md` for in-depth steps, connections, and code flow.

## Screenshots/Demo
(Attach screenshots or video here in real submission)

## Live Demo
(Deployed link if any)

## Notes
- Clean and functional solution prioritizing working code over complexity.
- Ready for deployment on Vercel (SQLite works, for prod use PostgreSQL).
- To switch to PostgreSQL: Update schema datasource and .env.

This meets all core requirements with bonus search and clean UX.
