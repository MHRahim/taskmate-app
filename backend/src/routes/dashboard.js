const router = require('express').Router();
const pool = require('../config/db');
const auth = require('../middleware/auth');
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const uid = req.user.id;
    const [[user]] = await pool.query('SELECT id,first_name,last_name,nickname,email,prodi,exam_start_date FROM users WHERE id=?', [uid]);
    const [todos] = await pool.query('SELECT * FROM todos WHERE user_id=? ORDER BY is_completed ASC, due_date ASC LIMIT 10', [uid]);
    const [schedules] = await pool.query('SELECT * FROM schedules WHERE user_id=? ORDER BY FIELD(day,"Senin","Selasa","Rabu","Kamis","Jumat","Sabtu","Minggu"), time_start', [uid]);
    const [assignments] = await pool.query("SELECT * FROM assignments WHERE user_id=? AND status!='completed' ORDER BY due_date ASC LIMIT 6", [uid]);
    const [projects] = await pool.query(
      `SELECT p.* FROM projects p JOIN project_members pm ON p.id=pm.project_id WHERE pm.user_id=? ORDER BY p.due_date ASC LIMIT 6`, [uid]);
    for (const p of projects) {
      const [members] = await pool.query('SELECT u.id,u.nickname FROM users u JOIN project_members pm ON u.id=pm.user_id WHERE pm.project_id=?', [p.id]);
      p.members = members;
    }
    res.json({ user, todos, schedules, assignments, projects });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
