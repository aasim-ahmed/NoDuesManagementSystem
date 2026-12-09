# NoDues — No-Dues Clearance Portal

A role-based web app that replaces the paper no-dues form. Faculty approve each student's
assignment, lab manual and presentation per subject; students track progress live and request
clearance; the HOD approves it and issues a numbered, printable certificate.

## Features

| Role | What they can do |
| --- | --- |
| **Student** | Live per-subject status · request clearance once everything is approved · view/print certificate · notifications |
| **Faculty** | Add the classes they teach · approve/reject each item · per-row and bulk "approve all pending" · search and filter |
| **HOD** | Department stats · approve or reject requests with remarks · issue clearance directly · per-student breakdown |
| **Everyone** | Profile, change password, forgot password, delete account, notification inbox |

## Tech stack

- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Axios, React Toastify, Lucide icons
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, bcrypt

## Getting started

Requires Node 18+ and a MongoDB instance (local or Atlas).

### 1. Backend

```bash
cd backend
cp .env.example .env   # then set MONGODB_URI and a long random SECRET_KEY
npm install
npm run dev            # http://localhost:5900
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env   # VITE_API_URL=http://localhost:5900/
npm install
npm run dev            # http://localhost:5173
```

## How the workflow fits together

1. Faculty register, then add each **semester + section + subject** they teach.
2. Students in that semester/section automatically see those subjects on their dashboard.
3. Faculty mark each item **Approved** or **Rejected**; the student is notified.
4. When every item is approved, the student **requests clearance**; the department HOD is notified.
5. The HOD approves (certificate number issued) or rejects with a remark.

A student's `branch` is matched to the HOD's `department` (`&` and `and` are treated as the same).

## API overview

All routes except register/login/resetPassword need `Authorization: Bearer <token>`.

| Area | Endpoints |
| --- | --- |
| Student | `POST /Student/register`, `/login`, `/resetPassword` · `GET /Student/profile/:id`, `/:id/summary` · `PUT /Student/update/:id`, `/changePassword/:id` · `DELETE /Student/delete/:id` · `GET /Student/getList` (staff) · `POST /Student/updateStatus` (faculty) |
| Faculty | `POST /Faculty/register`, `/login`, `/resetPassword` · `GET /Faculty/getProfile/:id`, `/list`, `/:id/students`, `/:id/getTeachingDetails` · `PUT /Faculty/update/:id`, `/updatePhoto/:id`, `/changePassword/:id` · `POST /Faculty/:id/addTeachingDetail` · `DELETE /Faculty/:id/deleteTeachingDetail/:detailId`, `/delete/:id` |
| HOD | `POST /Hod/register`, `/login`, `/resetPassword` · `GET /Hod/profile/:id`, `/:id/students`, `/:id/stats` · `PUT /Hod/update/:id`, `/changePassword/:id` · `DELETE /Hod/delete/:id` |
| Clearance | `POST /Clearance` (student) · `GET /Clearance/mine` · `GET /Clearance/department` (HOD) · `PUT /Clearance/:id/decision` · `POST /Clearance/issue/:studentId` · `GET /Clearance/:id` |
| Notifications | `GET /Notifications`, `/Notifications/unread` · `PUT /Notifications/readAll`, `/:id/read` · `DELETE /Notifications/:id` |

## Project structure

```
backend/
  controller/   student, faculty, hod, clearance, notification
  models/       Student, Faculty, Hod, Clearance, Notification
  routes/       one router per area, protected with requireAuth()
  middleware/   JWT auth + ownership checks
  utils/        auth helpers, dues summary, department matching
frontend/src/
  Components/ui/      design system (Button, Input, Badge, Modal, …)
  Components/Layout/  Navbar, Footer, AuthLayout
  Components/Auth/    Login, Register, ForgotPassword, faculty profile setup
  Components/Pages/   dashboards, profile, settings, notifications, certificate
  lib/                api client, session helpers, constants
```

## Contact

For any queries or suggestions, feel free to reach out:
📧 theaasim22@gmail.com
