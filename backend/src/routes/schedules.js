const router = require('express').Router();
const pool = require('../config/db');
const auth = require('../middleware/auth');
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM schedules WHERE user_id=? ORDER BY FIELD(day,"Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"), time_start', [req.user.id]);
    res.json(rows);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/', async (req, res) => {
  try {
    const { course, day, time_start, time_end, room, lecturer } = req.body;
    const [r] = await pool.query('INSERT INTO schedules (user_id,course,day,time_start,time_end,room,lecturer) VALUES (?,?,?,?,?,?,?)',
      [req.user.id, course, day, time_start, time_end, room, lecturer]);
    const [rows] = await pool.query('SELECT * FROM schedules WHERE id=?', [r.insertId]);
    res.status(201).json(rows[0]);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const { course, day, time_start, time_end, room, lecturer } = req.body;
    await pool.query('UPDATE schedules SET course=?,day=?,time_start=?,time_end=?,room=?,lecturer=? WHERE id=? AND user_id=?',
      [course, day, time_start, time_end, room, lecturer, req.params.id, req.user.id]);
    const [rows] = await pool.query('SELECT * FROM schedules WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM schedules WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
