// server.js
const express = require('express');
const mysql   = require('mysql2');
const path    = require('path');

const app  = express();
const PORT = 3000;

// ─── Middleware ───────────────────────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── MySQL Connection ─────────────────────────────────────
// ✅ CHANGE: Put your MySQL root password below
const db = mysql.createConnection({
  host     : 'localhost',
  user     : 'root',
  password : 'Lohith@9106',   // ← change this
  database : 'student_db'
});

db.connect(err => {
  if (err) {
    console.error('❌ MySQL connection failed:', err.message);
    console.log('👉 Make sure MySQL is running and password is correct in server.js');
    process.exit(1);
  }
  console.log('✅ Connected to MySQL — student_db');
});

// ─── ROUTES ───────────────────────────────────────────────

// POST /register — save student
app.post('/register', (req, res) => {
  const { name, email, dob, department, phone } = req.body;

  if (!name || !email || !dob || !department || !phone) {
    return res.status(400).json({ success: false, message: 'All fields are required.' });
  }

  const sql = 'INSERT INTO students (name, email, dob, department, phone) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [name, email, dob, department, phone], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ success: false, message: 'This email is already registered!' });
      }
      console.error('DB error:', err);
      return res.status(500).json({ success: false, message: 'Database error.' });
    }
    console.log(`✅ Registered: ${name} (ID: ${result.insertId})`);
    res.json({ success: true, message: `Welcome, ${name}! Registration successful.`, id: result.insertId });
  });
});

// GET /students — fetch all students
app.get('/students', (req, res) => {
  db.query('SELECT * FROM students ORDER BY created_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// ─── START SERVER ─────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`📋 View all students: http://localhost:${PORT}/students\n`);
});
