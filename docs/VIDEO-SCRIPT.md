# EPLMS — 5-Minute Video Demonstration Script

**Total time: ~4 min 45 sec** | Read naturally, switch screens at each section.

---

## [0:00 – 0:30] Introduction

> "Hello. My name is **Sanam Zainab**, and this is my semester project: **Employee Performance and Leave Management System**, or **EPLMS**.
>
> This is a full-stack three-tier web application built with **React** for the frontend, **Node.js and Express** for the backend, and **MongoDB** for the database.
>
> It solves a real workplace problem — managing employee leaves, attendance, performance reviews, and internal communication."

**[Show: Login/homepage]**

---

## [0:30 – 1:00] Architecture & GitHub

> "The project follows three-tier architecture: React presentation layer, Express business logic layer, and MongoDB data layer.
>
> The complete source code is on my public GitHub repository. The README includes setup instructions, environment variables, and API documentation."

**[Show: GitHub repo + README]**

---

## [1:00 – 1:45] Frontend Demo

> "This is the landing page with project features. I log in as Admin.
>
> The admin dashboard shows staff statistics and leave charts. The sidebar has Leaves, Reviews, Attendance, Messages, and Employee Management.
>
> The frontend uses React functional components, useState and useEffect hooks, Context API for auth state, React Router for navigation, and Material UI for responsive design."

**[Show: Login → Dashboard → sidebar navigation]**

---

## [1:45 – 2:45] CRUD Operations

> "**Create:** I add a new employee — data goes to POST API and saves in MongoDB.
>
> **Read:** The table lists all employees from GET API. I can search by name or department.
>
> **Update:** Edit changes department via PUT API. PATCH can update only one field like designation.
>
> **Delete:** Deactivate removes access via DELETE — soft delete in database.
>
> Employees apply for leave — Create. Managers approve — Update. Cancel pending — Delete."

**[Show: Add employee → search → edit → deactivate → apply leave]**

---

## [2:45 – 3:30] Backend API (Postman)

> "Now the backend in Postman. POST login returns JWT token.
>
> GET /api/users fetches records from MongoDB.
>
> POST creates a leave. PATCH partially updates a user — only department field.
>
> DELETE deactivates a user. All APIs return proper status codes and messages like 'Record created successfully' or 'Record not found'."

**[Show: Postman — import docs/EPLMS-Postman-Collection.json, run 5-6 requests]**

---

## [3:30 – 4:15] Bonus Features

> "Extra features: Attendance tracking with monthly charts. Performance reviews with radar charts. Internal messaging. Role-based access for admin, manager, and employee."

**[Show: Attendance → Review chart → Message]**

---

## [4:15 – 4:45] Closing

> "Frontend on Netlify, backend on Render, database on MongoDB Atlas. Environment variables configured for production.
>
> This project meets all requirements: three-tier architecture, React with hooks and routing, Express REST APIs including GET, POST, PUT, PATCH, DELETE, MongoDB integration, CRUD, error handling, Git repository, and README documentation. Thank you."

**[Show: Live URL if deployed, else localhost]**

---

## Before Recording — Prepare These

1. Backend running: `cd backend && npm run dev`
2. Frontend running: `cd frontend && npm start`
3. MongoDB running (local or Atlas)
4. Admin account created
5. At least 1 manager and 1 employee in system
6. Postman collection imported from `docs/EPLMS-Postman-Collection.json`
7. Set Postman `token` variable after login request

## Demo Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@eplms.com | admin123 |
| Manager | manager@eplms.com | manager123 |
| Employee | employee@eplms.com | employee123 |
