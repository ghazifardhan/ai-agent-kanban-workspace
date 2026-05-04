const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all boards for a workspace
router.get('/', async (req, res, next) => {
  const { workspace_id } = req.query;
  try {
    let query = 'SELECT * FROM boards';
    const params = [];
    if (workspace_id) {
      query += ' WHERE workspace_id = $1';
      params.push(workspace_id);
    }
    query += ' ORDER BY created_at DESC';
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// Create board
router.post('/', async (req, res, next) => {
  const { workspace_id, name } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO boards (workspace_id, name) VALUES ($1, $2) RETURNING *',
      [workspace_id, name]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// Get board by ID
router.get('/:id', async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM boards WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Board not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
