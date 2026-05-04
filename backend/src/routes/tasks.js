const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all tasks for a board
router.get('/', async (req, res, next) => {
  const { board_id, status } = req.query;
  try {
    let query = 'SELECT * FROM tasks WHERE board_id = $1';
    const params = [board_id];
    
    if (status) {
      query += ' AND status = $2';
      params.push(status);
    }
    
    query += ' ORDER BY created_at ASC';
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// Create task
router.post('/', async (req, res, next) => {
  const { board_id, title, description, status } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO tasks (board_id, title, description, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [board_id, title, description, status || 'BACKLOG']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// Update task (status and AI logs)
router.patch('/:id', async (req, res, next) => {
  const { status, log_message } = req.body;
  try {
    let result;
    if (log_message) {
      // Append to AI logs
      result = await db.query(
        `UPDATE tasks 
         SET status = COALESCE($1, status), 
             ai_logs = ai_logs || jsonb_build_array(jsonb_build_object('message', $2::text, 'timestamp', CURRENT_TIMESTAMP))
         WHERE id = $3 RETURNING *`,
        [status, log_message, req.params.id]
      );
    } else {
      result = await db.query(
        'UPDATE tasks SET status = COALESCE($1, status) WHERE id = $2 RETURNING *',
        [status, req.params.id]
      );
    }
    
    if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// Delete task
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await db.query('DELETE FROM tasks WHERE id = $1 RETURNING *', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
