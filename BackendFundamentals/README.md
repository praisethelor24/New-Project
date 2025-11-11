# Backend Development Fundamentals

A comprehensive guide to backend development concepts, patterns, and best practices that apply to **any project**, any language, any scale.

## Table of Contents

1. [What is a Backend?](#what-is-a-backend)
2. [Core Concepts](#core-concepts)
3. [Architecture Patterns](#architecture-patterns)
4. [Databases](#databases)
5. [APIs](#apis)
6. [Authentication & Security](#authentication--security)
7. [Performance & Scaling](#performance--scaling)
8. [Deployment](#deployment)
9. [Common Mistakes](#common-mistakes)
10. [Resources & Next Steps](#resources--next steps)

---

## What is a Backend?

### Simple Definition
A **backend** is the server-side code that:
- Stores data (database)
- Processes business logic
- Authenticates users
- Responds to requests from frontends (web, mobile, other servers)
- Integrates with other services

### Analogy
Think of a restaurant:
- **Frontend** = customer (makes orders, sees the menu)
- **Backend** = kitchen (processes orders, stores inventory, cooks food)
- **Database** = pantry (stores ingredients, inventory)
- **API** = waiter (takes orders from customer, delivers food)

### What backends are NOT
- Backends are not the UI/visual part (that's frontend)
- Backends are not just databases (databases are ONE part)
- Backends are not magic — they're just code that handles data and business rules

---

## Core Concepts

### 1. Request-Response Cycle
Every backend interaction follows this pattern:

```
Client (Frontend/Mobile/Another Server)
  ↓
  Makes Request (HTTP POST, GET, PUT, DELETE, etc.)
  ↓
Backend Server
  ↓
  Process Request (validate input, query database, run logic)
  ↓
  Send Response (data or error)
  ↓
Client (receives response, updates UI)
```

### 2. HTTP Methods (REST)
Standard ways to request actions:

| Method | Purpose | Example |
|--------|---------|---------|
| GET | Fetch data (read-only) | GET `/users/123` → returns user data |
| POST | Create new data | POST `/users` + {name: "John"} → creates user |
| PUT | Update existing data | PUT `/users/123` + {name: "Jane"} → updates user |
| DELETE | Remove data | DELETE `/users/123` → deletes user |
| PATCH | Partial update | PATCH `/users/123` + {age: 30} → updates only age |

### 3. HTTP Status Codes
Tell the client if the request succeeded or what went wrong:

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK (success) | Request completed successfully |
| 201 | Created | New resource was created |
| 400 | Bad Request | Client sent invalid data |
| 401 | Unauthorized | User not authenticated (no login token) |
| 403 | Forbidden | User authenticated but not allowed (insufficient permissions) |
| 404 | Not Found | Resource doesn't exist |
| 500 | Server Error | Backend crashed or unexpected error |

### 4. Stateless vs Stateful

**Stateless** (preferred for scalability):
- Server doesn't remember anything about the client
- Client sends all needed info in each request (e.g., user ID in JWT token)
- Easy to scale (any server can handle any request)

**Stateful** (older style):
- Server remembers client state in memory/session
- Client gets a session ID
- Harder to scale (must route requests to same server that remembers them)

**Real-world analogy:**
- Stateless = bank teller. You tell them your account number each time, they look it up.
- Stateful = personal accountant. They remember you and your history.

---

## Architecture Patterns

### 1. Monolithic Architecture
All code in one big application.

```
Backend (Single Server)
├── User routes
├── Auth
├── Database
├── Billing
├── Notifications
└── File uploads
```

**Pros:** Simple, easy to start
**Cons:** Hard to scale, deploy everything when one feature changes

### 2. Microservices Architecture
Split into small, independent services.

```
User Service (Port 3001)
├── User routes
├── User database

Auth Service (Port 3002)
├── Login/signup
├── JWT tokens

Billing Service (Port 3003)
├── Payments
├── Invoices
└── Billing database

API Gateway (Port 3000) — routes requests to correct service
```

**Pros:** Scalable, independent deployment, resilient
**Cons:** Complex, harder to debug

### 3. Layered (3-Tier) Architecture
Separation of concerns within a monolith.

```
Controller Layer (handle HTTP requests)
    ↓
Service Layer (business logic)
    ↓
Data Access Layer (database queries)
    ↓
Database
```

Example: User signup
1. **Controller** receives POST `/signup` request
2. **Service** validates email, hashes password, applies business rules
3. **Data Access** inserts user into database
4. **Response** sent back to client

---

## Databases

### SQL vs NoSQL

**SQL (Relational)**
- Data in tables with rows and columns
- Structured, fixed schema
- ACID compliance (reliable)
- Examples: PostgreSQL, MySQL, SQLite
- Best for: structured data (users, orders, accounts)

```sql
CREATE TABLE users (
  id INT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  created_at TIMESTAMP
);
```

**NoSQL (Document/Key-Value)**
- Data as documents (JSON-like)
- Flexible, dynamic schema
- Eventual consistency (fast writes)
- Examples: MongoDB, Redis, Firebase
- Best for: flexible data (logs, cache, real-time)

```javascript
db.users.insert({
  _id: 1,
  name: "John",
  email: "john@example.com",
  profile: { age: 30, city: "NYC" }
})
```

### Key Concepts

**Indexing:** Speed up queries by creating "phone book" of common lookups
- Without index: check all 1 million users (slow)
- With index on email: O(log n) lookup (fast)

**Transactions:** Ensure multiple operations succeed together or fail together
- Transfer money: deduct from account A, add to account B (both must succeed)

**Relationships:** Connect tables with foreign keys
- Users → Orders → Products (user has many orders, each order has many products)

---

## APIs

### REST API Design

**Good API design principles:**

1. **Use resource-based URLs** (not action-based)
   - ❌ BAD: `/getUsers`, `/createOrder`, `/updateProfile`
   - ✅ GOOD: GET `/users`, POST `/orders`, PUT `/profile`

2. **Use HTTP methods correctly**
   - ❌ BAD: GET `/deleteUser?id=123`
   - ✅ GOOD: DELETE `/users/123`

3. **Use consistent response format**
   - Success: `{ success: true, data: {...} }`
   - Error: `{ success: false, error: "Email required" }`

4. **Use proper status codes**
   - Create: `201 Created`
   - Error: `400 Bad Request`, not `200 OK`

5. **Pagination for large datasets**
   - GET `/users?page=1&limit=10` (get first 10 users)
   - Response: `{ data: [...], total: 500, page: 1, pages: 50 }`

### API Versioning
Support multiple versions so old clients don't break:
- `/api/v1/users` (old, stable)
- `/api/v2/users` (new, improved)

### API Documentation
Always document your API so clients know how to use it. Example:

```
POST /api/users
Create a new user.

Request:
{
  "name": "John",
  "email": "john@example.com",
  "password": "secret123"
}

Response (201):
{
  "id": 1,
  "name": "John",
  "email": "john@example.com",
  "created_at": "2025-11-11T10:00:00Z"
}

Errors:
- 400: Email required, password must be 8+ chars
- 409: Email already registered
```

---

## Authentication & Security

### Authentication (Who are you?)
Proving the user is who they claim to be.

**Common methods:**

1. **Username/Password**
   - User sends email + password
   - Server checks against hashed password
   - If match, create session/token

2. **JWT (JSON Web Token)**
   - Server creates signed token containing user ID, role, expiration
   - Client stores token and sends in every request (`Authorization: Bearer <token>`)
   - Server verifies token is valid and not expired
   - Stateless, scalable

3. **OAuth (Social login)**
   - "Sign in with Google/Facebook"
   - Google handles auth, returns token to your app
   - Your app trusts Google's token

### Authorization (What can you do?)
Determining what authenticated user is allowed to do.

**Role-Based Access Control (RBAC):**
- Admin → full access
- Health official → can approve appointments, see records
- Student → can only see own records

Example:
```javascript
if (user.role !== 'admin') {
  return res.status(403).json({ error: 'Forbidden' });
}
// proceed with admin action
```

### Security Best Practices

1. **Never store plain passwords**
   - ❌ BAD: `password: "john123"`
   - ✅ GOOD: `password_hash: bcrypt("john123")` (one-way hash)

2. **Use HTTPS (not HTTP)**
   - HTTP: data sent in plain text (anyone can see)
   - HTTPS: encrypted connection (secure)

3. **Validate all inputs**
   - Don't trust frontend validation
   - Check email format, password length, SQL injection attempts

4. **Use environment variables for secrets**
   - ❌ BAD: `const secret = "abc123"` in code
   - ✅ GOOD: `const secret = process.env.JWT_SECRET` (from .env)

5. **Rate limiting**
   - Limit login attempts: max 5 per minute
   - Prevent brute force attacks and DOS

6. **CORS (Cross-Origin Resource Sharing)**
   - Control which frontends can call your API
   - ✅ GOOD: Allow only `https://myapp.com`
   - ❌ BAD: Allow any domain

7. **SQL Injection Prevention**
   - ❌ BAD: `SELECT * FROM users WHERE email = '${email}'`
   - ✅ GOOD: `SELECT * FROM users WHERE email = ?` (parameterized query)

---

## Performance & Scaling

### Caching
Store frequently-used data in fast memory to avoid database hits.

**Levels:**

1. **Browser cache** (frontend)
   - Store assets, images locally

2. **HTTP cache** (CDN)**
   - Serve static content from edge servers near users
   - Example: CloudFlare, AWS CloudFront

3. **Application cache** (backend memory)
   - Store common queries in Redis/Memcached
   - Get user by ID: check cache first, if miss → query DB → store in cache

4. **Database cache** (inside database)
   - Indexing, query optimization

### Database Optimization

1. **Indexes:** Speed up queries
   - Index email column for faster lookups

2. **Pagination:** Don't fetch all data at once
   - GET `/users?page=1&limit=20` instead of GET `/users` (returns all 1M users)

3. **Query optimization:** Only fetch needed columns
   - ❌ BAD: `SELECT *` (gets all columns)
   - ✅ GOOD: `SELECT id, name, email` (only needed columns)

4. **Normalization:** Avoid data duplication
   - Don't store user email in 100 different tables
   - Store once, reference it

### Horizontal Scaling
Add more servers instead of making one server more powerful.

```
Client requests
  ↓
Load Balancer (distributes requests)
  ↓
Server 1 (running backend)
Server 2 (running backend)
Server 3 (running backend)
  ↓
Shared Database
```

**Benefits:**
- Can handle more requests
- One server down doesn't break everything

---

## Deployment

### Where to run your backend?

1. **Cloud platforms (easiest)**
   - Heroku, AWS, Google Cloud, DigitalOcean, Azure
   - "Press button, app runs" (simplified)

2. **Virtual machines**
   - Rent a Linux server, ssh in, run your code
   - More control, more responsibility

3. **Containers (Docker)**
   - Package your app + dependencies in a container
   - Deploy anywhere Docker runs
   - Ensures "works on my machine" → "works everywhere"

4. **Serverless (AWS Lambda, Google Cloud Functions)**
   - Run code without managing servers
   - Pay per invocation (cheap for low-traffic)
   - Limited (30 sec timeout, no persistent state)

### Typical deployment pipeline

```
Local development
  ↓ (git push)
Git repository (GitHub)
  ↓ (CI/CD triggers)
Run tests, lint code
  ↓
Build Docker image
  ↓
Deploy to production
  ↓
Monitor logs, performance
```

---

## Common Mistakes

1. **Trusting frontend validation alone**
   - Always validate on backend too (frontend can be bypassed)

2. **Storing passwords in plain text**
   - Always hash with bcrypt/argon2

3. **Mixing business logic with HTTP handling**
   - Separate concerns (controller ≠ service)

4. **No error handling**
   - Don't let crashes return `500 Internal Server Error`
   - Handle errors gracefully, return meaningful messages

5. **No logging**
   - Don't know what's happening in production
   - Always log important events and errors

6. **Hardcoding secrets**
   - Passwords, API keys in code visible on GitHub
   - Use environment variables

7. **Building monolith when shouldn't**
   - Microservices are cool but add complexity
   - Start simple, scale as needed

8. **No database backups**
   - Data lost = disaster
   - Automate daily backups

9. **Ignoring security**
   - HTTPS, input validation, CORS, rate limiting = not optional

10. **No monitoring/alerting**
    - Only find out about problems when users complain
    - Set up monitoring (error tracking, performance monitoring)

---

## Resources & Next Steps

### Learn More

**Concepts:**
- [REST API design guidelines](https://restfulapi.net/)
- [OWASP Security Guide](https://owasp.org/)
- [Designing Data-Intensive Applications (book)](https://dataintensive.net/)

**Specific Topics:**
- PostgreSQL tutorial
- MongoDB tutorial
- Docker fundamentals
- Kubernetes basics

### Practice

1. **Build a simple API** (small project)
   - User authentication
   - CRUD operations
   - Error handling

2. **Deploy it**
   - Heroku (free) or DigitalOcean ($5/mo)

3. **Scale it**
   - Add caching
   - Optimize queries
   - Add load balancing

4. **Secure it**
   - HTTPS
   - Input validation
   - Rate limiting

---

## Summary

**A backend is:**
- ✅ Server-side code that processes logic and stores data
- ✅ Stateless (clients send all needed info)
- ✅ Responds via HTTP with status codes and JSON
- ✅ Authenticates users and authorizes actions
- ✅ Optimized for security, performance, and scaling

**Start simple:**
1. Pick a framework (Express, Django, Spring)
2. Design your database
3. Implement API endpoints
4. Add authentication
5. Deploy and monitor

**Remember:**
- Security is not optional
- Validation happens on backend, always
- Logs and monitoring are your friends
- Start simple, add complexity as needed

---

## Next: Practical Examples

See `EXAMPLES.md` for working code patterns you can copy/paste and adapt to your projects.
