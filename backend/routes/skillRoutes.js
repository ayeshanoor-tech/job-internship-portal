const express = require('express');
const pool = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all skills (public)
router.get('/', async (req, res) => {
  try {
    const [skills] = await pool.query('SELECT id, name FROM skills ORDER BY name ASC');
    res.json({ skills });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load skills.' });
  }
});

// Add a new skill (recruiter or admin only)
router.post('/', verifyToken, requireRole('recruiter', 'admin'), async (req, res) => {
  try {
    const name = req.body.name?.trim();
    if (!name) {
      return res.status(400).json({ message: 'Skill name is required.' });
    }

    const [existing] = await pool.query('SELECT id, name FROM skills WHERE name = ?', [name]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Skill already exists.' });
    }

    const [result] = await pool.query('INSERT INTO skills (name) VALUES (?)', [name]);
    res.status(201).json({ skill: { id: result.insertId, name } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to add skill.' });
  }
});

module.exports = router;