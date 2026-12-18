const express = require('express');
const pool = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get all jobs with search, filters, and pagination (public)
router.get('/', async (req, res) => {
  try {
    const { search, type, city, skill, page = 1, limit = 6 } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 6));
    const offset = (pageNum - 1) * limitNum;

    const conditions = ['c.status = ?'];
    const params = ['approved'];

    if (search) {
      conditions.push('(j.title LIKE ? OR j.description LIKE ? OR c.name LIKE ?)');
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    if (type && ['job', 'internship'].includes(type)) {
      conditions.push('j.type = ?');
      params.push(type);
    }

    if (city) {
      conditions.push('j.city LIKE ?');
      params.push(`%${city}%`);
    }

    if (skill) {
      conditions.push(
        'EXISTS (SELECT 1 FROM job_skills js JOIN skills s ON js.skill_id = s.id WHERE js.job_id = j.id AND s.id = ?)'
      );
      params.push(skill);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    const [[countRow]] = await pool.query(
      `SELECT COUNT(*) AS total FROM jobs j JOIN companies c ON j.company_id = c.id ${whereClause}`,
      params
    );

    const [jobs] = await pool.query(
      `SELECT j.*, c.name AS company_name, c.country AS company_country,
              GROUP_CONCAT(s.name ORDER BY s.name SEPARATOR ', ') AS skills
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       LEFT JOIN job_skills js ON j.id = js.job_id
       LEFT JOIN skills s ON js.skill_id = s.id
       ${whereClause}
       GROUP BY j.id
       ORDER BY j.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limitNum, offset]
    );

    res.json({
      jobs,
      pagination: {
        total: countRow.total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(countRow.total / limitNum),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load jobs.' });
  }
});

// Get logged-in recruiter's own posted jobs (must be above /:id)
router.get('/my', verifyToken, requireRole('recruiter'), async (req, res) => {
  try {
    const [jobs] = await pool.query(
      `SELECT j.*, c.name AS company_name, c.status AS company_status,
              GROUP_CONCAT(s.name ORDER BY s.name SEPARATOR ', ') AS skills,
              (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) AS applicant_count
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       LEFT JOIN job_skills js ON j.id = js.job_id
       LEFT JOIN skills s ON js.skill_id = s.id
       WHERE j.recruiter_id = ?
       GROUP BY j.id
       ORDER BY j.created_at DESC`,
      [req.user.id]
    );
    res.json({ jobs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load your jobs.' });
  }
});

// Get single job details (public)
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT j.*, c.name AS company_name, c.country AS company_country,
              c.website AS company_website, c.description AS company_description
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       WHERE j.id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Job not found.' });
    }

    const [skills] = await pool.query(
      `SELECT s.id, s.name
       FROM job_skills js
       JOIN skills s ON js.skill_id = s.id
       WHERE js.job_id = ?
       ORDER BY s.name ASC`,
      [req.params.id]
    );

    res.json({ job: { ...rows[0], skills } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to load job details.' });
  }
});

// Create a new job or internship (recruiter with approved company)
router.post('/', verifyToken, requireRole('recruiter'), async (req, res) => {
  try {
    const {
      title,
      type,
      city,
      country,
      salary_min,
      salary_max,
      description,
      deadline,
      skillIds = [],
    } = req.body;

    if (!title || !city || !description || !deadline) {
      return res.status(400).json({
        message: 'Title, city, description, and deadline are required.',
      });
    }

    // Verify recruiter has an approved company
    const [companies] = await pool.query(
      'SELECT id, status FROM companies WHERE recruiter_id = ? LIMIT 1',
      [req.user.id]
    );

    if (companies.length === 0) {
      return res.status(400).json({ message: 'Please create a company profile first.' });
    }
    if (companies[0].status !== 'approved') {
      return res.status(403).json({
        message: 'Your company must be approved by an admin before posting jobs.',
      });
    }

    const jobType = type === 'internship' ? 'internship' : 'job';

    const [result] = await pool.query(
      `INSERT INTO jobs (company_id, recruiter_id, title, type, city, country, salary_min, salary_max, description, deadline)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        companies[0].id,
        req.user.id,
        title,
        jobType,
        city,
        country || 'Pakistan',
        salary_min || null,
        salary_max || null,
        description,
        deadline,
      ]
    );

    const jobId = result.insertId;

    // Link selected skills to the job
    if (Array.isArray(skillIds) && skillIds.length > 0) {
      for (const skillId of skillIds) {
        await pool.query(
          'INSERT IGNORE INTO job_skills (job_id, skill_id) VALUES (?, ?)',
          [jobId, skillId]
        );
      }
    }

    res.status(201).json({ message: 'Job posted successfully.', jobId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create job.' });
  }
});

// Update an existing job (owner recruiter only)
router.put('/:id', verifyToken, requireRole('recruiter'), async (req, res) => {
  try {
    const {
      title,
      type,
      city,
      country,
      salary_min,
      salary_max,
      description,
      deadline,
      skillIds,
    } = req.body;

    const [existing] = await pool.query(
      'SELECT id FROM jobs WHERE id = ? AND recruiter_id = ?',
      [req.params.id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Job not found or access denied.' });
    }

    const jobType = type === 'internship' ? 'internship' : 'job';

    await pool.query(
      `UPDATE jobs
       SET title = ?, type = ?, city = ?, country = ?, salary_min = ?, salary_max = ?, description = ?, deadline = ?
       WHERE id = ? AND recruiter_id = ?`,
      [
        title,
        jobType,
        city,
        country || 'Pakistan',
        salary_min || null,
        salary_max || null,
        description,
        deadline,
        req.params.id,
        req.user.id,
      ]
    );

    if (Array.isArray(skillIds)) {
      await pool.query('DELETE FROM job_skills WHERE job_id = ?', [req.params.id]);
      for (const skillId of skillIds) {
        await pool.query(
          'INSERT IGNORE INTO job_skills (job_id, skill_id) VALUES (?, ?)',
          [req.params.id, skillId]
        );
      }
    }

    res.json({ message: 'Job updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to update job.' });
  }
});

// Delete a job (owner recruiter only)
router.delete('/:id', verifyToken, requireRole('recruiter'), async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM jobs WHERE id = ? AND recruiter_id = ?',
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Job not found or access denied.' });
    }

    res.json({ message: 'Job deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to delete job.' });
  }
});

module.exports = router;