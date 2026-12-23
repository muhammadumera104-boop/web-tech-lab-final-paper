# Student Task Tracker

A full-stack CRUD web application where teachers add tasks for their subject, and students follow them, search and filter them, and mark their own work done with one click.

## Features

- Login for three roles: admin, teacher and student (see [Roles](#roles))
- A page for every subject with its photo, progress and tasks
- Add, view, edit and delete tasks, with form validation and a confirmation before deleting
- Due date and time for every task. The teacher chooses if late work is accepted; a student who is not done when the task closes gets **Missed**
- AI guide for students: basic hints for a task, answered by Claude. It does not write the finished work
- Search by title, filter by status, priority, category, tag and subject, sort, and move through pages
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

## Roles

| Role | Can do |
|---|---|
| Student | See the tasks of every subject, change only their own status while a task is open, and ask the AI guide for hints |
| Teacher | Add, edit and delete tasks of their own subject, allow late work, and see how many students are done or missed it |
| Admin | Manage the tasks of all subjects, add and delete teacher and student accounts |

Passwords are stored as bcrypt hashes. After login the API gives a signed token (JWT) that works for 8 hours. The API checks the role on every request, so hiding a button in the browser is not the only protection.

## Folder structure

```
frontend/
  src/components/   Header, Sidebar, Dashboard, TaskForm, TaskList, TaskCard, SearchBar, StatisticsCards, BoardCard, GuideDialog, BarChart, ...
  src/pages/        DashboardPage, TasksPage, BoardPage, CalendarPage, AnalyticsPage, SubjectsPage, SubjectPage, LoginPage, AccountsPage
  src/services/     taskService.js (all API calls), session.js (login token), subjects.js, stats.js, exportCsv.js, theme.js, dates.js, options.js
  src/assets/       logo and photos (from Unsplash, free to use)
  src/App.jsx       login page or tracker
  vercel.json       Vercel settings
backend/
  server.js         starts the server
  src/app.js        middleware and routes
  src/routes/       API addresses
  src/controllers/  database work for each route
  src/middleware/   login and roles, login limit, validation, limits of the AI guide, request log, error handling
  src/config/       Supabase connection, subjects, deadlines
  database/         schema.sql, seed.js (creates the accounts)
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

Fill in `.env` before the last command. The API runs on http://localhost:5000. Then create the accounts once, in another terminal:

```
npm run seed
```

This makes one admin, one teacher for each subject (`chemistry@gmail.com`, `physics@gmail.com`, ...) and ten students (`student1@gmail.com` to `student10@gmail.com`). The passwords come from `.env`.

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
| backend/.env | `JWT_SECRET` | Long random text that signs the login tokens |
| backend/.env | `ANTHROPIC_API_KEY` | Optional. Key from the Claude Console for the AI guide. Backend only. Without it the guide is hidden. |
| backend/.env | `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, `SEED_USER_PASSWORD` | Only for `npm run seed` |
| frontend/.env | `VITE_API_URL` | Address of the backend, without `/api` |

`.env` files are ignored by Git.

## API

| Method | Endpoint | Who | Success | Errors |
|---|---|---|---|---|
| GET | `/api/health` | everyone | 200 | |
| POST | `/api/auth/login` | everyone | 200 | 400, 401, 403, 429 |
| GET | `/api/auth/me` | logged in | 200 | 401 |
| GET | `/api/items` | everyone | 200 | 500 |
| GET | `/api/items/:id` | everyone | 200 | 400, 403, 404, 500 |
| POST | `/api/items` | teacher, admin | 201 | 400, 401, 403, 500 |
| PUT | `/api/items/:id` | logged in | 200 | 400, 401, 403, 404, 500 |
| DELETE | `/api/items/:id` | teacher, admin | 200 | 400, 401, 403, 404, 500 |
| POST | `/api/items/:id/guide` | student | 200 | 400, 401, 403, 404, 429, 503 |
| GET | `/api/users` | admin | 200 | 401, 403 |
| POST | `/api/users` | admin | 201 | 400, 401, 403, 409 |
| DELETE | `/api/users/:id` | admin | 200 | 400, 401, 403, 404 |

Send the token as `Authorization: Bearer <token>`. Without a token the task list can be read but not changed. A teacher gets only the tasks of their subject, and a student gets their own status in `status`, `in_progress` and `completed_at`.

Body for POST. PUT accepts the same fields plus `status`, and at least one must be sent.

```json
{
  "title": "Physics lab report",
  "description": "Write up the pendulum experiment",
  "priority": "High",
  "dueDate": "2026-12-24",
  "dueTime": "17:00",
  "allow_late": false,
  "category": "Assignment",
  "tags": ["physics", "lab"]
}
```

`title`, `priority` (Low, Medium, High) and `dueDate` (YYYY-MM-DD) are required. `status` is Pending or Done. `category` is Assignment, Quiz, Project, Exam or Other. `subject` is Chemistry, Physics, Biology, Maths, English, Computer or General; for a teacher the API always uses their own subject. `tags` holds up to 5 short words. `in_progress` (true or false) marks a pending task as started. The API sets `completed_at` when a task becomes Done.

### Due time and Missed

`dueTime` (HH:MM) is 23:59 and `allow_late` is false if they are not sent. The API compares them with the time in Pakistan and adds these fields to its answers:

| Field | Who gets it | Meaning |
|---|---|---|
| `past_due` | everyone | The due time is over |
| `closed` | everyone | The due time is over and late work is not accepted. A student's change gets 403. |
| `missed` | student | The task is closed and this student is not done |
| `students_done`, `students_missed` | teacher, admin | How many students are done or missed the task |

### AI guide

`POST /api/items/:id/guide` with `{ "question": "How do I start?" }` answers `{ "answer": "..." }`. `earlier` can hold up to 3 earlier questions with their answers. The API sends the title, subject, category and description of the task and the question to Claude, never a name or an email address. One student can ask 10 questions in an hour.

## Test the API

Import `backend/postman/student-task-tracker.postman_collection.json` into Postman, fill in the variables `email` and `password` with an admin account and run the collection, or run it from a terminal while the backend is on:

```
npx newman run backend/postman/student-task-tracker.postman_collection.json --env-var email=... --env-var password=...
```

## Deployment

Both projects are deployed from this repository.

**Backend on Railway:** root directory `backend`, start command `npm start`, health check `/api/health`. Variables: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`, `CLIENT_URL` (the Vercel address) and, for the AI guide, `ANTHROPIC_API_KEY`. Railway sets `PORT` by itself.

**Frontend on Vercel:** root directory `frontend`, build command `npm run build`, output directory `dist`. Variable: `VITE_API_URL` (the Railway address). Deploy again after changing it, because Vite reads it during the build.
