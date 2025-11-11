# Glossary of Backend Terms

A simple explanation of common backend and development terminology.

---

## Core Concepts

**API (Application Programming Interface)**
- A way for one program to ask another program to do something
- Example: Frontend asks backend API for user data

**Backend**
- Server-side code that handles logic, data, authentication
- What you can't see in the browser

**Frontend**
- Client-side code (HTML, CSS, JavaScript)
- What the user sees and interacts with

**HTTP (HyperText Transfer Protocol)**
- Language that frontend and backend use to talk to each other
- Uses methods: GET, POST, PUT, DELETE

**REST (REpresentational State Transfer)**
- A style of building APIs using standard HTTP methods
- Example: GET `/users`, POST `/users`, DELETE `/users/123`

**JSON (JavaScript Object Notation)**
- Format for sending data between frontend and backend
- Example: `{ "name": "John", "email": "john@example.com" }`

**Token**
- Proof of identity, like a concert ticket
- Sent with each request to prove you're logged in
- Example: JWT token

---

## Database Terms

**Database**
- Organized storage for data (like a digital filing cabinet)
- Accessed with queries (ask it questions)

**Schema**
- Blueprint of database structure (what tables exist, what columns)

**Table**
- Like an Excel spreadsheet (rows and columns)
- Users table has: id, name, email, password_hash

**Row**
- One record in a table
- One user: id=1, name="John", email="john@example.com"

**Column**
- One field in a table
- "email" column contains all user emails

**Primary Key**
- Unique identifier for each row
- Usually `id` — no two rows have the same id

**Foreign Key**
- Links to another table's primary key
- Order table has `user_id` that points to Users table

**Index**
- Speed up queries by creating a lookup table
- Like index in a book (find page numbers fast)

**Query**
- Request for data from database
- Example: `SELECT * FROM users WHERE age > 18`

**SQL (Structured Query Language)**
- Language to talk to databases
- Works with: PostgreSQL, MySQL, SQLite

**NoSQL**
- Non-relational databases (not tables)
- Examples: MongoDB, Redis
- Store data as documents or key-value pairs

**Transaction**
- Multiple operations that succeed or fail together
- Example: transfer money (deduct from one, add to other — both or neither)

**Migration**
- Change to database schema
- Example: add a new column to users table

---

## Authentication & Security

**Authentication**
- Proving who you are (username + password)
- Are you who you claim to be?

**Authorization**
- What you're allowed to do
- Can you access this resource?

**Hash**
- One-way encryption of a password
- Can verify but can't decrypt back to original
- bcryptjs is the tool for hashing

**Salt**
- Random data added to password before hashing
- Makes rainbow table attacks harder

**JWT (JSON Web Token)**
- Signed token that proves identity
- Contains: user id, role, expiration
- Sent in `Authorization: Bearer <token>` header

**OAuth**
- "Sign in with Google/Facebook"
- Third-party service verifies identity

**CORS (Cross-Origin Resource Sharing)**
- Control which frontends can call your backend
- Prevents malicious websites from accessing your API

**HTTPS**
- HTTP + Encryption
- Secure version of HTTP
- Uses SSL/TLS certificates

**Rate Limiting**
- Limit how many requests per minute
- Prevents brute force attacks and DOS

---

## Performance & Scaling

**Cache**
- Store frequently-used data in fast memory
- Avoid querying database every time
- Redis is a popular cache

**Load Balancer**
- Distributes requests across multiple servers
- Prevents one server from being overwhelmed

**CDN (Content Delivery Network)**
- Serves content from servers near the user
- Fast downloads for static files

**Scalability**
- Ability to handle more users/requests
- Vertical: bigger server
- Horizontal: more servers

**Bottleneck**
- Part of system that's slower than others
- Usually: slow database query

**Latency**
- Time for request to complete
- Measured in milliseconds

**Throughput**
- How many requests per second
- Measured in "requests per second"

---

## Deployment

**Deploy**
- Put code on a server so users can access it
- Opposite of "local development" (on your computer)

**Server**
- Computer running your backend code 24/7
- In cloud (AWS, DigitalOcean, Heroku)

**Environment**
- Specific setup where code runs
- Development: on your computer, for testing
- Production: live server, users are using it

**Environment Variables**
- Settings that change per environment
- API keys, database URL, secrets
- Stored in .env file (don't commit to git)

**Docker**
- Package code + dependencies into container
- Same container works anywhere

**CI/CD (Continuous Integration/Continuous Deployment)**
- Automatically test and deploy code when you push
- GitHub Actions, Jenkins, etc.

**Monitoring**
- Watch for errors, performance issues
- Alert if something goes wrong

**Logging**
- Record what's happening
- Write to file or service like DataDog

---

## Architecture

**Monolithic**
- All code in one application
- Simple but hard to scale

**Microservices**
- Split into many small services
- Complex but scalable and resilient

**MVC (Model-View-Controller)**
- Model: data and logic
- View: UI (frontend)
- Controller: handles requests

**Layered Architecture**
- Separation of concerns
- Controller → Service → Repository → Database

---

## Testing

**Unit Test**
- Test one small function
- Example: test password hashing function

**Integration Test**
- Test multiple parts working together
- Example: test signup flow (form → backend → database)

**End-to-End Test**
- Test full user flow
- Example: user signs up, logs in, requests appointment

**Mock**
- Fake database/service for testing
- Test code without needing real database

---

## Other Terms

**Middleware**
- Function that runs on every request (or some requests)
- Example: check authentication on every protected route

**Hook**
- Function that runs at specific event
- Example: run validation before saving to database

**Repository/Repo**
- Git folder containing code
- On GitHub, GitLab, etc.

**Commit**
- Save changes to git
- Like saving a Word document with a message

**Branch**
- Copy of code where you can make changes
- Main branch = production code
- Feature branch = experimental changes

**PR (Pull Request)**
- Ask to merge changes from one branch to another
- Code review happens here

**CLI (Command Line Interface)**
- Text-based interface (PowerShell, Terminal)
- Run commands instead of clicking

**NPM (Node Package Manager)**
- Tool to install JavaScript libraries
- `npm install` downloads packages from npm registry

**Package**
- Reusable code library
- Example: `express` package for building APIs

---

That's it! Use this glossary when you see unfamiliar terms. 📚
