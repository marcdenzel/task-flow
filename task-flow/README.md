# Task Flow

Task Flow is a full-stack task management application built with React + Vite on the frontend and Node.js, Express, and MongoDB on the backend. It supports team/department-filtered Kanban boards, role-based access control (RBAC), privilege granting, audit logging, My Tasks, and JWT session management.

## Features

- Kanban board with drag-and-drop (@dnd-kit)
- Department-filtered boards with exit button
- Task statistics: Total, Finished, Remaining, Critical (1 day), Warning (3 days)
- My Tasks with "No task left." empty state and Mark Done action
- Users management (Admin) with sort and pagination
- Teams management with create team modal
- Audit Log (Admin) with Name, Role, IP Address and pagination
- Privileges section (Admin) with per-user toggle switches
- JWT 30-minute sessions, httpOnly cookie
- Rate limiting: 30 requests per 5 minutes per IP
- Role-aware sidebar (Engineers cannot see Board)

## Role-Based Access Control

| Feature | Admin | Supervisor | Team Leader | Engineer |
|---------|-------|------------|-------------|----------|
| View all users | Yes | No | No | No |
| Create users | Yes | Yes | No | No |
| Delete users | Yes | No | No | No |
| View all boards | Yes | No | No | No |
| Create teams | Yes | Yes | No | No |
| Mark tasks finished | Yes | Yes | Yes | No |
| See Audit Log | Yes | No | No | No |
| See Privileges | Yes | No | No | No |
| Access Board nav | Yes | Yes | Yes | No |

## Tech Stack

Frontend: React, Vite, MUI v9, @dnd-kit, React Router v8, Axios, dayjs
Backend: Node.js, Express 5, MongoDB/Mongoose, Upstash Redis, JWT, bcryptjs

## Getting Started

npm install
npm run server    # Backend (port 5000)
npm run dev       # Frontend (port 5173)
npm run lint
npm run build

Create a .env in the project root with your MongoDB URI, JWT secret, port, CORS origins, and Upstash Redis credentials. Do not commit real secrets (.env is in .gitignore).

## License

MIT
