const express = require('express');
const pool = require('../db');

const router = express.Router();

function validateRegistration(data) {
  const { student_id, student_name, email, event_name, event_category } = data;
  if (![student_id, student_name, email, event_name, event_category].every(
    value => typeof value === 'string' && value.trim() !== ''
  )) {
    return 'All fields are required';
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email.trim())) return 'Enter a valid email address';
  return null;
}

// GET all registrations; optional event filter
router.get('/', async (req, res) => {
  try {
    const event = req.query.event;
    let sql = 'SELECT * FROM registrations';
    let params = [];

    if (event) {
      sql += ' WHERE event_name = ?';
      params.push(event);
    }

    sql += ' ORDER BY id DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not fetch registrations' });
  }
});

// GET one registration
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM registrations WHERE id = ?', [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Registration not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not fetch registration' });
  }
});

// CREATE registration
router.post('/', async (req, res) => {
  const validationError = validateRegistration(req.body);
  if (validationError) return res.status(400).json({ message: validationError });

  const { student_id, student_name, email, event_name, event_category } = req.body;

  try {
    const [result] = await pool.query(
      `INSERT INTO registrations
       (student_id, student_name, email, event_name, event_category)
       VALUES (?, ?, ?, ?, ?)`,
      [student_id.trim(), student_name.trim(), email.trim(), event_name.trim(), event_category.trim()]
    );

    const [rows] = await pool.query(
      'SELECT * FROM registrations WHERE id = ?', [result.insertId]
    );
    res.status(201).json({ message: 'Registration created successfully', registration: rows[0] });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'This student is already registered for this event' });
    }
    console.error(error);
    res.status(500).json({ message: 'Could not create registration' });
  }
});

// UPDATE registration
router.put('/:id', async (req, res) => {
  const validationError = validateRegistration(req.body);
  if (validationError) return res.status(400).json({ message: validationError });

  const { student_id, student_name, email, event_name, event_category } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE registrations
       SET student_id = ?, student_name = ?, email = ?, event_name = ?, event_category = ?
       WHERE id = ?`,
      [student_id.trim(), student_name.trim(), email.trim(), event_name.trim(), event_category.trim(), req.params.id]
    );

    if (result.affectedRows === 0) {
      const [existing] = await pool.query('SELECT id FROM registrations WHERE id = ?', [req.params.id]);
      if (existing.length === 0) {
        return res.status(404).json({ message: 'Registration not found' });
      }
    }

    const [rows] = await pool.query('SELECT * FROM registrations WHERE id = ?', [req.params.id]);
    res.json({ message: 'Registration updated successfully', registration: rows[0] });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'This student is already registered for this event' });
    }
    console.error(error);
    res.status(500).json({ message: 'Could not update registration' });
  }
});

// DELETE registration
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM registrations WHERE id = ?', [req.params.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Registration not found' });
    }
    res.json({ message: 'Registration deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not delete registration' });
  }
});

module.exports = router;
