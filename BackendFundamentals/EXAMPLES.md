# Backend Code Patterns & Examples

Reusable code patterns for common backend problems.

---

## Table of Contents
1. [Database Patterns](#database-patterns)
2. [API Endpoints](#api-endpoints)
3. [Authentication & Authorization](#authentication--authorization)
4. [Error Handling](#error-handling)
5. [Caching](#caching)
6. [Validation](#validation)

---

## Database Patterns

### Pattern 1: Connecting to Database (PostgreSQL example)

```javascript
const { Pool } = require('pg');

// Connection pool — reuses connections for efficiency
const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
});

// Query helper with error handling
async function query(sql, params) {
  try {
    const result = await pool.query(sql, params);
    return result.rows;
  } catch (err) {
    console.error('Query error:', err);
    throw err;
  }
}

module.exports = { query };
```

### Pattern 2: Create + Read + Update + Delete (CRUD)

```javascript
// CREATE — Insert new record
async function createUser(email, name) {
  const result = await query(
    'INSERT INTO users (email, name) VALUES ($1, $2) RETURNING *',
    [email, name]
  );
  return result[0];
}

// READ — Fetch record(s)
async function getUserById(id) {
  const result = await query('SELECT * FROM users WHERE id = $1', [id]);
  return result[0]; // single record
}

async function getAllUsers(limit = 10, offset = 0) {
  const result = await query(
    'SELECT * FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2',
    [limit, offset]
  );
  return result; // multiple records
}

// UPDATE — Modify existing record
async function updateUser(id, updates) {
  const { email, name } = updates;
  const result = await query(
    'UPDATE users SET email = $1, name = $2 WHERE id = $3 RETURNING *',
    [email, name, id]
  );
  return result[0];
}

// DELETE — Remove record
async function deleteUser(id) {
  const result = await query(
    'DELETE FROM users WHERE id = $1 RETURNING id',
    [id]
  );
  return result[0]?.id;
}
```

### Pattern 3: Transactions (multiple operations succeed/fail together)

```javascript
async function transferMoney(fromUserId, toUserId, amount) {
  const client = await pool.connect();
  
  try {
    // Begin transaction
    await client.query('BEGIN');
    
    // Deduct from sender
    await client.query(
      'UPDATE accounts SET balance = balance - $1 WHERE user_id = $2',
      [amount, fromUserId]
    );
    
    // Add to receiver
    await client.query(
      'UPDATE accounts SET balance = balance + $1 WHERE user_id = $2',
      [amount, toUserId]
    );
    
    // Record transaction
    await client.query(
      'INSERT INTO transactions (from_user, to_user, amount) VALUES ($1, $2, $3)',
      [fromUserId, toUserId, amount]
    );
    
    // Commit all changes
    await client.query('COMMIT');
  } catch (err) {
    // Rollback if any query fails
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
```

---

## API Endpoints

### Pattern 1: Basic CRUD Endpoint (Express)

```javascript
const express = require('express');
const router = express.Router();
const { query } = require('./db');

// POST /users — Create user
router.post('/users', async (req, res) => {
  try {
    const { email, name } = req.body;
    
    // Validate input
    if (!email || !name) {
      return res.status(400).json({ error: 'Email and name required' });
    }
    
    // Create user
    const result = await query(
      'INSERT INTO users (email, name) VALUES ($1, $2) RETURNING *',
      [email, name]
    );
    
    // Return 201 (Created) with new user
    res.status(201).json(result[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// GET /users/:id — Get single user
router.get('/users/:id', async (req, res) => {
  try {
    const result = await query('SELECT * FROM users WHERE id = $1', [req.params.id]);
    if (!result.length) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(result[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// GET /users?page=1&limit=10 — List users (paginated)
router.get('/users', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    
    const users = await query(
      'SELECT * FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );
    
    const countResult = await query('SELECT COUNT(*) FROM users');
    const total = parseInt(countResult[0].count);
    
    res.json({
      data: users,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to list users' });
  }
});

// PUT /users/:id — Update user
router.put('/users/:id', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Name required' });
    }
    
    const result = await query(
      'UPDATE users SET name = $1 WHERE id = $2 RETURNING *',
      [name, req.params.id]
    );
    
    if (!result.length) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json(result[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

// DELETE /users/:id — Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    const result = await query('DELETE FROM users WHERE id = $1', [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

module.exports = router;
```

### Pattern 2: Filtering & Search

```javascript
// GET /products?category=electronics&minPrice=100&maxPrice=500&search=laptop
router.get('/products', async (req, res) => {
  try {
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];
    let paramIndex = 1;
    
    // Category filter
    if (req.query.category) {
      sql += ` AND category = $${paramIndex++}`;
      params.push(req.query.category);
    }
    
    // Price range
    if (req.query.minPrice) {
      sql += ` AND price >= $${paramIndex++}`;
      params.push(parseFloat(req.query.minPrice));
    }
    if (req.query.maxPrice) {
      sql += ` AND price <= $${paramIndex++}`;
      params.push(parseFloat(req.query.maxPrice));
    }
    
    // Search
    if (req.query.search) {
      sql += ` AND name ILIKE $${paramIndex++}`;
      params.push(`%${req.query.search}%`);
    }
    
    sql += ' ORDER BY created_at DESC LIMIT 20';
    
    const results = await query(sql, params);
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Search failed' });
  }
});
```

---

## Authentication & Authorization

### Pattern 1: Password Hashing (bcryptjs)

```javascript
const bcryptjs = require('bcryptjs');

// Hash password (use when creating user)
async function hashPassword(password) {
  const salt = await bcryptjs.genSalt(10);
  return bcryptjs.hash(password, salt);
}

// Verify password (use during login)
async function verifyPassword(password, hash) {
  return bcryptjs.compare(password, hash);
}

// Usage:
// On signup: password_hash = await hashPassword(password)
// On login: if (await verifyPassword(password, user.password_hash)) { /* success */ }
```

### Pattern 2: JWT Authentication

```javascript
const jwt = require('jsonwebtoken');

// Generate token (on login)
function generateToken(user) {
  const payload = { id: user.id, email: user.email, role: user.role };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// Middleware to check token
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Usage in route:
router.post('/protected', authMiddleware, async (req, res) => {
  console.log('Current user:', req.user);
  res.json({ message: 'You are authenticated' });
});
```

### Pattern 3: Role-Based Access Control

```javascript
// Middleware to require specific role
function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    next();
  };
}

// Usage:
router.post('/admin/users', authMiddleware, requireRole(['admin']), async (req, res) => {
  // Only admins can access this
  res.json({ message: 'Admin action' });
});

router.get('/health/report', authMiddleware, requireRole(['health', 'admin']), async (req, res) => {
  // Health officials and admins can access
  res.json({ message: 'Health report' });
});
```

---

## Error Handling

### Pattern 1: Consistent Error Response

```javascript
// Define error types
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Usage:
async function getUser(id) {
  const user = await query('SELECT * FROM users WHERE id = $1', [id]);
  if (!user.length) {
    throw new AppError('User not found', 404);
  }
  return user[0];
}

// Express error handler
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  
  console.error(err);
  res.status(statusCode).json({ error: message });
});
```

### Pattern 2: Async Error Wrapper

```javascript
// Wrapper to catch errors in async routes
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// Usage:
router.get('/users/:id', asyncHandler(async (req, res) => {
  const user = await getUser(req.params.id);
  res.json(user);
  // Error caught automatically and passed to error handler
}));
```

---

## Caching

### Pattern 1: Redis Cache

```javascript
const redis = require('redis');
const client = redis.createClient();

// Get data (check cache first)
async function getCachedUser(id) {
  // Check cache
  const cached = await client.get(`user:${id}`);
  if (cached) {
    console.log('Cache hit');
    return JSON.parse(cached);
  }
  
  // Cache miss — fetch from database
  const user = await query('SELECT * FROM users WHERE id = $1', [id]);
  
  // Store in cache (expires in 1 hour)
  await client.setEx(`user:${id}`, 3600, JSON.stringify(user[0]));
  
  return user[0];
}

// Invalidate cache when user updates
async function updateUser(id, data) {
  await query('UPDATE users SET ... WHERE id = $1', [id]);
  await client.del(`user:${id}`);
}
```

### Pattern 2: In-Memory Cache (simple)

```javascript
// Simple cache (no external library)
const cache = {};

function getCached(key, maxAge = 3600000) {
  const entry = cache[key];
  if (!entry) return null;
  
  const age = Date.now() - entry.timestamp;
  if (age > maxAge) {
    delete cache[key];
    return null;
  }
  
  return entry.value;
}

function setCache(key, value) {
  cache[key] = { value, timestamp: Date.now() };
}

// Usage:
async function getUser(id) {
  const cached = getCached(`user:${id}`);
  if (cached) return cached;
  
  const user = await query('SELECT * FROM users WHERE id = $1', [id]);
  setCache(`user:${id}`, user[0]);
  
  return user[0];
}
```

---

## Validation

### Pattern 1: Input Validation

```javascript
// Validate object
function validateUser(data) {
  const errors = {};
  
  if (!data.email) {
    errors.email = 'Email required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Invalid email format';
  }
  
  if (!data.password) {
    errors.password = 'Password required';
  } else if (data.password.length < 8) {
    errors.password = 'Password must be 8+ characters';
  }
  
  if (!data.name || data.name.trim().length === 0) {
    errors.name = 'Name required';
  }
  
  return Object.keys(errors).length ? errors : null;
}

// Usage in route:
router.post('/users', async (req, res) => {
  const validationErrors = validateUser(req.body);
  if (validationErrors) {
    return res.status(400).json({ errors: validationErrors });
  }
  
  // Proceed with creating user
  const user = await createUser(req.body);
  res.status(201).json(user);
});
```

### Pattern 2: Sanitization (prevent injection attacks)

```javascript
// SQL injection prevention (use parameterized queries)
// ❌ DANGEROUS:
const result = await query(`SELECT * FROM users WHERE email = '${email}'`);

// ✅ SAFE:
const result = await query('SELECT * FROM users WHERE email = $1', [email]);

// XSS prevention (sanitize HTML)
const sanitizeHtml = require('sanitize-html');
const cleanInput = sanitizeHtml(userInput, { allowedTags: [] });
```

---

## Summary

These patterns are building blocks for any backend project. Adapt them to your framework and language!

**Key principles:**
- ✅ Always validate input
- ✅ Use parameterized queries
- ✅ Handle errors gracefully
- ✅ Cache expensive operations
- ✅ Authenticate and authorize
- ✅ Log important events
