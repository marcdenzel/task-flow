# Task Flow

Task Flow is a full-stack task management application built with **React + Vite** on the frontend and **Node.js, Express, and MongoDB** on the backend. It supports team/department-filtered Kanban boards, role-based access control (RBAC), privilege granting, audit logging, My Tasks, and JWT session management.

---

## 📋 Table of Contents

1. [Features](#features)
2. [Role-Based Access Control](#role-based-access-control)
3. [Privilege System](#privilege-system)
4. [Tech Stack](#tech-stack)
5. [Project Structure](#project-structure)
6. [API Endpoints](#api-endpoints)
7. [Getting Started](#getting-started)
8. [Environment Variables](#environment-variables)
9. [Available Scripts](#available-scripts)
10. [Deployment (Render)](#deployment-render)
11. [Security Hardening](#security-hardening)
12. [Verification](#verification)
13. [License](#license)

---

## 🚀 Features

### Kanban Board

- 3-column Kanban board: **To Do**, **In Progress**, **Done**
- Drag-and-drop task movement using `@dnd-kit`
- Task cards lift with an overlay shadow on hover; dragging renders a floating overlay above the board
- Header search filters the Board and My Tasks by task title/description; search is hidden on non-task pages
- Per-column "+ Add task" button and global "New Task" button
- Task details dialog showing status history with timestamps and time spent in each status
- Task checkpoints recorded on creation and every status change

### Department-Filtered Boards (Admin, Supervisor, Team Leader)

- Admin can see all departments and filter the board by department
- Clicking a department shows only that department's Kanban board
- **Exit button** returns to the all-departments view
- Supervisors and Team Leaders see only their own department's tasks by default
- Engineers are redirected to `/my-tasks` unless granted `viewAllBoards`

### Task Statistics (on Board)

- **Total** tasks
- **Finished** tasks (status: done)
- **Remaining** tasks (status: to-do / in-progress)
- **Critical** tasks — deadline within 1 day remaining
- **Warning** tasks — deadline within 3 days remaining

### My Tasks

- Table view of the signed-in user's tasks: Task, Status, Started, Deadline, Time in Status, Details, Action
- **Mark Done** button for users with the `markTaskDone` privilege (Team Leaders, Supervisors, Admins by default)
- Empty state message: **"No task left."**
- Header search filters the table by task title/description

### Users Management (Admin)

- List all users with columns: Username, Department, Role, Status, Actions
- Sort by Role or Username (A–Z)
- Pagination
- Edit user modal: update username, department, role, and status
- Department/role/status changes are admin-only

### Teams Management

- List all teams with name, department, team leader, and availability
- Users without `viewAllTeams` see only their own teams (leader or member)
- Create team modal (admin / `createTeams` privilege): team name, department, team leader, available toggle
- Team leaders must already exist as users with the Team Leader role

### Audit Log (Admin Only)

- Displays **Name**, **Role**, and the **full IP Address** per entry (wrapped, never truncated)
- Server-side pagination (5, 10, 25 rows per page)
- Auto-logged actions: login, logout, user created/updated/deleted, team created, task created/updated/deleted, privileges updated

### Privileges Section (Admin Only)

- Sorted list of all users (by Role or Username)
- Each row has a single **Manage** button; privilege chips are no longer listed inline
- Clicking **Manage** opens a privilege table with **Grant** / **Revoke** radio buttons:
  - **View all boards** — see every department Kanban board
  - **View all teams** — see every team in the sidebar and Teams page
  - **Create teams** — create new teams
  - **Create users** — create new employee accounts
  - **Mark tasks finished** — declare a task as done
- Admin accounts always retain every privilege; their radios are disabled

### Authentication & Sessions

- JWT access token stored in an httpOnly cookie
- **Session lifetime: 30 minutes** (JWT expiry + cookie maxAge)
- Automatic redirect to login on expiry or 401
- `/api/v1/users/me` is safe for anonymous sessions (no 401 noise)

### Rate Limiting

- Global API limiter: **100 requests per 2 minutes** per IP (Upstash Redis sliding window)
- Login: **20 requests per 1 minute**
- Task creation: **20 requests per 1 minute**
- Returns `Retry-After` header and `retryAfter` in the 429 response body

### Security Hardening

- Helmet security headers with a strict production Content Security Policy (`script-src 'self'`, `connect-src 'self'`, `frame-ancestors 'none'`); inline scripts are externalized into `public/theme-init.js`.
- Cookies are `httpOnly`, `Secure` in production, and `SameSite=Lax` by default for the single-origin Render deployment.
- JWT signing key validated at boot (32+ chars); passwords hashed with bcryptjs (cost 10) and stripped from responses via `toJSON`/`toObject`.
- Mongoose `sanitizeFilter` enabled to block NoSQL operator injection; intentional `$in` scopes are wrapped with `mongoose.trusted()`.
- JSON request body capped at 10 KB; username/email/password lengths capped; register (5/15min), login (20/min), and task creation (20/min) rate-limited.
- All 500 responses are generic (`Internal Server Error`) — error objects are logged server-side only.
- Same-origin CSRF check for state-changing requests; CORS allowlist with credentials.

### Sidebar Visibility

- Nav items are shown based on **role OR effective privilege**
- Engineers do **not** see the Board nav item and are redirected to `/my-tasks` if they navigate to `/`
- Audit Log and Privileges are admin-only by default
- The sidebar Teams section lists all teams only with `viewAllTeams`; otherwise only teams the user leads or belongs to

---

## 🔐 Role-Based Access Control

| Feature | Admin | Supervisor | Team Leader | Engineer |
|---------|-------|------------|-------------|----------|
| View all users | ✅ | ✅ | ❌ | ❌ |
| Create users | ✅ | ✅ | ❌ | ❌ |
| Delete users | ✅ | ❌ | ❌ | ❌ |
| View all boards | ✅ | ❌ | ❌ | ❌ |
| View all teams | ✅ | ❌ | ❌ | ❌ |
| Create teams | ✅ | ✅ | ❌ | ❌ |
| Create tasks | ✅ | ✅ | ✅ | ✅ |
| Mark tasks finished | ✅ | ✅ | ✅ | ❌ |
| See Audit Log | ✅ | ❌ | ❌ | ❌ |
| See Privileges section | ✅ | ❌ | ❌ | ❌ |
| Access Board nav | ✅ | ✅ | ✅ | ❌ |

*Note: Supervisors, Team Leaders, and Engineers view tasks scoped to their own department unless granted `viewAllBoards`.*
*Note: Users without `viewAllTeams` see only the teams they lead or belong to in the sidebar and Teams page.*

---

## 🔑 Privilege System

Five privileges can be granted or revoked per user from the **Privileges** page:

| Privilege Key | Description | Default Roles |
|---------------|-------------|---------------|
| `viewAllBoards` | See every department Kanban board | Admin |
| `viewAllTeams` | See all teams (otherwise only teams they lead or belong to) | Admin |
| `createTeams` | Create new teams | Admin, Supervisor |
| `createUsers` | Create new employee accounts | Admin, Supervisor |
| `markTaskDone` | Declare a task as done | Admin, Supervisor, Team Leader |

- Admin always has all privileges and cannot be downgraded.
- Stored privilege overrides take effect immediately; changing a user's role clears stored overrides so they re-inherit the new role's defaults.
- Users without stored overrides inherit their role's defaults.

---

## 🛠 Tech Stack

**Frontend**

- React, Vite
- Material UI (MUI) v9
- `@dnd-kit` for drag-and-drop Kanban
- React Router v8
- Axios, dayjs

**Backend**

- Node.js, Express 5
- MongoDB with Mongoose
- Upstash Redis for rate limiting
- JWT (jsonwebtoken) with httpOnly cookies
- bcryptjs for password hashing

---

## 📁 Project Structure

```
task-flow/
├── backend/
│   ├── app.js                  # Express app: security headers, CORS, rate limiting, routes, SPA serving
│   ├── server.js               # Entry point, DB connection, listener
│   ├── config/
│   │   ├── env.js              # Dotenv loader, required env validation
│   │   ├── upstash.js          # Upstash rate limiter config (100 req / 2 min)
│   │   └── connectDatabase.js  # Mongoose connection
│   ├── controllers/
│   │   ├── user.controller.js      # Auth, user CRUD, privilege updates, audit logging
│   │   ├── task.controller.js      # Task CRUD, department scoping, checkpoints
│   │   ├── team.controller.js      # Team CRUD
│   │   └── auditLog.controller.js  # Paginated audit logs
│   ├── middlewares/
│   │   ├── authMiddlewares.js      # authenticateToken, authorizeRoles, authorizePrivilege
│   │   └── rateLimiter.js          # Per-IP Upstash rate limit middleware
│   ├── model/
│   │   ├── user.model.js       # User schema + privileges field
│   │   ├── task.model.js       # Task schema + checkpoints, startDate
│   │   ├── team.model.js       # Team schema
│   │   └── auditLog.model.js   # Audit log schema (name, role, ip, action)
│   ├── routes/
│   │   ├── user.routes.js
│   │   ├── task.route.js
│   │   ├── team.route.js
│   │   └── auditLog.route.js
│   └── utils/
│       ├── jwtUtils.js         # signAccessToken, verifyAccessToken
│       ├── cookieUtils.js      # set/clear access token cookie (30 min maxAge)
│       ├── permissions.js      # Role defaults, effectivePrivileges
│       └── auditLog.js         # recordAuditLog helper
│
├── src/
│   ├── App.jsx                 # Routes + route guards
│   ├── main.jsx                # Providers (Auth, Teams, RateLimit, Theme)
│   ├── theme.js                # MUI theme, borders, colors
│   ├── auth/
│   │   ├── AuthContext.jsx     # Session state, login, logout, me
│   │   ├── ProtectedRoute.jsx  # Role + privilege route guard
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── components/
│   │   ├── ErrorBoundary.jsx   # Catches render errors to prevent blank screens
│   │   ├── Board.jsx           # Kanban board, dept filter, stats, exit button
│   │   ├── MyTask.jsx          # My Tasks table, mark done
│   │   ├── AuditLog.jsx        # Admin audit log with pagination
│   │   ├── Privileges.jsx      # Admin privilege table with Manage + grant/revoke radios
│   │   ├── AdminUsers.jsx      # Admin user management table
│   │   ├── Teams.jsx           # Teams list
│   │   ├── sidePanel.jsx       # Role/privilege-aware sidebar
│   │   ├── navigation/navConfig.js   # Nav items with roles + privileges
│   │   ├── Header.jsx
│   │   ├── AppLayout.jsx
│   │   ├── taskComponent/
│   │   │   ├── CreateTask.jsx      # Reusable task creation dialog
│   │   │   ├── TaskCard.jsx        # Draggable task card
│   │   │   └── TaskDetailsDialog.jsx
│   │   ├── AdminComponent/
│   │   │   ├── AddUsers.jsx        # Create user dialog
│   │   │   ├── EditUser.jsx        # Edit user dialog
│   │   │   └── userOptions.js      # Shared role/status options
│   │   └── teamComponent/
│   │       └── CreateTeam.jsx      # Create team dialog
│   ├── components/transitions/
│   │   └── PageTransition.jsx  # Route transition with reliable mount
│   ├── context/
│   │   ├── TeamsContext.jsx    # Team list provider
│   │   ├── TaskSearchContext.jsx # Task-only header search state
│   │   └── RateLimitContext.jsx
│   ├── hooks/
│   │   └── useTasks.js         # Task fetch + optional "mine" filter
│   ├── services/
│   │   └── api.js              # Axios instance + API wrappers
│   └── utils/
│       ├── privileges.js       # Frontend privilege checks (mirrors backend)
│       ├── taskSearch.js       # Task title/description search helper
│       ├── taskStats.js        # Finished/remaining/critical/warning stats
│       ├── taskTime.js         # Date/duration formatting
│       └── formatRole.js       # Role display labels + rank
│
├── public/
│   ├── favicon.svg             # TF logo favicon
│   └── theme-init.js           # Externalized theme/color-mode script (no inline script in index.html)

└── .env
└── .env.example                # Template for required environment variables
```
Render blueprint (`render.yaml`) lives at the repository root, one level above `task-flow/`.

---

## 🔌 API Endpoints

### Authentication

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/v1/users/register` | Public | Register a new account |
| POST | `/api/v1/users/login` | Public | Login (20 req / 1 min) |
| GET | `/api/v1/users/me` | Auth/Anonymous | Get current user |
| POST | `/api/v1/users/logoutUser` | Auth | Logout and clear cookie |

### System

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/v1/health` | Public | Render health check |

### Users (Admin / Privilege-gated)

| Method | Endpoint | Required Privilege | Description |
|--------|----------|-------------------|-------------|
| POST | `/api/v1/users/createUser` | `createUsers` | Create a user account |
| GET | `/api/v1/users/getUsersAll` | `createUsers` | List all users |
| GET | `/api/v1/users/getTeamLeaders` | `createTeams` | List team leaders only |
| PATCH | `/api/v1/users/updateUserByID/:id` | Admin / self | Update user fields |
| PATCH | `/api/v1/users/updatePrivileges/:id` | Admin | Grant/revoke privileges |
| DELETE | `/api/v1/users/deleteUserByID/:id` | Admin | Delete a user |

### Tasks

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/v1/task/createTask` | Auth (20 req / 1 min) | Create a task |
| GET | `/api/v1/task/getTaskAll` | Auth (department-scoped) | Get tasks |
| PATCH | `/api/v1/task/updateTask/:id` | Auth (done restricted) | Update a task |
| DELETE | `/api/v1/task/deleteTaskByID/:id` | Auth (department-scoped) | Delete a task |

### Teams

| Method | Endpoint | Required Privilege | Description |
|--------|----------|-------------------|-------------|
| POST | `/api/v1/team/createTeam` | `createTeams` | Create a team |
| GET | `/api/v1/team/getTeamAll` | Auth | List all teams (or only the user's teams without `viewAllTeams`) |

### Audit Log

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/v1/audit-logs` | Admin only | Paginated audit logs (name, role, ip) |

---

## 🏁 Getting Started

### Prerequisites

- Node.js 22+
- MongoDB database (Atlas or local)
- Upstash Redis instance (for rate limiting)

### Installation

```bash
# Clone the repository
cd task-flow/task-flow

# Install dependencies
npm install
```

### Environment Variables

Configure the backend with a local `.env` file that is never committed. Do not commit real secrets. A template is provided in `.env.example`.

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | Atlas/local MongoDB connection string |
| `JWT_SUPER_DUPER_SECRET_KEY` | Yes (32+ chars) | JWT signing secret; Render generates one automatically |
| `NODE_ENV` | No | Set to `production` on Render |
| `PORT` | No | Render injects it; defaults to `5000` locally |
| `CORS_ORIGIN` | No | Extra origins for split deployments; same-origin is automatic |
| `COOKIE_SAME_SITE` | No | `lax` for the single-service deployment; `none` only for split HTTPS deployments |
| `UPSTASH_REDIS_REST_URL` | For rate limiting | Upstash Redis REST URL |
| `UPSTASH_REDIS_REST_TOKEN` | For rate limiting | Upstash Redis REST token |
| `RATE_LIMIT_MAX` / `RATE_LIMIT_WINDOW` | No | Default `100` / `2 m` |
| `VITE_API_BASE_URL` | No | Leave empty for the single-service Render deployment |

### Running the App

```bash
# Start the backend server
npm run server

# Start the frontend dev server
npm run dev

# Run lint
npm run lint

# Build for production
npm run build
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

---

## 📜 Available Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start Vite dev server (proxy forwards `/api` to localhost:5000) |
| `npm run build` | Production Vite build (outputs to `dist/`) |
| `npm run lint` | Run ESLint over frontend + backend |
| `npm run preview` | Preview the production build locally |
| `npm run server` | Start the backend only (`node backend/server.js`) |
| `npm run server:dev` | Start the backend with `--watch` |
| `npm start` | Production entry point (`node backend/server.js`) |

---

## 🚀 Deployment (Render)

Task Flow deploys to Render as a **single Node web service** that serves both the API and the built SPA. Do not create a separate Render static site + API service: `onrender.com` is on the Public Suffix List, so split services make the auth cookie third-party and can break sign-in in Safari/ITP.

### Blueprint (recommended)

The repository root contains `render.yaml`. In the Render Dashboard:

1. Push the repo to Git.
2. **New → Blueprint**, select the `task-flow` repository.
3. Render reads `render.yaml` (root directory `task-flow`).
4. Fill in `MONGODB_URI` (Atlas connection string) and `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (needed for rate limiting).
5. Render generates `JWT_SUPER_DUPER_SECRET_KEY` automatically.
6. Deploy.

### Manual service settings (if not using Blueprint)

| Setting | Value |
|---|---|
| Runtime | Node |
| Root Directory | `task-flow` |
| Build Command | `npm ci --include=dev && npm run build` |
| Start Command | `npm start` |
| Health Check Path | `/api/v1/health` |
| Node Version | 22 |

- **MongoDB Atlas:** allow Render's egress (simplest: `0.0.0.0/0`).
- Do **not** set `VITE_API_BASE_URL` — the app calls relative `/api/v1`, keeping cookies first-party.
- Verify `https://<service>.onrender.com/api/v1/health` returns `{"status":"ok"}`, then confirm a deep-link refresh (e.g. `/my-tasks`) returns the SPA, not JSON.

### Atlas allowlist note

Render's egress IPs vary; adding `0.0.0.0/0` to your Atlas Network Access list is the simplest option for the free tier.

---

## 🧪 Verification

- `npm run lint` — passes with zero errors
- `npm run build` — production Vite build succeeds
- Backend modules import cleanly (`node --check` on all backend files)

### Production smoke checks (single service)

```bash
# Health check
curl -s http://localhost:5000/api/v1/health

# Security headers present
curl -sI http://localhost:5000/ | grep -i "content-security-policy\|x-frame-options\|strict-transport-security"

# Deep-link refresh returns the SPA (not JSON)
curl -s http://localhost:5000/my-tasks | grep '<div id="root">'

# Externalized theme script loads
curl -s http://localhost:5000/theme-init.js | head -c 20

# API 404 returns JSON
curl -s -o /dev/null -w "%{http_code}" http://localhost:5000/api/v1/nope
```

Expected: health returns `{"status":"ok"}`; CSP header is present with `script-src 'self'`; deep links return HTML; `theme-init.js` returns 200; unknown API paths return 404 JSON.

---

## 📄 License

MIT
