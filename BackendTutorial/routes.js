// BackendTutorial/routes.js
// API routes — defines all endpoints (URLs) and what they do

const express = require('express');
const router = express.Router();
const { getAsync, runAsync, queryAsync } = require('./db');
const { hashPassword, verifyPassword, generateToken } = require('./auth');
const { authMiddleware, requireHealth, requireStudent } = require('./middleware');

// ===== AUTH ROUTES =====

// POST /api/auth/signup — Create a new user account
router.post('/auth/signup', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Validate input
    if (!email || !password || !role) {
      return res.status(400).json({ error: 'Email, password, and role required' });
    }
    if (!['student', 'health'].includes(role)) {
      return res.status(400).json({ error: 'Role must be "student" or "health"' });
    }

    // Check if user already exists
    const existing = await getAsync('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // Hash the password (never store plain passwords!)
    const passwordHash = await hashPassword(password);

    // Create the user in the database
    const result = await runAsync(
      'INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)',
      [email, passwordHash, role]
    );

    // If role is student, create a student record too
    if (role === 'student') {
      await runAsync(
        'INSERT INTO students (user_id, name) VALUES (?, ?)',
        [result.id, 'New Student']
      );
    }

    // Generate token and send back
    const token = generateToken({ id: result.id, email, role });
    res.status(201).json({ token, user: { id: result.id, email, role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Signup failed' });
  }
});

// POST /api/auth/login — Authenticate user and return token
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Find user by email
    const user = await getAsync('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Verify password against stored hash
    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate and return token
    const token = generateToken(user);
    res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// ===== STUDENT ROUTES =====

// GET /api/students/me — Get current student's profile
router.get('/students/me', authMiddleware, requireStudent, async (req, res) => {
  try {
    const student = await getAsync(
      'SELECT * FROM students WHERE user_id = ?',
      [req.user.id]
    );
    if (!student) {
      return res.status(404).json({ error: 'Student profile not found' });
    }
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// PUT /api/students/me — Update student profile
router.put('/students/me', authMiddleware, requireStudent, async (req, res) => {
  try {
    const { name, dob, phone } = req.body;
    await runAsync(
      'UPDATE students SET name = ?, dob = ?, phone = ? WHERE user_id = ?',
      [name, dob, phone, req.user.id]
    );
    const updated = await getAsync(
      'SELECT * FROM students WHERE user_id = ?',
      [req.user.id]
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// ===== APPOINTMENTS ROUTES =====

// POST /api/appointments — Student requests an appointment
router.post('/appointments', authMiddleware, requireStudent, async (req, res) => {
  try {
    const { date, time, reason } = req.body;
    if (!date || !time) {
      return res.status(400).json({ error: 'Date and time required' });
    }

    const student = await getAsync(
      'SELECT id FROM students WHERE user_id = ?',
      [req.user.id]
    );
    if (!student) {
      return res.status(404).json({ error: 'Student profile not found' });
    }

    const result = await runAsync(
      'INSERT INTO appointments (student_id, appointment_date, appointment_time, reason) VALUES (?, ?, ?, ?)',
      [student.id, date, time, reason || '']
    );

    res.status(201).json({ id: result.id, message: 'Appointment requested' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create appointment' });
  }
});

// GET /api/appointments — List appointments
// Students see only their own; health officials see all pending
router.get('/appointments', authMiddleware, async (req, res) => {
  try {
    let appointments;

    if (req.user.role === 'student') {
      // Students see their own appointments
      const student = await getAsync(
        'SELECT id FROM students WHERE user_id = ?',
        [req.user.id]
      );
      appointments = await queryAsync(
        'SELECT * FROM appointments WHERE student_id = ? ORDER BY appointment_date DESC',
        [student.id]
      );
    } else if (req.user.role === 'health') {
      // Health officials see all appointments, pending first
      appointments = await queryAsync(
        `SELECT a.*, s.name as student_name FROM appointments a
         JOIN students s ON a.student_id = s.id
         ORDER BY (CASE WHEN status = 'pending' THEN 0 ELSE 1 END), appointment_date`
      );
    }

    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// PUT /api/appointments/:id — Approve/reject appointment (health official only)
router.put('/appointments/:id', authMiddleware, requireHealth, async (req, res) => {
  try {
    const { status, notes } = req.body;
    if (!['approved', 'rejected', 'completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    await runAsync(
      'UPDATE appointments SET status = ?, health_notes = ?, approved_by = ? WHERE id = ?',
      [status, notes || '', req.user.id, req.params.id]
    );

    const updated = await getAsync(
      'SELECT * FROM appointments WHERE id = ?',
      [req.params.id]
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update appointment' });
  }
});

// ===== PRESCRIPTIONS ROUTES =====

// POST /api/prescriptions — Health official creates prescription
router.post('/prescriptions', authMiddleware, requireHealth, async (req, res) => {
  try {
    const { student_id, medication, dosage, instructions } = req.body;
    if (!student_id || !medication || !dosage) {
      return res.status(400).json({ error: 'Student ID, medication, and dosage required' });
    }

    const result = await runAsync(
      'INSERT INTO prescriptions (student_id, medication, dosage, instructions, created_by) VALUES (?, ?, ?, ?, ?)',
      [student_id, medication, dosage, instructions || '', req.user.id]
    );

    res.status(201).json({ id: result.id, message: 'Prescription created' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create prescription' });
  }
});

// GET /api/prescriptions/student/:id — Get student's prescriptions
router.get('/prescriptions/student/:id', authMiddleware, async (req, res) => {
  try {
    const prescriptions = await queryAsync(
      'SELECT * FROM prescriptions WHERE student_id = ? ORDER BY created_at DESC',
      [req.params.id]
    );
    res.json(prescriptions);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch prescriptions' });
  }
});

module.exports = router;
