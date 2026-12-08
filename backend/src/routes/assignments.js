const router = require('express').Router();
const pool = require('../config/db');
const auth = require('../middleware/auth');
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    let sql = 'SELECT * FROM assignments WHERE user_id=?';
    const params = [req.user.id];
    if (status) { sql += ' AND status=?'; params.push(status); }
    sql += ' ORDER BY due_date ASC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { course, title, due_date, notes, status } = req.body;
    const [r] = await pool.query('INSERT INTO assignments (user_id,course,title,due_date,notes,status) VALUES (?,?,?,?,?,?)',
      [req.user.id, course, title, due_date, notes || '', status || 'pending']);
    const [rows] = await pool.query('SELECT * FROM assignments WHERE id=?', [r.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const { course, title, due_date, notes, status } = req.body;
    await pool.query('UPDATE assignments SET course=?,title=?,due_date=?,notes=?,status=? WHERE id=? AND user_id=?',
      [course, title, due_date, notes || '', status || 'pending', req.params.id, req.user.id]);
    const [rows] = await pool.query('SELECT * FROM assignments WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM assignments WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
