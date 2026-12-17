# Student Management System (MERN Stack)

A clean, modern **Student Management System** built with **React**, **Express.js**, and **MongoDB Atlas**, featuring **bcrypt password hashing**, **JWT authentication**, **role-based access control (Admin & Student)**, and **search/filter/sort** capabilities.

---

## Project Structure

```text
Student Management System/
├── server/                     # Express + Mongoose Backend API
│   ├── config/db.js            # MongoDB Atlas connection helper
│   ├── controllers/            # Business logic (auth & students)
│   ├── middleware/             # JWT protect & role authorize middleware
│   ├── models/                 # Mongoose schemas (User, Student)
│   ├── routes/                 # /api/auth and /api/students routes
│   ├── .env.example            # Environment variable template
│   └── server.js               # Express entry point
└── client/                     # React + Vite Frontend UI
    ├── src/
    │   ├── api/api.js          # Axios client with JWT interceptor
    │   ├── context/AuthContext.jsx
    │   └── components/         # AuthPage, Dashboard, Modals, Analytics
    └── vite.config.js          # Vite dev proxy (/api -> localhost:5000)
```

---

## 1. MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and sign in (free M0 cluster works great).
2. Create a **Cluster** and a **Database User** (username + password).
3. In **Network Access**, click **Add IP Address** and select **Allow Access from Anywhere (`0.0.0.0/0`)** for development.
4. Click **Connect -> Drivers** and copy your connection string.
5. Open `server/.env` and replace `MONGO_URI`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>.mongodb.net/student_management?retryWrites=true&w=majority
JWT_SECRET=btech_sem3_student_mgmt_secret_2026
JWT_EXPIRES_IN=7d
```

---

## 2. Running the Backend (`server/`)

```bash
cd server
npm install
npm run dev
```

Backend runs at `http://localhost:5000`.

---

## 3. Running the Frontend (`client/`)

Open a new terminal:

```bash
cd client
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

---

## 4. API Endpoints

| Method | Endpoint | Purpose | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a user (hashes password with `bcrypt`) | Public |
| `POST` | `/api/auth/login` | Log in & receive JWT | Public |
| `GET` | `/api/auth/me` | Get current logged-in user | Authenticated |
| `POST` | `/api/students` | Add a student (`name`, `email`, `age`, `marks`, `city`, `department`) | Admin Only |
| `GET` | `/api/students/me` | Get logged-in student's own record | Authenticated |
| `GET` | `/api/students` | Admin: all students with filters & sorting; Student: own record only | Admin & Student |
| `GET` | `/api/students/:id` | Admin: any student by ID; Student: own record only (`403` otherwise) | Admin & Student |
| `PUT` | `/api/students/:id` | Update student details | Admin Only |
| `DELETE` | `/api/students/:id` | Delete a student record | Admin Only |
