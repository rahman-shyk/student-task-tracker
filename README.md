# Student Task Tracker

A full-stack CRUD web application for students to plan coursework and track deadlines.
Built for the **Web Technologies Lab — Final Term (Fall 2026)**, Option **A: Student Task Tracker**.

**Student:** Abdul Rahman · **Roll No:** 2622-4CS-022

| | Link |
|---|---|
| Live app | https://student-task-tracker-web.vercel.app |
| Live API | https://student-task-tracker-api-sandy.vercel.app/api/items |
| GitHub | https://github.com/rahman-shyk/student-task-tracker |

## Features

- Create, view, edit and delete tasks (title, description, priority, due date, status)
- **One-click Done / Pending** toggle on every task card
- **Pending-task counter** in the dashboard header (plus Done and Total)
- **Filter by status** (All / Pending / Done) and live **search** by title or description
- Priority badges (Low / Medium / High) and overdue highlighting
- Client-side form validation before sending, server-side validation on the API
- "Loading…" state, friendly error messages with retry, success/error toasts
- Delete confirmation prompt
- Responsive layout (desktop two-column, mobile single-column)

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite |
| Backend | Node.js + Express 5 (separate REST API server) |
| Database | Supabase (PostgreSQL) |
| Hosting | Vercel (two separate projects: frontend and backend API) |

The frontend talks **only** to the Express API; **only** the backend connects to Supabase.

## Project structure

```
.
├── backend/                 Express REST API
│   ├── src/
│   │   ├── server.js        App setup, CORS, JSON parsing, 404/500 handlers
│   │   ├── db.js            Supabase client (reads keys from environment)
│   │   ├── validation.js    Server-side validation + DB→API field mapping
│   │   └── routes/tasks.js  The five /api/items endpoints
│   ├── .env.example
│   └── package.json
├── frontend/                React (Vite) app
│   ├── src/
│   │   ├── api/tasks.js     fetch wrapper for the backend API
│   │   ├── components/      Header, TaskForm, FilterBar, TaskList, TaskCard
│   │   ├── App.jsx          State, data loading, handlers
│   │   └── index.css        Styles
│   ├── .env.example
│   └── package.json
└── database/
    └── 001_create_tasks_table.sql   Table, constraints, indexes, RLS policies
```

## Database

Table `public.tasks`:

| Column | Type | Notes |
|---|---|---|
| id | uuid | Primary key, `gen_random_uuid()` |
| title | text | Required, 1–150 chars |
| description | text | Optional, ≤ 1000 chars |
| priority | text | `Low` / `Medium` / `High` (check constraint) |
| due_date | date | Required |
| status | text | `Pending` / `Done` (check constraint), default `Pending` |
| created_at | timestamptz | default `now()` |
| updated_at | timestamptz | updated by trigger |

Run `database/001_create_tasks_table.sql` in the Supabase SQL editor to create it.

## Running locally

Requirements: Node.js 18+ and a Supabase project.

### 1. Backend

```bash
cd backend
cp .env.example .env      # then fill in SUPABASE_URL and SUPABASE_KEY
npm install
npm run dev               # http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env      # VITE_API_URL=http://localhost:5000
npm install
npm run dev               # http://localhost:5173
```

## Environment variables

**backend/.env**

| Variable | Description |
|---|---|
| `PORT` | Port for the API (Render sets this automatically) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_KEY` | Supabase API key (kept only on the server) |
| `CORS_ORIGIN` | Comma-separated allowed frontend origins |

**frontend/.env**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API |

`.env` files are git-ignored; only `.env.example` files with placeholders are committed.

## API endpoints

Base URL: `/api/items`

| Method | Endpoint | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/items` | – (optional `?status=Pending\|Done`, `?search=`) | 200 | 400, 500 |
| GET | `/api/items/:id` | – | 200 | 404, 500 |
| POST | `/api/items` | `{ title, description?, priority, dueDate, status? }` | 201 | 400, 500 |
| PUT | `/api/items/:id` | `{ title, description?, priority, dueDate, status? }` | 200 | 400, 404, 500 |
| PATCH | `/api/items/:id` | any subset, e.g. `{ "status": "Done" }` | 200 | 400, 404, 500 |
| DELETE | `/api/items/:id` | – | 200 | 404, 500 |

Example error: `{ "message": "Task not found" }`

## Deployment (Vercel)

Render was the first choice, but it refused to create even a free service without a payment card,
so both parts are deployed on Vercel as **two separate projects** from this repository:

- **Backend** — project `student-task-tracker-api`, root directory `backend`, framework preset Express
  (the Express app is exported from `src/server.js`). Environment variables: `SUPABASE_URL`,
  `SUPABASE_KEY`, `CORS_ORIGIN`. The same code also runs on Render/locally via `npm start`.
- **Frontend** — project `student-task-tracker-web`, root directory `frontend`, preset Vite,
  output `dist`. The production API URL is in `frontend/.env.production` (`VITE_API_URL`, not a secret).
