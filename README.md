# 🎓 Student Management System

A full-stack web application for managing students, courses, attendance, marks, and faculty — built with modern best practices.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [API Documentation](#api-documentation)
- [Screenshots](#screenshots)
- [Future Enhancements](#future-enhancements)
- [License](#license)

---

## 🌟 Project Overview

Student Management System (SMS) is a modern, responsive web application that enables administrators and faculty to efficiently manage all aspects of student data — from enrollment and coursework to attendance and grades.

---

## ✨ Features

- **Authentication** — JWT-based login, protected routes, role-based access (Admin / Faculty / Student)
- **Dashboard** — Live statistics, department charts, year-wise distribution
- **Student Management** — CRUD, search, filter by department, pagination, profile images
- **Course Management** — Create/edit courses, assign students and faculty
- **Attendance** — Mark daily attendance, bulk mark all present/absent
- **Marks Management** — Add/edit marks, auto grade & GPA calculation
- **Faculty Management** — Full CRUD with designation and department tracking
- **Reports** — Export student, attendance, and marks data as CSV
- **Dark Mode** — Persist user preference with Tailwind CSS
- **Responsive Design** — Mobile-friendly sidebar and layouts
- **Toast Notifications** — Real-time feedback on all operations

---

## 🛠 Tech Stack

| Layer        | Technology                              |
|---|---|
| Frontend     | React 18, Vite, Tailwind CSS, Chart.js  |
| State Mgmt   | Context API + useReducer                |
| HTTP Client  | Axios with interceptors                 |
| Forms        | React Hook Form                         |
| Backend      | Node.js, Express.js                     |
| Database     | MongoDB, Mongoose                       |
| Auth         | JWT + bcryptjs                          |
| File Upload  | Multer                                  |
| API Docs     | Swagger (OpenAPI 3.0)                   |
| Logging      | Winston                                 |
| Security     | Helmet, CORS, Rate Limiting, Mongo Sanitize |
| DevOps       | Docker, Docker Compose, GitHub Actions  |

---

## 📁 Project Structure

```
student-management-system/
│
├── client/                    # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/        # Shared UI: Modal, Pagination, StatCard, etc.
│   │   │   ├── layout/        # Sidebar, Navbar, Layout
│   │   │   └── students/      # StudentForm
│   │   ├── context/           # AuthContext, ThemeContext
│   │   ├── hooks/             # useFetch, usePagination
│   │   ├── pages/             # Dashboard, Students, Courses, Faculty, etc.
│   │   ├── services/          # api.js, studentService.js, courseService.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                    # Node.js + Express backend
│   ├── config/                # db.js, swagger.js
│   ├── controllers/           # authController, studentController, etc.
│   ├── middleware/            # auth.js, errorHandler.js, upload.js, validate.js
│   ├── models/                # User, Student, Faculty, Course, Attendance, Marks
│   ├── routes/                # All route files
│   ├── utils/                 # errorResponse, logger, seeder, queryHelper
│   ├── app.js
│   ├── server.js
│   └── Dockerfile
│
├── .github/workflows/ci.yml   # GitHub Actions CI
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## ⚙️ Installation

### Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)
- npm or yarn

### Clone the repository

```bash
git clone https://github.com/Priyanka-2009/Student-Management-System.git
cd Student-Management-System
```

### Install dependencies

```bash
# Backend
cd server && npm install

# Frontend
cd ../client && npm install
```

---

## 🔐 Environment Variables

Create a `.env` file in the `server/` directory:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/student_management
JWT_SECRET=your_strong_secret_here
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

---

## 🚀 Running the Project

### Development

```bash
# Terminal 1 – Backend
cd server
npm run dev

# Terminal 2 – Frontend
cd client
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- API Docs (Swagger): http://localhost:5000/api-docs

### Seed the database (demo data)

```bash
cd server
npm run seed
```

Demo credentials: `admin@sms.com` / `Admin@123`

### Docker

```bash
docker-compose up -d
```

---

## 📡 API Documentation

Full Swagger docs at: `http://localhost:5000/api-docs`

### Endpoints summary

| Method | Endpoint                      | Description              |
|--------|-------------------------------|--------------------------|
| POST   | /api/auth/login               | User login               |
| GET    | /api/auth/me                  | Get current user         |
| GET    | /api/students                 | List students (paginated) |
| POST   | /api/students                 | Create student           |
| PUT    | /api/students/:id             | Update student           |
| DELETE | /api/students/:id             | Delete student           |
| GET    | /api/courses                  | List courses             |
| POST   | /api/courses                  | Create course            |
| PUT    | /api/courses/:id/assign       | Assign students to course |
| GET    | /api/faculty                  | List faculty             |
| POST   | /api/attendance/mark          | Mark attendance          |
| GET    | /api/attendance/summary/:id   | Student attendance summary |
| GET    | /api/marks                    | Get marks records        |
| GET    | /api/marks/gpa/:studentId     | Get student GPA          |
| GET    | /api/dashboard/stats          | Dashboard statistics     |

---

## 📸 Screenshots

> Add screenshots of Login, Dashboard, Students, and Attendance pages here.

---

## 🔮 Future Enhancements

- [ ] PDF export for reports
- [ ] Email notifications for attendance alerts
- [ ] Student self-service portal
- [ ] Time-table / schedule management
- [ ] Fee management module
- [ ] Mobile app (React Native)
- [ ] SMS/WhatsApp notifications

---

## 📄 License

MIT © 2024 Priyanka
