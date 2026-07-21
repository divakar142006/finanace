const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const db = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// --- ROUTES ---

// Get Borrowers
app.get('/api/borrowers', (req, res) => {
  db.all(`SELECT * FROM borrowers ORDER BY id DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Add Borrower
app.post('/api/borrowers', (req, res) => {
  const { name, phone, email } = req.body;
  const sql = `INSERT INTO borrowers (name, phone, email) VALUES (?, ?, ?)`;
  db.run(sql, [name, phone, email], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ id: this.lastID, name, phone, email, status: 'Active' });
  });
});

// Get Loans with Borrower Info
app.get('/api/loans', (req, res) => {
  const sql = `
    SELECT loans.*, borrowers.name as borrower_name
    FROM loans
    JOIN borrowers ON loans.borrower_id = borrowers.id
    ORDER BY loans.id DESC
  `;
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const formatted = rows.map(row => ({
      ...row,
      borrowers: {
        name: row.borrower_name
      }
    }));
    res.json(formatted);
  });
});

// Create Loan
app.post('/api/loans', (req, res) => {
  const { borrower_id, principal, daily_rate, daily_due: body_daily_due, outstanding_balance: body_outstanding_balance } = req.body;
  const daily_due = body_daily_due !== undefined ? body_daily_due : (principal * (daily_rate / 100));
  const outstanding_balance = body_outstanding_balance !== undefined ? body_outstanding_balance : principal;
  
  const sql = `INSERT INTO loans (borrower_id, principal, daily_rate, daily_due, outstanding_balance) VALUES (?, ?, ?, ?, ?)`;
  db.run(sql, [borrower_id, principal, daily_rate, daily_due, outstanding_balance], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ id: this.lastID, borrower_id, principal, daily_rate, daily_due, outstanding_balance, status: 'Active', start_date: new Date().toISOString() });
  });
});

// Get Dashboard Stats
app.get('/api/dashboard', (req, res) => {
  db.get(`SELECT SUM(principal) as totalActive, SUM(daily_due) as dailyExpected FROM loans WHERE status = 'Active'`, [], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    
    res.json({
      totalActiveLoans: row.totalActive || 0,
      dailyInterestExpected: row.dailyExpected || 0,
      pendingPayments: 340 // placeholder
    });
  });
});

// Get Transactions with Borrower Info
app.get('/api/transactions', (req, res) => {
  const sql = `
    SELECT t.*, b.name as borrower_name
    FROM transactions t
    LEFT JOIN loans l ON t.loan_id = l.id
    LEFT JOIN borrowers b ON l.borrower_id = b.id
    ORDER BY t.id DESC
  `;
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const formatted = rows.map(row => ({
      id: row.id,
      loan_id: row.loan_id,
      amount: row.amount,
      type: row.type,
      created_at: row.date,
      status: row.status,
      loans: {
        borrowers: {
          name: row.borrower_name || 'Unknown'
        }
      }
    }));
    res.json(formatted);
  });
});

// Create Transaction
app.post('/api/transactions', (req, res) => {
  const { loan_id, amount, type, status } = req.body;
  const sql = `INSERT INTO transactions (loan_id, amount, type, status) VALUES (?, ?, ?, ?)`;
  db.run(sql, [loan_id, amount, type, status || 'Completed'], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({
      id: this.lastID,
      loan_id,
      amount,
      type,
      status: status || 'Completed',
      created_at: new Date().toISOString()
    });
  });
});

// Update Loan (e.g. principal balance)
app.put('/api/loans/:id', (req, res) => {
  const { outstanding_balance } = req.body;
  const sql = `UPDATE loans SET outstanding_balance = ? WHERE id = ?`;
  db.run(sql, [outstanding_balance, req.params.id], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({ success: true });
  });
});

// Get Notifications
app.get('/api/notifications', (req, res) => {
  db.all(`SELECT * FROM notifications ORDER BY id DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const mapped = rows.map(r => ({
      id: r.id,
      borrower_id: r.borrower_id,
      message: r.message,
      type: r.type,
      read: !!r.read,
      created_at: r.created_at
    }));
    res.json(mapped);
  });
});

// Create Notification
app.post('/api/notifications', (req, res) => {
  const { borrower_id, message, type, read } = req.body;
  const sql = `INSERT INTO notifications (borrower_id, message, type, read) VALUES (?, ?, ?, ?)`;
  db.run(sql, [borrower_id, message, type, read ? 1 : 0], function(err) {
    if (err) return res.status(400).json({ error: err.message });
    res.json({
      id: this.lastID,
      borrower_id,
      message,
      type,
      read: !!read,
      created_at: new Date().toISOString()
    });
  });
});

// --- CRON JOB (Automation) ---
// Runs at midnight every day
cron.schedule('0 0 * * *', () => {
  console.log('Running daily interest calculation cron job...');
  const sql = `UPDATE loans SET outstanding_balance = outstanding_balance + daily_due WHERE status = 'Active'`;
  db.run(sql, [], function(err) {
    if (err) {
      console.error('Error calculating daily interest:', err.message);
    } else {
      console.log(`Successfully added daily interest to ${this.changes} active loans.`);
    }
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
