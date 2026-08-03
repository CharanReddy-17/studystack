# StudyStack — Full-Stack Learning Platform v2

A production-ready Express + MongoDB REST API with a complete glassmorphism frontend.

## 🚀 Quick Start

### 1. Set up MongoDB
Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas):
1. Sign in → New Project → Build a Cluster (Free tier)
2. Database Access → Add user with password
3. Network Access → Allow from anywhere (`0.0.0.0/0`)
4. Cluster → Connect → Drivers → Copy connection string

### 2. Configure environment
Open `.env` and replace the placeholder:
```
DATABASE=mongodb+srv://YOUR_USER:YOUR_PASSWORD@cluster0.XXXXX.mongodb.net/studystack?retryWrites=true&w=majority
JWT_SECRET=any_long_random_string_you_choose
PORT=5000
```

### 3. Install & Run
```bash
npm install
npm run dev
```

Open **http://localhost:5000** in your browser.

---

## 📁 Project Structure

```
StudyStack/
├── config/
│   └── db.js                  # MongoDB connection
├── controllers/
│   ├── authController.js      # Register, login, user CRUD
│   ├── courseController.js    # Course CRUD + search/filter/pagination
│   └── enrollmentController.js# Enroll, unenroll, progress tracking
├── middlewares/
│   ├── auth.js                # JWT protect + requireInstructor
│   ├── errorHandler.js        # Global error handler
│   ├── logger.js              # Request logger
│   └── validate.js            # Input validation (no extra deps)
├── models/
│   ├── Course.js              # Course schema (enhanced)
│   ├── Enrollment.js          # Enrollment schema (NEW)
│   └── User.js                # User schema with bcrypt
├── routes/
│   ├── authRoutes.js          # /api/auth, /api/users
│   ├── courseRoutes.js        # /api/courses
│   └── enrollmentRoutes.js    # /api/enrollments (NEW)
├── frontend/
│   ├── index.html             # SPA shell
│   ├── style.css              # Dark glassmorphism theme
│   └── app.js                 # Vanilla JS SPA logic
├── .env                       # ← Fill in your MongoDB URI
├── .env.example               # Template
├── app.js                     # Express app config
├── server.js                  # Entry point
└── package.json
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login, get JWT |

### Courses
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/courses` | — | List courses (search, filter, paginate) |
| GET | `/api/courses/:id` | — | Get one course |
| POST | `/api/courses` | instructor | Create course |
| PUT | `/api/courses/:id` | instructor | Update course |
| DELETE | `/api/courses/:id` | instructor | Delete course |

**Query params:** `?search=node`, `?category=DevOps`, `?level=Beginner`, `?page=1&limit=9`

### Enrollments *(New Feature)*
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/enrollments` | student | Enroll in course |
| GET | `/api/enrollments/my` | student | My enrollments + progress |
| DELETE | `/api/enrollments/:courseId` | student | Unenroll |
| PATCH | `/api/enrollments/:courseId/progress` | student | Update progress (0-100) |
| GET | `/api/enrollments/course/:courseId` | instructor | Students in a course |

### Users
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/users` | instructor | All users |
| GET | `/api/users/:id` | instructor | Single user |
| PUT | `/api/users/:id` | instructor | Update user |
| DELETE | `/api/users/:id` | instructor | Delete user |

---

## 🌐 Deploy to Render

1. Push this `StudyStack/` folder to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your repo, set root to `StudyStack/`
4. Build command: `npm install`  
   Start command: `node server.js`
5. Add environment variables: `DATABASE`, `JWT_SECRET`, `NODE_ENV=production`

---

## ✨ What's New in v2

- **Enrollment system** — students enroll, track progress (0–100%), and unenroll
- **Enhanced Course model** — description, category, level, duration, thumbnail
- **Search & filter** — full-text search, category/level filter, pagination
- **Frontend SPA** — dark glassmorphism UI with course cards, auth modal, dashboard
- **Security** — Helmet, CORS, rate limiting (200 req/15min)
- **Input validation** — validate.js middleware (no extra dependencies)
- **Bug fixes** — password hashing, JWT token extraction, route prefixes
