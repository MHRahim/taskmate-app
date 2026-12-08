const router = require('express').Router();
const pool = require('../config/db');
const auth = require('../middleware/auth');
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM todos WHERE user_id=? ORDER BY is_completed ASC, due_date ASC, id DESC', [req.user.id]);
    res.json(rows);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { task_name, category, due_date } = req.body;
    const [r] = await pool.query('INSERT INTO todos (user_id,task_name,category,due_date) VALUES (?,?,?,?)',
      [req.user.id, task_name, category || 'Personal', due_date || null]);
    const [rows] = await pool.query('SELECT * FROM todos WHERE id=?', [r.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const { task_name, category, due_date, is_completed } = req.body;
    const [cur] = await pool.query('SELECT * FROM todos WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    if (!cur.length) return res.status(404).json({ message: 'Not found' });
    const t = cur[0];
    await pool.query('UPDATE todos SET task_name=?,category=?,due_date=?,is_completed=? WHERE id=? AND user_id=?', [
      task_name ?? t.task_name, category ?? t.category, due_date ?? t.due_date,
      typeof is_completed === 'boolean' ? is_completed : t.is_completed, req.params.id, req.user.id
    ]);
    const [rows] = await pool.query('SELECT * FROM todos WHERE id=?', [req.params.id]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.patch('/:id/toggle', async (req, res) => {
  try {
    await pool.query('UPDATE todos SET is_completed = NOT is_completed WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    const [rows] = await pool.query('SELECT * FROM todos WHERE id=?', [req.params.id]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM todos WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
