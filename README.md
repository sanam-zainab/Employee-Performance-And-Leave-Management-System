# 🏢 EPLMS — Employee Performance & Leave Management System

**Semester Project | Full-Stack Web Application**

A three-tier MERN web application that solves a real workplace problem: managing employee leaves, attendance, performance reviews, and internal communication with role-based access for Admin, Manager, and Employee.

---

## 📋 Project Description

EPLMS (Employee Performance & Leave Management System) is designed for organizations that need to track employee leave requests, mark daily attendance, conduct performance reviews, and enable communication between staff members. The system uses JWT authentication and role-based authorization so each user sees only what they are permitted to access.

**Problem solved:** Manual leave tracking, scattered performance feedback, and poor visibility into employee attendance in small to medium organizations.

---

## ✨ Features

### Core CRUD Operations
- **Create** — Add employees, apply for leave, create performance reviews, mark attendance, send messages
- **Read** — List and view employees, leaves, reviews, attendance records, messages
- **Update** — Edit employee details (PUT), partial update via PATCH, approve/reject leaves, acknowledge reviews
- **Delete** — Deactivate employees (soft delete), cancel pending leave requests

### Additional Features (Bonus)
- JWT authentication & protected routes
- Role-based access control (Admin, Manager, Employee)
- Interactive dashboards with charts (Recharts)
- Multi-level leave approval workflow (Manager → Admin)
- Performance review radar charts
- Attendance tracking with monthly statistics
- Internal messaging system
- Search/filter employees by name, email, department, role
- Responsive Material UI design

---

## 🛠 Technologies Used

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router, Context API, Material UI, Axios, Recharts |
| Backend | Node.js, Express.js, JWT, bcryptjs |
| Database | MongoDB, Mongoose |
| Tools | Postman, Git, GitHub |

---

## 🏗 Project Structure

```
EPLMS/
├── backend/
│   ├── config/          → Database connection
│   ├── controllers/     → Business logic (auth, users, leaves, reviews, attendance, messages)
│   ├── middleware/      → JWT authentication & role authorization
│   ├── models/          → Mongoose schemas (User, Leave, PerformanceReview, Attendance, Message)
│   ├── routes/          → REST API routes
│   ├── uploads/         → File upload directory
│   ├── .env.example     → Environment variable template
│   └── server.js        → Express entry point
│
├── frontend/
│   ├── public/          → index.html, manifest
│   ├── src/
│   │   ├── context/     → AuthContext (global state)
│   │   ├── components/  → Layout, PrivateRoute
│   │   └── pages/       → Login, Dashboards, CRUD pages
│   └── .env.example     → Frontend env template
│
├── docs/
│   └── EPLMS-Postman-Collection.json  → API testing collection
├── netlify.toml         → Frontend deployment config
└── README.md
```

---

## 🚀 How to Run the Project Locally

### Prerequisites
- Node.js (v18+)
- MongoDB (local or MongoDB Atlas)
- Git

### Step 1 — Clone the repository
```bash
git clone https://github.com/sanam-zainab/Employee-Performance-And-Leave-Management-System.git
cd Employee-Performance-And-Leave-Management-System
```

### Step 2 — Backend setup
```bash
cd backend
npm install
```

Copy the environment template and fill in your values:
```bash
copy .env.example .env        # Windows
# cp .env.example .env        # Mac/Linux
```

Edit `backend/.env`:
```
PORT=5000
MONGO_URL=mongodb://localhost:27017/eplms
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

Start the backend:
```bash
npm run dev
```
Backend runs at **http://localhost:5000**

### Step 3 — Frontend setup
Open a **new terminal**:
```bash
cd frontend
npm install
copy .env.example .env        # Windows
```

Edit `frontend/.env`:
```
REACT_APP_BASE_URL=http://localhost:5000/api
```

Start the frontend:
```bash
npm start
```
Frontend runs at **http://localhost:3000**

### Step 4 — Create admin account
Run once (PowerShell):
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method Post -ContentType "application/json" -Body '{"name":"Admin User","email":"admin@eplms.com","password":"admin123","role":"admin","department":"HR","designation":"HR Manager"}'
```

Or use curl:
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin User","email":"admin@eplms.com","password":"admin123","role":"admin"}'
```

Login at http://localhost:3000 with `admin@eplms.com` / `admin123`

---

## 🗄 Database Setup

### Option 1 — Local MongoDB
1. Install [MongoDB Community Server](https://www.mongodb.com/try/download/community)
2. Start MongoDB: `mongod`
3. Use connection string: `mongodb://localhost:27017/eplms`

### Option 2 — MongoDB Atlas (Cloud — recommended for deployment)
1. Create free account at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create M0 free cluster
3. Add database user and allow IP `0.0.0.0/0`
4. Copy connection string and set as `MONGO_URL` in backend `.env`

### Collections (auto-created by Mongoose)
| Collection | Purpose |
|-----------|---------|
| users | Admin, managers, employees |
| leaves | Leave applications & approvals |
| performancereviews | Performance ratings & feedback |
| attendances | Daily attendance records |
| messages | Internal staff messages |

---

## 🔑 Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGO_URL` | MongoDB connection string | `mongodb://localhost:27017/eplms` |
| `JWT_SECRET` | Secret key for JWT tokens | `mySecretKey123` |
| `JWT_EXPIRE` | Token expiry | `7d` |
| `CLIENT_URL` | Frontend URL (for CORS) | `http://localhost:3000` |

### Frontend (`frontend/.env`)
| Variable | Description | Example |
|----------|-------------|---------|
| `REACT_APP_BASE_URL` | Backend API base URL | `http://localhost:5000/api` |

---

## 🔌 REST API Endpoints

### Auth
| Method | Route | Description | Access |
|--------|-------|-------------|--------|
| POST | `/api/auth/register` | Register user | Public |
| POST | `/api/auth/login` | Login & get JWT | Public |
| GET | `/api/auth/me` | Get current user | Private |

### Users (CRUD + PATCH)
| Method | Route | Description | Access |
|--------|-------|-------------|--------|
| GET | `/api/users` | List all users | Admin, Manager |
| GET | `/api/users/:id` | Get single user | Admin, Manager |
| POST | `/api/users` | Create user | Admin |
| PUT | `/api/users/:id` | Full update | Admin |
| **PATCH** | `/api/users/:id` | Partial update | Admin |
| DELETE | `/api/users/:id` | Deactivate user | Admin |

### Leaves
| Method | Route | Description | Access |
|--------|-------|-------------|--------|
| GET | `/api/leaves` | List leaves | All |
| POST | `/api/leaves` | Apply for leave | Employee |
| PUT | `/api/leaves/:id/manager-review` | Manager approve/reject | Manager |
| PUT | `/api/leaves/:id/admin-review` | Admin final approval | Admin |
| DELETE | `/api/leaves/:id` | Cancel leave | Employee |

### Reviews, Attendance, Messages
See `docs/EPLMS-Postman-Collection.json` for full API testing examples.

---

## 🧪 API Testing with Postman

1. Import `docs/EPLMS-Postman-Collection.json` into Postman
2. Run **Login** request — copy the `token` from response
3. Set `token` variable in Postman collection
4. Test GET, POST, PUT, PATCH, DELETE requests

**Example PATCH request:**
```
PATCH http://localhost:5000/api/users/USER_ID
Authorization: Bearer YOUR_TOKEN
Body: { "department": "Human Resources" }
Response: { "message": "Record updated successfully", "user": {...} }
```

---

## 🌐 Deployment (Online)

### Backend — Render
1. Push code to GitHub
2. [render.com](https://render.com) → New Web Service → connect repo
3. Root Directory: `backend` | Build: `npm install` | Start: `npm start`
4. Add env vars: `MONGO_URL`, `JWT_SECRET`, `JWT_EXPIRE`, `CLIENT_URL`

### Frontend — Netlify
1. [netlify.com](https://netlify.com) → Import from Git
2. Build command: `npm run build` | Publish: `frontend/build`
3. Base directory: `frontend`
4. Env: `REACT_APP_BASE_URL=https://your-api.onrender.com/api`
5. `netlify.toml` is included for SPA routing

### After deployment
- Set `CLIENT_URL` on Render to your Netlify URL
- Create admin on live API via register endpoint
- Test login on live frontend

---

## 👥 User Roles

| Role | Permissions |
|------|------------|
| **Admin** | Manage all employees, final leave approval, all dashboards |
| **Manager** | View team, approve leaves (1st level), write reviews, mark attendance |
| **Employee** | Apply leave, view own data, acknowledge reviews, send messages |

---

## 👤 Demo Accounts (create after setup)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@eplms.com | admin123 |
| Manager | manager@eplms.com | manager123 |
| Employee | employee@eplms.com | employee123 |

Create manager and employee from Admin → Employees page after first login.

---

## 📦 Submission Checklist

- [x] Public GitHub repository
- [x] Frontend (React) with hooks, routing, Context API, forms
- [x] Backend (Express) with GET, POST, PUT, PATCH, DELETE
- [x] MongoDB integration with proper models
- [x] CRUD operations on frontend and backend
- [x] Error handling and meaningful API messages
- [x] `.env.example` files
- [x] `.gitignore` (excludes node_modules, .env)
- [x] Complete README
- [x] Postman collection for API demo
- [ ] 5-minute demonstration video
- [ ] LMS submission (video + GitHub URL)

---

## 👩‍💻 Author

**Sanam Zainab**  
GitHub: [sanam-zainab/Employee-Performance-And-Leave-Management-System](https://github.com/sanam-zainab/Employee-Performance-And-Leave-Management-System)

---

## 📄 License

This project was developed as a semester assignment for Full-Stack Web Application Development.
