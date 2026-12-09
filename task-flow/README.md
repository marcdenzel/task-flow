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
10. [License](#license)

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

### Sidebar Visibility

- Nav items are shown based on **role OR effective privilege**
- Engineers do **not** see the Board nav item and are redirected to `/my-tasks` if they navigate to `/`
- Audit Log and Privileges are admin-only by default

---

## 🔐 Role-Based Access Control

| Feature | Admin | Supervisor | Team Leader | Engineer |
|---------|-------|------------|-------------|----------|
| View all users | ✅ | ✅ | ❌ | ❌ |
| Create users | ✅ | ✅ | ❌ | ❌ |
| Delete users | ✅ | ❌ | ❌ | ❌ |
| View all boards | ✅ | ❌ | ❌ | ❌ |
| Create teams | ✅ | ✅ | ❌ | ❌ |
| Create tasks | ✅ | ✅ | ✅ | ✅ |
| Mark tasks finished | ✅ | ✅ | ✅ | ❌ |
| See Audit Log | ✅ | ❌ | ❌ | ❌ |
| See Privileges section | ✅ | ❌ | ❌ | ❌ |
| Access Board nav | ✅ | ✅ | ✅ | ❌ |

*Note: Supervisors, Team Leaders, and Engineers view tasks scoped to their own department unless granted `viewAllBoards`.*

---

## 🔑 Privilege System

Four privileges can be granted or revoked per user from the **Privileges** page:

| Privilege Key | Description | Default Roles |
|---------------|-------------|---------------|
| `viewAllBoards` | See every department Kanban board | Admin |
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
│   ├── app.js                  # Express app setup, CORS, rate limiting, route mounting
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
│   └── favicon.svg             # TF logo favicon
│
└── .env
```

---

## 🔌 API Endpoints

### Authentication

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/v1/users/register` | Public | Register a new account |
| POST | `/api/v1/users/login` | Public | Login (20 req / 1 min) |
| GET | `/api/v1/users/me` | Auth/Anonymous | Get current user |
| POST | `/api/v1/users/logoutUser` | Auth | Logout and clear cookie |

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
| GET | `/api/v1/team/getTeamAll` | Auth | List all teams |

### Audit Log

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/v1/audit-logs` | Admin only | Paginated audit logs (name, role, ip) |

---

## 🏁 Getting Started

### Prerequisites

- Node.js 18+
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

Configure the backend with a local environment file that is never committed. Do not commit real secrets.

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

## 🧪 Verification

- `npm run lint` — passes with zero errors
- `npm run build` — production Vite build succeeds
- Backend modules import cleanly (`node --check` on all files)

---

## 📄 License

MIT
