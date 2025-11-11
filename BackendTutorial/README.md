# Backend Development Tutorial: Complete SHMS Backend

This folder teaches you **real backend development** with Node.js, Express, SQLite, JWT auth, and best practices.

## What you'll learn

- **Database design** (SQLite, normalization, relationships)
- **Authentication & security** (bcrypt password hashing, JWT tokens, role-based access)
- **API design** (REST endpoints, proper HTTP methods and status codes)
- **Middleware** (request/response pipeline, auth guards)
- **Error handling** (try/catch, validation, meaningful errors)
- **Best practices** (environment variables, separation of concerns, clean code)

## Project structure

```
BackendTutorial/
├── index.js           ← Main entry point (starts the server)
├── db.js              ← Database setup and query helpers
├── auth.js            ← Password hashing & JWT token generation
├── middleware.js      ← Authentication guards and request logging
├── routes.js          ← All API endpoints (the business logic)
├── .env               ← Secrets & config (don't commit!)
├── .gitignore         ← Files to exclude from git
├── package.json       ← Dependencies and scripts
└── README.md          ← This file
```

## Quick Start

### 1. Install dependencies (one-time)

```powershell
cd "c:\Users\User\Desktop\New Project\BackendTutorial"
npm install
```

### 2. Start the server

```powershell
npm start
```

You should see:
```
✓ SHMS Backend running on http://localhost:5000
✓ Environment: development
✓ Health check: http://localhost:5000/health
```

### 3. Test the server

Open a new PowerShell and test with curl:

```powershell
curl http://localhost:5000/health
```

Expected response:
```json
{"status":"ok","timestamp":"2025-11-11T..."}
```

## API Endpoints

### Authentication

**Sign up (create account)**
```powershell
curl -X POST http://localhost:5000/api/auth/signup `
  -H "Content-Type: application/json" `
  -d '{"email":"john@example.com","password":"securepass123","role":"student"}'
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {"id": 1, "email": "john@example.com", "role": "student"}
}
```

**Log in (get token)**
```powershell
curl -X POST http://localhost:5000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"john@example.com","password":"securepass123"}'
```

Save the `token` from the response — you'll use it for all other requests.

### Student Endpoints (require authentication)

**Get my profile**
```powershell
curl http://localhost:5000/api/students/me `
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Update my profile**
```powershell
curl -X PUT http://localhost:5000/api/students/me `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer YOUR_TOKEN" `
  -d '{"name":"John Doe","dob":"2000-01-15","phone":"555-1234"}'
```

**Request an appointment**
```powershell
curl -X POST http://localhost:5000/api/appointments `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer YOUR_TOKEN" `
  -d '{"date":"2025-11-15","time":"10:30","reason":"Check-up"}'
```

**View my appointments**
```powershell
curl http://localhost:5000/api/appointments `
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Health Official Endpoints

**Log in as health official**
```powershell
curl -X POST http://localhost:5000/api/auth/signup `
  -H "Content-Type: application/json" `
  -d '{"email":"doctor@example.com","password":"docpass123","role":"health"}'
```

**Approve/reject an appointment**
```powershell
curl -X PUT http://localhost:5000/api/appointments/1 `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer HEALTH_TOKEN" `
  -d '{"status":"approved","notes":"Appointment confirmed"}'
```

**Create a prescription**
```powershell
curl -X POST http://localhost:5000/api/prescriptions `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer HEALTH_TOKEN" `
  -d '{"student_id":1,"medication":"Paracetamol","dosage":"500mg","instructions":"Take 1 tab after meals"}'
```

**View student prescriptions**
```powershell
curl http://localhost:5000/api/prescriptions/student/1 `
  -H "Authorization: Bearer HEALTH_TOKEN"
```

## Key Concepts Explained

### 1. Database (SQLite)

SQLite is a file-based database — perfect for learning and small projects. It stores data in `db.sqlite`.

**Tables:**
- `users` — login credentials and role
- `students` — extended student info
- `appointments` — appointment requests
- `prescriptions` — medications
- `health_notes` — notes added by health officials

**Foreign Keys** link tables together (e.g., `student_id` references `students.id`).

### 2. Authentication (JWT + bcrypt)

- **bcryptjs**: Hashes passwords (slow, one-way). Never store plain passwords!
- **JWT**: A token that proves identity. Send it with every request in the `Authorization: Bearer <token>` header.
  - Token contains: user id, email, role, expiration
  - Expires after 7 days (see `.env`)

### 3. Middleware

Functions that run **before** route handlers:
- `authMiddleware`: Checks if request has a valid token
- `requireStudent` / `requireHealth`: Checks user role
- `logRequest`: Logs all incoming requests

Middleware is like security at a concert — checks your ticket, then lets you in.

### 4. Routes

Each route handles a specific action:
- HTTP method: GET (read), POST (create), PUT (update), DELETE (remove)
- Path: `/api/students`, `/api/appointments`, etc.
- Handler: async function that processes the request

Example flow:
1. Client sends POST `/api/appointments`
2. `authMiddleware` checks the token
3. `requireStudent` checks if user is a student
4. Route handler creates the appointment in the database
5. Response sent back with status code and data

### 5. Error Handling

Always validate input and return meaningful error messages:
- `400`: Bad request (missing fields, invalid data)
- `401`: Unauthorized (no token or invalid token)
- `403`: Forbidden (role not allowed)
- `404`: Not found (resource doesn't exist)
- `409`: Conflict (email already registered)
- `500`: Server error (unexpected problem)

## Code Style & Comments

Every file is heavily commented to explain **why** code is written, not just **what** it does.

Read comments when in doubt!

## What to try next

1. **Test signup and login** with curl (see examples above)
2. **Explore the database** — SQLite queries in `db.js`
3. **Read the route handlers** — understand the flow
4. **Modify a route** — add a new endpoint or change validation
5. **Connect the frontend** — set `useBackend = true` in `CopilotVersionofMYProject/app.js` and point it to `http://localhost:5000/api`

## Next-level improvements (for later)

- Add unit tests (Jest)
- Use a real database (PostgreSQL, MongoDB)
- Add rate limiting (prevent abuse)
- Add email verification
- Add password reset flow
- Deploy to a cloud server (Heroku, AWS, DigitalOcean)
- Add API documentation (Swagger)

---

**Happy coding! 🚀** If you get stuck, read the inline comments in the code files.
