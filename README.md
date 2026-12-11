<div align="center">

<img src="frontend/public/favicon.svg" alt="Project Pulse logo" width="88" height="88" />

# Project Pulse

### Intelligent project management and risk monitoring for admins and staff

**Full-stack MERN app · Role-based dashboards · Task dependencies · Automated risk detection**

[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Node.js-Express_5-2F6B3D?logo=node.js&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-116149?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)](https://vercel.com/)

[Live Demo](#live-demo) · [Features](#key-features) · [Risk Detection](#automated-risk-detection) · [Setup](#run-locally) · [API](#api-overview) · [Limitations](#engineering-notes-and-limitations)

</div>

---

## Overview

**Project Pulse** is a full-stack project management platform for coordinating projects, allocating tasks, and monitoring progress. Administrators create projects, assign tasks to staff, and define dependencies between tasks. Staff members work on their assigned tasks, log hours and progress, and submit change requests.

A background monitoring service checks task data on a schedule and flags five kinds of project risk: overdue work, stalled progress, blocked dependencies, effort overruns, and overloaded team members. It resolves each risk automatically once the underlying condition clears.

## Live demo

**[Open Project Pulse](https://YOUR-FRONTEND-URL.vercel.app)**

| Role | Email | Password |
|---|---|---|
| Admin | admin@gmail.com | 123456 |
| Staff | STAFF-EMAIL | STAFF-PASSWORD |

> These are shared demo accounts, so other visitors may change the data. You can also register your own account. A new Admin starts with an empty workspace and only sees their own projects.

## Key features

| Area | Functionality |
|---|---|
| **Accounts and roles** | Admin and Staff registration/login; JWT authentication with bcrypt password hashing; role checks on every API route; separate dashboards per role. |
| **Project management** | Admins create, view, update, and delete projects. Staff see only the projects they are involved in. |
| **Task management** | Create and assign tasks to one or more staff members with priority (`low`, `normal`, `high`, `critical`), planned start date, due date, and estimated hours. |
| **Task workflow** | Statuses: `backlog`, `todo`, `inprogress`, `blocked`, `review`, `testing`, `completed`. Staff update status, actual hours, and progress notes on their own tasks. |
| **Task dependencies** | A task can depend on a prerequisite task in the same project. Self-references and circular dependency chains are rejected. |
| **Dependency unlocking** | A dependent task unlocks when its prerequisite is completed **or** when a scheduled date arrives (prerequisite's original start date + an offset in days). Assigned staff get a "Task Ready to Start" notification. |
| **Automated risk detection** | Five risk categories with severity levels, detected and resolved automatically (details below). |
| **Risk dashboards** | Admin and Staff risk pages showing active and resolved risks, filterable by status, category, and severity. |
| **Task change requests** | Staff submit change requests for tasks; Admins review and approve or reject them. |
| **Notifications** | Per-user notifications with mark-as-read and mark-all-as-read. |

## Automated risk detection

The detectors run on a schedule (every 2 minutes on a long-running server; see [scheduled jobs](#how-it-works) for Vercel). A risk record is unique per task and risk type, so a re-detected risk is reactivated instead of duplicated.

| Risk category | Detection criteria | Severity |
|---|---|---|
| **Overdue task** | Due date has passed and the task is not `completed`. | High |
| **No progress** | Task is `inprogress`, `blocked`, `review`, or `testing` and has had no recorded progress for 3+ days. | Medium |
| **Dependency risk** | Task is still locked (prerequisite incomplete and scheduled unlock date not reached) and its due date is within 2 days. | High |
| **Effort anomaly** | Actual hours exceed estimated hours by more than 25%. | Medium → Critical |
| **Team bottleneck** | A staff member has 5 or more active (not completed) tasks. | High → Critical |

**Effort anomaly thresholds** (actual ÷ estimated hours)

- Above 1.25×: Medium
- Above 1.5×: High
- Above 2.0×: Critical

**Team bottleneck thresholds** (active tasks per staff member)

- 5–8 tasks: High
- More than 8 tasks: Critical

When a condition no longer holds (for example, the task is completed, progress resumes, or the workload drops), the risk is marked `resolved` with a `resolvedAt` timestamp. Severity and message are updated in place when an effort anomaly or bottleneck gets worse or better.

## How it works

```mermaid
flowchart LR
    A[Admin creates project] --> B[Admin creates tasks]
    B --> C[Assign staff and set dependencies]
    C --> D{Prerequisite done or<br/>scheduled date reached?}
    D -->|No| E[Task stays locked]
    D -->|Yes| F[Task unlocked, staff notified]
    F --> G[Staff log hours and progress]
    G --> H[Cron jobs evaluate tasks]
    H --> I[Risks detected or resolved]
    I --> J[Admin and Staff risk dashboards]
    G --> K[Staff submit change request]
    K --> L[Admin approves or rejects]
```

**Scheduled jobs** (defined in [backend/src/services/scheduledJobs.js](backend/src/services/scheduledJobs.js)):

| Job | Long-running server (`node-cron`) | On Vercel |
|---|---|---|
| Scheduled dependency unlocks | Every minute | Via `GET /api/cron/run` |
| Overdue, no-progress, dependency, effort, and bottleneck checks | Every 2 minutes | Via `GET /api/cron/run` |

Serverless functions can't keep a timer running, so on Vercel the jobs run through a protected endpoint instead (see [Running scheduled jobs on Vercel](#running-scheduled-jobs-on-vercel)).

## Technology stack

| Layer | Tools and libraries |
|---|---|
| **Frontend** | React 19, Vite 8, React Router 7 |
| **Styling / UI** | Tailwind CSS 4, Lucide React icons |
| **HTTP client** | Axios |
| **Feedback** | React Hot Toast |
| **Backend** | Node.js, Express 5, REST APIs |
| **Database** | MongoDB Atlas, Mongoose 9 |
| **Authentication** | JSON Web Tokens, bcrypt |
| **Scheduling** | node-cron |
| **Deployment** | Vercel (frontend and backend) |

## Architecture

```text
                    Project Pulse
                          |
          +---------------+---------------+
          |                               |
      Frontend                         Backend
   React + Vite                 Node.js + Express
   (Axios → /api)                  REST APIs + JWT
          |                               |
          +-------------------------------+
                                          |
                                    MongoDB Atlas
                                          |
                          +---------------+---------------+
                          |                               |
                   Task Management                 Risk Detection
                          |                       (5 categories, cron)
                    Dependencies
                          |
               Scheduled Unlocking (cron)
```

## Project structure

```text
Project-Pulse/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection
│   │   ├── controllers/     # Auth, projects, tasks, risks, requests, notifications, staff
│   │   ├── middleware/      # JWT authentication and role checks
│   │   ├── models/          # User, Project, Task, Risk, TaskChangeRequest, Notification
│   │   ├── routes/          # REST API route modules
│   │   ├── services/        # Risk detection, scheduled unlocks, job runner
│   │   └── server.js        # Express app, routes, cron jobs
│   ├── package.json
│   └── vercel.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/      # Topbar, layout (Sidebar, DashboardLayout, ProtectedRoute)
│   │   ├── pages/           # Admin and Staff screens, login, register
│   │   ├── services/        # Axios API clients
│   │   ├── App.jsx          # Frontend routes
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Run locally

### Requirements

- Node.js and npm (a recent version compatible with **Vite 8**)
- A MongoDB Atlas cluster (or a local MongoDB instance)
- Git
- Two terminals, one for the backend and one for the frontend

### 1. Clone the repository

```bash
git clone https://github.com/Fardin808/Project-Pulse.git
cd Project-Pulse
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create **`backend/.env`** (do not commit this file):

```dotenv
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret

# Optional
CLIENT_URL=http://localhost:5173
CRON_SECRET=long_random_string
```

Start the backend with nodemon:

```bash
npm run dev
```

The API runs at `http://localhost:5000`. Use `npm start` to run it without nodemon.

### 3. Frontend setup

In a second terminal, from the repository root:

```bash
cd frontend
npm install
```

Create **`frontend/.env`**:

```dotenv
VITE_API_URL=http://localhost:5000
```

Use the server's base URL only; the frontend appends `/api` itself. If the variable is not set, it falls back to `http://localhost:5000`.

```bash
npm run dev
```

Open the local URL Vite prints (usually **http://localhost:5173**).

## Environment variables

### Backend

| Variable | Description |
|---|---|
| `PORT` | Server port (defaults to `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign and verify JWTs |
| `CLIENT_URL` | Comma-separated list of allowed frontend origins for CORS. If it is not set, all origins are allowed (development only). |
| `CRON_SECRET` | Secret for `GET /api/cron/run`. Without it the endpoint always returns 401. |
| `VERCEL` | Set automatically by Vercel; switches the server to serverless mode |

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend (without `/api`) |

> **Security:** Never commit `.env` files, database credentials, or JWT secrets. Values in `VITE_` variables are exposed to the browser, so never put secrets there.

## Running scheduled jobs on Vercel

1. In the backend's Vercel project settings, set `CRON_SECRET`. Set `CLIENT_URL` to your frontend URL too.
2. `backend/vercel.json` registers a Vercel Cron job that calls `/api/cron/run` once a day, because the Hobby plan doesn't allow anything more frequent. Vercel sends `Authorization: Bearer <CRON_SECRET>` automatically.
3. For checks closer to real time, either upgrade to Pro and change the schedule to `*/2 * * * *`, or point an external scheduler (for example cron-job.org or a GitHub Actions workflow) at the endpoint:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://your-backend.vercel.app/api/cron/run
```

The response lists what each job detected, updated, or resolved.

## API overview

All routes except authentication and the cron endpoint require an `Authorization: Bearer <token>` header. Routes are restricted by role: **(A)** Admin only, **(S)** Staff only.

| Area | Method and path | Purpose |
|---|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login` | Create an account / receive a JWT |
| Projects (A) | `GET /api/projects`, `POST /api/projects` | List or create own projects |
| Projects (A) | `PUT /api/projects/:id`, `DELETE /api/projects/:id` | Update or delete a project |
| Projects (S) | `GET /api/projects/my-projects` | Projects for the logged-in staff member |
| Tasks (A) | `POST /api/tasks`, `GET /api/tasks/:projectId` | Create a task / list a project's tasks |
| Tasks (A) | `GET /api/tasks/single/:id`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id` | Admin task view, edit, delete |
| Staff tasks (S) | `GET /api/tasks/my-tasks`, `GET /api/tasks/my-project/:projectId` | Tasks assigned to the logged-in staff member |
| Staff tasks (S) | `GET /api/tasks/staff/single/:id`, `PUT /api/tasks/staff/:id` | Staff view and progress update |
| Staff (A) | `GET /api/staff` | List staff members for assignment |
| Task requests (S) | `POST /api/task-requests`, `GET /api/task-requests/my-requests` | Submit and view change requests |
| Task requests (A) | `GET /api/task-requests`, `PUT /api/task-requests/:id` | Review requests for the admin's own tasks |
| Notifications | `GET /api/notifications`, `PUT /api/notifications/:id/read`, `PUT /api/notifications/read-all` | View and mark notifications |
| Risks | `GET /api/risks` | Risks visible to the logged-in Admin or Staff member |
| Cron | `GET /api/cron/run` | Run all scheduled jobs (requires `CRON_SECRET`) |

## Engineering notes and limitations

1. **Scheduling frequency on Vercel.** On the Hobby plan, Vercel Cron runs at most once a day. For near-real-time risk detection, use an external scheduler or the Pro plan (see above).
2. **Polling-based detection.** Each run scans tasks to re-evaluate risks. That is fine at small scale, but large datasets would need indexes or event-driven checks.
3. **Testing.** There is no automated test suite yet.

## Future improvements

- Project analytics and reporting.
- Workload forecasting and broader risk prediction.
- Email or real-time notifications.
- Automated tests for dependency unlocking and risk detection.

---

<div align="center">

**Project Pulse** · Built by **Fardin**

[GitHub: @Fardin808](https://github.com/Fardin808)

</div>
