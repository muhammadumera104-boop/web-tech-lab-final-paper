# Student Task Tracker

A full-stack CRUD web application where students add, view, edit, delete, search and filter their tasks, and mark them done with one click.

## Features

- Add, view, edit and delete tasks, with form validation and a confirmation before deleting
- Search by title, filter by status, priority, category and tag, sort, and move through pages
- Dashboard with totals, late tasks, the next 7 days and progress per category
- Kanban board: drag a task to To do, In progress or Done, or use the box on the task
- Calendar with the tasks of each day
- Productivity analytics: completion rate, on-time rate, finished tasks per day and streak
- CSV export of the tasks that match the search and filters
- Light and dark mode, desktop and phone layout

**Live website:** https://web-lab-final-wine.vercel.app  
**Live API:** https://student-task-tracker-api-production.up.railway.app/api/health

| Part | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express REST API |
| Database | Supabase PostgreSQL |
| Hosting | Vercel (frontend), Railway (backend) |

The browser talks only to the Express API. Only the API talks to Supabase.

```
React (Vercel)  ->  Express API (Railway)  ->  Supabase PostgreSQL
```

## Folder structure

```
frontend/
  src/components/   Header, Sidebar, Dashboard, TaskForm, TaskList, TaskCard, SearchBar, StatisticsCards, BoardCard, BarChart, ...
  src/pages/        DashboardPage, TasksPage, BoardPage, CalendarPage, AnalyticsPage
  src/services/     taskService.js (all API calls), stats.js, exportCsv.js, theme.js, dates.js, options.js
  src/assets/       logo
  src/App.jsx       state and actions
  vercel.json       Vercel settings
backend/
  server.js         starts the server
  src/app.js        middleware and routes
  src/routes/       API addresses
  src/controllers/  database work for each route
  src/middleware/   validation, request log, error handling
  src/config/       Supabase connection
  database/         schema.sql
  postman/          tests for every endpoint
  railway.json      Railway settings
```

## Run it on your computer

You need Node.js 22 or newer and a free Supabase project.

**1. Database.** In Supabase open SQL Editor, paste `backend/database/schema.sql` and press Run.

**2. Backend.**

```
cd backend
npm install
copy .env.example .env
npm run dev
```

Fill in `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env` before the last command. The API runs on http://localhost:5000.

**3. Frontend**, in a second terminal.

```
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open http://localhost:5173.

## Environment variables

| File | Name | Meaning |
|---|---|---|
| backend/.env | `PORT` | Port of the API. Railway sets it by itself. |
| backend/.env | `CLIENT_URL` | Frontend address allowed by CORS. Separate several with commas. |
| backend/.env | `SUPABASE_URL` | Address of the Supabase project |
| backend/.env | `SUPABASE_SERVICE_ROLE_KEY` | Service role (secret) key. Backend only, never in the frontend. |
| frontend/.env | `VITE_API_URL` | Address of the backend, without `/api` |

`.env` files are ignored by Git.

## API

| Method | Endpoint | Success | Errors |
|---|---|---|---|
| GET | `/api/health` | 200 | |
| GET | `/api/items` | 200 | 500 |
| GET | `/api/items/:id` | 200 | 400, 404, 500 |
| POST | `/api/items` | 201 | 400, 500 |
| PUT | `/api/items/:id` | 200 | 400, 404, 500 |
| DELETE | `/api/items/:id` | 200 | 400, 404, 500 |

Body for POST. PUT accepts the same fields plus `status`, and at least one must be sent.

```json
{
  "title": "Physics lab report",
  "description": "Write up the pendulum experiment",
  "priority": "High",
  "dueDate": "2026-12-24",
  "category": "Assignment",
  "tags": ["physics", "lab"]
}
```

`title`, `priority` (Low, Medium, High) and `dueDate` (YYYY-MM-DD) are required. `status` is Pending or Done. `category` is Assignment, Quiz, Project, Exam or Other. `tags` holds up to 5 short words. `in_progress` (true or false) marks a pending task as started. The API sets `completed_at` when a task becomes Done.

## Test the API

Import `backend/postman/student-task-tracker.postman_collection.json` into Postman and run the collection, or run it from a terminal while the backend is on:

```
npx newman run backend/postman/student-task-tracker.postman_collection.json
```

## Deployment

Both projects are deployed from this repository.

**Backend on Railway:** root directory `backend`, start command `npm start`, health check `/api/health`. Variables: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `CLIENT_URL` (the Vercel address). Railway sets `PORT` by itself.

**Frontend on Vercel:** root directory `frontend`, build command `npm run build`, output directory `dist`. Variable: `VITE_API_URL` (the Railway address). Deploy again after changing it, because Vite reads it during the build.
