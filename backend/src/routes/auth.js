const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const auth = require('../middleware/auth');

router.post('/register', async (req, res) => {
  try {
    const { first_name, last_name, nickname, email, password, prodi, exam_start_date } = req.body;
    if (!first_name || !last_name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    const [exists] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
    if (exists.length) return res.status(409).json({ message: 'Email already registered' });
    const hash = await bcrypt.hash(password, 10);
    const [r] = await pool.query(
      'INSERT INTO users (first_name,last_name,nickname,email,password,prodi,exam_start_date) VALUES (?,?,?,?,?,?,?)',
      [first_name, last_name, nickname || first_name, email, hash, prodi || null, exam_start_date || null]
    );
    const token = jwt.sign({ id: r.insertId, email }, process.env.JWT_SECRET || 'taskmate-secret', { expiresIn: '7d' });
    res.json({ token, user: { id: r.insertId, first_name, last_name, nickname: nickname || first_name, email, prodi, exam_start_date } });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.query('SELECT * FROM users WHERE email=?', [email]);
    if (!rows.length) return res.status(401).json({ message: 'Incorrect email or password' });
    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: 'Incorrect email or password' });
    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET || 'taskmate-secret', { expiresIn: '7d' });
    delete user.password;
    res.json({ token, user });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/me', auth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id,first_name,last_name,nickname,email,prodi,exam_start_date,created_at FROM users WHERE id=?', [req.user.id]);
    if (!rows.length) return res.status(404).json({ message: 'Not found' });
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.put('/me', auth, async (req, res) => {
  try {
    const { first_name, last_name, nickname, prodi, exam_start_date } = req.body;
    await pool.query('UPDATE users SET first_name=?,last_name=?,nickname=?,prodi=?,exam_start_date=? WHERE id=?',
      [first_name, last_name, nickname, prodi, exam_start_date || null, req.user.id]);
    const [rows] = await pool.query('SELECT id,first_name,last_name,nickname,email,prodi,exam_start_date,created_at FROM users WHERE id=?', [req.user.id]);
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
