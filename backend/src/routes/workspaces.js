const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all workspaces
router.get('/', async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM workspaces ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// Create workspace
router.post('/', async (req, res, next) => {
  const { name, description } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO workspaces (name, description) VALUES ($1, $2) RETURNING *',
      [name, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// Get workspace by ID
router.get('/:id', async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM workspaces WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Workspace not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// Get all workspaces with their boards
router.get('/full/all', async (req, res, next) => {
  try {
    const result = await db.query(`
      SELECT w.*, 
      (SELECT json_agg(b.*) FROM boards b WHERE b.workspace_id = w.id) as boards 
      FROM workspaces w 
      ORDER BY w.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
