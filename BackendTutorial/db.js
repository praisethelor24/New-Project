// BackendTutorial/db.js
// Database initialization and helper functions
// This file handles SQLite setup and provides utility functions

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, 'db.sqlite');

// Open connection to SQLite database
// SQLite is a lightweight, file-based database perfect for learning and small apps
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) console.error('Database open error:', err);
  else console.log('Connected to SQLite database at', DB_PATH);
});

// Initialize database schema (create tables if they don't exist)
// This runs once on startup to set up the database structure
function initDb() {
  db.serialize(() => {
    // USERS table
    // Fields explained:
    // - id: unique identifier (primary key, auto-increment)
    // - email: user's email (must be unique)
    // - password_hash: bcrypt-hashed password (never store plain passwords!)
    // - role: 'student' or 'health' (controls what actions they can do)
    // - created_at: timestamp of when account was created
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT CHECK(role IN ('student', 'health')) NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // STUDENTS table
    // Stores additional info about student users
    db.run(`
      CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER UNIQUE NOT NULL,
        name TEXT NOT NULL,
        dob TEXT,
        phone TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // PRESCRIPTIONS table
    // Health officials create prescriptions for students
    db.run(`
      CREATE TABLE IF NOT EXISTS prescriptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        medication TEXT NOT NULL,
        dosage TEXT NOT NULL,
        instructions TEXT,
        created_by INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE,
        FOREIGN KEY(created_by) REFERENCES users(id)
      )
    `);

    // APPOINTMENTS table
    // Stores appointment requests and their status
    db.run(`
      CREATE TABLE IF NOT EXISTS appointments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        appointment_date TEXT NOT NULL,
        appointment_time TEXT NOT NULL,
        reason TEXT,
        status TEXT CHECK(status IN ('pending', 'approved', 'rejected', 'completed')) DEFAULT 'pending',
        health_notes TEXT,
        approved_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(student_id) REFERENCES students(id) ON DELETE CASCADE,
        FOREIGN KEY(approved_by) REFERENCES users(id)
      )
    `);

    console.log('Database schema initialized');
  });
}

// Helper: run a query and return a promise
// This wraps callbacks in promises for cleaner async/await code
function queryAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
}

// Helper: run a single-row query (like SELECT * WHERE id = ?)
function getAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

// Helper: run an INSERT/UPDATE/DELETE and get the result
function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

// Initialize on first run
initDb();

module.exports = { db, queryAsync, getAsync, runAsync };
