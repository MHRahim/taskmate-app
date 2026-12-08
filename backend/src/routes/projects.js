const router = require('express').Router();
const pool = require('../config/db');
const auth = require('../middleware/auth');
router.use(auth);

async function getProject(projectId, userId) {
  const [p] = await pool.query(
    `SELECT p.* FROM projects p JOIN project_members pm ON p.id=pm.project_id WHERE p.id=? AND pm.user_id=?`, [projectId, userId]);
  if (!p.length) return null;
  const [members] = await pool.query(
    `SELECT u.id,u.first_name,u.last_name,u.nickname,u.email FROM users u JOIN project_members pm ON u.id=pm.user_id WHERE pm.project_id=?`, [projectId]);
  const [tasks] = await pool.query(
    `SELECT pt.*, u.nickname AS assignee_nickname FROM project_tasks pt LEFT JOIN users u ON pt.assignee_id=u.id WHERE pt.project_id=? ORDER BY pt.id ASC`, [projectId]);
  return { ...p[0], members, tasks };
}

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.* FROM projects p JOIN project_members pm ON p.id=pm.project_id WHERE pm.user_id=? ORDER BY p.due_date ASC`, [req.user.id]);
    const out = [];
    for (const p of rows) out.push(await getProject(p.id, req.user.id));
    res.json(out);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { title, description, due_date, lecturer, member_ids } = req.body;
    await conn.beginTransaction();
    const [r] = await conn.query('INSERT INTO projects (title,description,due_date,lecturer) VALUES (?,?,?,?)',
      [title, description || '', due_date || null, lecturer || '']);
    const pid = r.insertId;
    const ids = Array.from(new Set([req.user.id, ...(member_ids || [])]));
    for (const uid of ids) await conn.query('INSERT IGNORE INTO project_members (project_id,user_id) VALUES (?,?)', [pid, uid]);
    await conn.commit();
    res.status(201).json(await getProject(pid, req.user.id));
  } catch (e) { await conn.rollback(); res.status(500).json({ message: e.message }); }
  finally { conn.release(); }
});

router.put('/:id', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { title, description, due_date, lecturer, member_ids } = req.body;
    const existing = await getProject(req.params.id, req.user.id);
    if (!existing) return res.status(404).json({ message: 'Not found' });
    await conn.beginTransaction();
    await conn.query('UPDATE projects SET title=?,description=?,due_date=?,lecturer=? WHERE id=?',
      [title, description || '', due_date || null, lecturer || '', req.params.id]);
    if (Array.isArray(member_ids)) {
      await conn.query('DELETE FROM project_members WHERE project_id=?', [req.params.id]);
      const ids = Array.from(new Set([req.user.id, ...member_ids]));
      for (const uid of ids) await conn.query('INSERT IGNORE INTO project_members (project_id,user_id) VALUES (?,?)', [req.params.id, uid]);
    }
    await conn.commit();
    res.json(await getProject(req.params.id, req.user.id));
  } catch (e) { await conn.rollback(); res.status(500).json({ message: e.message }); }
  finally { conn.release(); }
});

router.delete('/:id', async (req, res) => {
  try {
    const existing = await getProject(req.params.id, req.user.id);
    if (!existing) return res.status(404).json({ message: 'Not found' });
    await pool.query('DELETE FROM projects WHERE id=?', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/:id/tasks', async (req, res) => {
  try {
    const p = await getProject(req.params.id, req.user.id);
    if (!p) return res.status(404).json({ message: 'Not found' });
    const { task_title, status, assignee_id, due_date } = req.body;
    await pool.query('INSERT INTO project_tasks (project_id,assignee_id,task_title,status,due_date) VALUES (?,?,?,?,?)',
      [req.params.id, assignee_id || null, task_title, status || 'todo', due_date || null]);
    res.status(201).json(await getProject(req.params.id, req.user.id));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.put('/:id/tasks/:taskId', async (req, res) => {
  try {
    const p = await getProject(req.params.id, req.user.id);
    if (!p) return res.status(404).json({ message: 'Not found' });
    const { task_title, status, assignee_id, due_date } = req.body;
    const [cur] = await pool.query('SELECT * FROM project_tasks WHERE id=? AND project_id=?', [req.params.taskId, req.params.id]);
    if (!cur.length) return res.status(404).json({ message: 'Task not found' });
    const t = cur[0];
    await pool.query('UPDATE project_tasks SET task_title=?,status=?,assignee_id=?,due_date=? WHERE id=? AND project_id=?',
      [task_title ?? t.task_title, status ?? t.status, assignee_id ?? t.assignee_id, due_date ?? t.due_date, req.params.taskId, req.params.id]);
    res.json(await getProject(req.params.id, req.user.id));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.delete('/:id/tasks/:taskId', async (req, res) => {
  try {
    await pool.query('DELETE FROM project_tasks WHERE id=? AND project_id=?', [req.params.taskId, req.params.id]);
    res.json(await getProject(req.params.id, req.user.id));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/users/all', async (req, res) => {
  try { const [rows] = await pool.query('SELECT id,first_name,last_name,nickname,email FROM users ORDER BY nickname'); res.json(rows); }
  catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
