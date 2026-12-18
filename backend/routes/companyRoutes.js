const express = require('express');
const pool = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all approved companies (public)
router.get('/', async (req, res) => {
  try {
    const [companies] = await pool.query(
      'SELECT id, name, country, website, description, status, created_at FROM companies WHERE status = ? ORDER BY name ASC',
      ['approved']
    );
    res.json({ companies });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load companies.' });
  }
});

// Get the logged-in recruiter's own company
router.get('/my', verifyToken, requireRole('recruiter'), async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM companies WHERE recruiter_id = ? LIMIT 1',
      [req.user.id]
    );
    res.json({ company: rows[0] || null });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load your company.' });
  }
});

// Create or update the logged-in recruiter's company profile
router.post('/', verifyToken, requireRole('recruiter'), async (req, res) => {
  try {
    const { name, country, website, description } = req.body;

    if (!name || !country) {
      return res.status(400).json({ message: 'Company name and country are required.' });
    }

    const [existing] = await pool.query(
      'SELECT id FROM companies WHERE recruiter_id = ? LIMIT 1',
      [req.user.id]
    );

    if (existing.length > 0) {
      await pool.query(
        'UPDATE companies SET name = ?, country = ?, website = ?, description = ? WHERE id = ?',
        [name, country, website || null, description || null, existing[0].id]
      );
      return res.json({ message: 'Company profile updated successfully.' });
    }

    const [result] = await pool.query(
      'INSERT INTO companies (recruiter_id, name, country, website, description, status) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, name, country, website || null, description || null, 'pending']
    );

    res.status(201).json({
      message: 'Company created and waiting for admin approval.',
      companyId: result.insertId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to save company profile.' });
  }
});

module.exports = router;