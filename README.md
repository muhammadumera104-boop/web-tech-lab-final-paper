# Student Task Tracker

A full-stack CRUD web application where students add, view, edit, delete, search and filter their tasks, and mark them done with one click.

| Part | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Node.js, Express REST API |
| Database | Supabase PostgreSQL |
| Hosting | Vercel (frontend), Render (backend) |

The browser talks only to the Express API. Only the API talks to Supabase.

```
React (Vercel)  ->  Express API (Render)  ->  Supabase PostgreSQL
```

## Folder structure

```
frontend/
  src/components/   Header, Sidebar, Dashboard, TaskForm, TaskList, TaskCard, SearchBar, StatisticsCards, ...
  src/pages/        DashboardPage, TasksPage
  src/services/     taskService.js (all API calls), dates.js
  src/assets/       logo
  src/App.jsx       state and actions
backend/
  server.js         starts the server
  src/app.js        middleware and routes
  src/routes/       API addresses
  src/controllers/  database work for each route
  src/middleware/   validation, request log, error handling
  src/config/       Supabase connection
  database/         schema.sql
  postman/          tests for every endpoint
render.yaml         Render settings
```

## Run it on your computer

You need Node.js 20 or newer and a free Supabase project.

**1. Database.** In Supabase open SQL Editor, paste `backend/database/schema.sql` and press Run.

**2. Backend.**

```
cd backend
npm install
copy .env.example .env
npm run dev
```

Fill in `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env` before the last command. The API runs on http://localhost:5000.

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
| backend/.env | `PORT` | Port of the API. Render sets it by itself. |
| backend/.env | `CLIENT_URL` | Frontend address allowed by CORS. Separate several with commas. |
| backend/.env | `SUPABASE_URL` | Address of the Supabase project |
| backend/.env | `SUPABASE_SECRET_KEY` | Secret key. Backend only, never in the frontend. |
| frontend/.env | `VITE_API_URL` | Address of the API, ending in `/api` |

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
  "dueDate": "2026-12-24"
}
```

`title`, `priority` (Low, Medium, High) and `dueDate` (YYYY-MM-DD) are required. `status` is Pending or Done.

## Test the API

Import `backend/postman/student-task-tracker.postman_collection.json` into Postman and run the collection, or run it from a terminal while the backend is on:

```
npx newman run backend/postman/student-task-tracker.postman_collection.json
```

## Deployment

**Backend on Render:** create a Web Service from this repository with root directory `backend`, build command `npm ci` and start command `npm start`. Add `SUPABASE_URL`, `SUPABASE_SECRET_KEY` and `CLIENT_URL` (the Vercel address).

**Frontend on Vercel:** import this repository with root directory `frontend` and add `VITE_API_URL` (the Render address followed by `/api`). Deploy again after changing it, because Vite reads it during the build.

Render's free plan puts the API to sleep when nobody uses it, so the first request can take about a minute.
