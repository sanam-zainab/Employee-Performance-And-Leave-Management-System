# 🏢 EPLMS — Employee Performance & Leave Management System

A full-stack MERN enterprise application for managing employee leaves, performance reviews, and role-based dashboards.

---

## 🏗️ Project Structure

```
eplms/
├── backend/
│   ├── config/         → db.js (MongoDB connection)
│   ├── controllers/    → authController, leaveController, reviewController, userController
│   ├── middleware/     → auth.js (JWT protect + role authorize)
│   ├── models/         → User.js, Leave.js, PerformanceReview.js
│   ├── routes/         → auth.js, users.js, leaves.js, reviews.js
│   ├── .env            → MONGO_URL, JWT_SECRET
│   └── server.js       → Express entry point
│
└── frontend/
    └── src/
        ├── context/    → AuthContext.js (global auth state)
        ├── components/
        │   ├── common/ → PrivateRoute.jsx, RoleRoute.jsx
        │   └── layout/ → Layout.jsx (sidebar + outlet)
        ├── pages/
        │   ├── admin/  → AdminDashboard.jsx, UsersPage.jsx
        │   ├── manager/→ ManagerDashboard.jsx
        │   ├── employee→ EmployeeDashboard.jsx
        │   ├── LeavesPage.jsx
        │   ├── ReviewsPage.jsx
        │   ├── AttendancePage.jsx
        │   └── MessagesPage.jsx
        ├── App.js       → All routes
        └── index.js     → MUI theme + ReactDOM
```

---

## 🚀 Getting Started

### 1. Backend Setup
```bash
cd backend
npm install
# Edit .env — set MONGO_URL and JWT_SECRET
npm run dev      # nodemon server.js
```

### 2. Frontend Setup
```bash
cd frontend
npm install
# .env already points to http://localhost:5000/api
npm start
```

### 3. Create Your First Admin
Use Postman or curl to register:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin User","email":"admin@eplms.com","password":"admin123","role":"admin"}'
```
Then lock down the `/register` route in production.

---

## ✨ Features

- **User Management** — Admin can add, edit, and deactivate employees, managers, and admins
- **Leave Management** — Employees apply for leave; managers approve first, admin gives final approval
- **Performance Reviews** — Managers create reviews with ratings; employees view charts and acknowledge
- **Attendance Tracking** — Managers/admins mark daily attendance; all roles view history and stats
- **Messaging** — Send and receive messages between employees, managers, and admins
- **Data Visualization** — Charts on dashboards for leaves, attendance, and performance scores

## 👥 Roles & Access

| Role     | Can Do                                              |
|----------|-----------------------------------------------------|
| Admin    | All CRUD, final leave approval, manage all users, mark attendance, messaging |
| Manager  | View team leaves, first-level leave approval, write reviews, mark team attendance, messaging |
| Employee | Apply for leave, view own leaves/reviews/attendance, acknowledge reviews, messaging |

---

## 🔌 API Endpoints

### Auth
| Method | Route              | Access  |
|--------|--------------------|---------|
| POST   | /api/auth/register | Public  |
| POST   | /api/auth/login    | Public  |
| GET    | /api/auth/me       | Private |

### Users
| Method | Route          | Access         |
|--------|----------------|----------------|
| GET    | /api/users     | Admin, Manager |
| POST   | /api/users     | Admin          |
| PUT    | /api/users/:id | Admin          |
| DELETE | /api/users/:id | Admin          |

### Leaves
| Method | Route                          | Access   |
|--------|--------------------------------|----------|
| GET    | /api/leaves                    | All      |
| POST   | /api/leaves                    | Employee |
| PUT    | /api/leaves/:id/manager-review | Manager  |
| PUT    | /api/leaves/:id/admin-review   | Admin    |
| DELETE | /api/leaves/:id                | Employee |

### Reviews
| Method | Route                       | Access          |
|--------|-----------------------------|-----------------|
| GET    | /api/reviews                | All             |
| POST   | /api/reviews                | Admin, Manager  |
| GET    | /api/reviews/:id            | All             |
| PUT    | /api/reviews/:id/acknowledge| Employee        |

### Attendance
| Method | Route                    | Access          |
|--------|--------------------------|-----------------|
| GET    | /api/attendance          | All             |
| GET    | /api/attendance/summary  | All             |
| POST   | /api/attendance          | Admin, Manager  |
| POST   | /api/attendance/bulk     | Admin, Manager  |

### Messages
| Method | Route                      | Access |
|--------|----------------------------|--------|
| GET    | /api/messages/inbox        | All    |
| GET    | /api/messages/sent         | All    |
| GET    | /api/messages/contacts     | All    |
| GET    | /api/messages/unread-count | All    |
| POST   | /api/messages              | All    |
| PUT    | /api/messages/:id/read     | All    |

---

## 📅 Week-by-Week Plan

| Week | Focus                                          |
|------|------------------------------------------------|
| 1    | Clone, run, understand structure               |
| 2    | Backend fully running, test all API endpoints with Postman |
| 3    | Frontend login + role dashboards working       |
| 4    | LeavesPage — apply form + approval table       |
| 5    | ReviewsPage — create review + employee view    |
| 6    | Charts, polish, deployment (Render + Netlify)  |

---

## 🌿 Branch Strategy (like reference project)
```bash
git checkout -b development    # daily work
git checkout -b legacy         # backup of first working version
# main = final submission
```
