const express = require('express');
const pool = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Protect all admin routes with token and admin role verification
router.use(verifyToken, requireRole('admin'));

// Get all companies (optional status filter: pending, approved, rejected)
router.get('/companies', async (req, res) => {
  try {
    const { status } = req.query;

    let query = `
      SELECT c.*, u.name AS recruiter_name, u.email AS recruiter_email
      FROM companies c
      JOIN users u ON c.recruiter_id = u.id
    `;
    const params = [];

    if (status && ['pending', 'approved', 'rejected'].includes(status)) {
      query += ' WHERE c.status = ?';
      params.push(status);
    }

    query += ' ORDER BY c.created_at DESC';

    const [companies] = await pool.query(query, params);
    res.json({ companies });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load companies.' });
  }
});

// Approve or reject a company
router.patch('/companies/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected.' });
    }

    const [result] = await pool.query(
      'UPDATE companies SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Company not found.' });
    }

    res.json({ message: `Company ${status} successfully.` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update company status.' });
  }
});

module.exports = router;