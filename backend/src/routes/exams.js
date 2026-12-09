import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { auth, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const r = Router();
r.use(auth);
const exam = z.object({
  title: z.string().min(3).max(150), description: z.string().max(500).optional(),
  duration_min: z.number().int().min(1).max(300),
  start_at: z.string().min(10), end_at: z.string().min(10), // 'YYYY-MM-DD HH:mm:ss' server time
  question_count: z.number().int().min(1).max(100),
});

// Admin: schedule an exam with N random questions. User: list scheduled exams + own attempt status.
r.post('/', adminOnly, validate(exam), async (req, res) => {
  const b = req.body; const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const [e] = await c.query('INSERT INTO exams (title,description,duration_min,start_at,end_at,created_by) VALUES (?,?,?,?,?,?)',
      [b.title, b.description || null, b.duration_min, b.start_at, b.end_at, req.user.id]);
    await c.query('INSERT INTO exam_questions (exam_id,question_id) SELECT ?, id FROM questions ORDER BY RAND() LIMIT ?', [e.insertId, b.question_count]);
    await c.commit(); res.status(201).json({ id: e.insertId });
  } catch (err) { await c.rollback(); throw err; } finally { c.release(); }
});

r.get('/', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT e.*, (SELECT COUNT(*) FROM exam_questions WHERE exam_id=e.id) question_count,
            a.id attempt_id, a.score, a.total, a.submitted_at,
            (SELECT COUNT(*) FROM attempts WHERE exam_id=e.id AND submitted_at IS NOT NULL) submissions
     FROM exams e LEFT JOIN attempts a ON a.exam_id=e.id AND a.user_id=? ORDER BY e.start_at DESC`, [req.user.id]);
  res.json(rows);
});
r.delete('/:id', adminOnly, async (req, res) => { await pool.query('DELETE FROM exams WHERE id=?', [req.params.id]); res.json({ ok: true }); });

// User: start (or resume) an exam. Correct answers are never sent.
r.post('/:id/start', async (req, res) => {
  const [[e]] = await pool.query('SELECT * FROM exams WHERE id=?', [req.params.id]);
  if (!e) return res.status(404).json({ error: 'Exam not found' });
  const [[t]] = await pool.query('SELECT NOW() now, ? <= NOW() opened, ? >= NOW() open', [e.start_at, e.end_at]);
  let [[a]] = await pool.query('SELECT * FROM attempts WHERE exam_id=? AND user_id=?', [e.id, req.user.id]);
  if (a?.submitted_at) return res.status(409).json({ error: 'You already submitted this exam' });
  if (!a) {
    if (!t.opened || !t.open) return res.status(403).json({ error: 'Exam is not open right now' });
    const [i] = await pool.query('INSERT INTO attempts (exam_id,user_id,started_at) VALUES (?,?,NOW())', [e.id, req.user.id]);
    [[a]] = await pool.query('SELECT * FROM attempts WHERE id=?', [i.insertId]);
  }
  const [[{ left }]] = await pool.query('SELECT ? * 60 - TIMESTAMPDIFF(SECOND, ?, NOW()) AS `left`', [e.duration_min, a.started_at]);
  const [questions] = await pool.query(
    `SELECT q.id,q.text,q.option_a,q.option_b,q.option_c,q.option_d FROM exam_questions eq JOIN questions q ON q.id=eq.question_id WHERE eq.exam_id=?`, [e.id]);
  res.json({ exam: { id: e.id, title: e.title }, secondsLeft: Math.max(0, left), questions });
});

const submit = z.object({ answers: z.record(z.string(), z.enum(['a', 'b', 'c', 'd'])) });
r.post('/:id/submit', validate(submit), async (req, res) => {
  const [[a]] = await pool.query('SELECT a.*, e.duration_min FROM attempts a JOIN exams e ON e.id=a.exam_id WHERE a.exam_id=? AND a.user_id=?', [req.params.id, req.user.id]);
  if (!a) return res.status(404).json({ error: 'Start the exam first' });
  if (a.submitted_at) return res.status(409).json({ error: 'Already submitted' });
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    const [qs] = await c.query('SELECT q.id, q.correct_option FROM exam_questions eq JOIN questions q ON q.id=eq.question_id WHERE eq.exam_id=?', [a.exam_id]);
    let score = 0; const rows = [];
    for (const q of qs) { const s = req.body.answers[q.id]; if (s) { rows.push([a.id, q.id, s]); if (s === q.correct_option) score++; } }
    if (rows.length) await c.query('INSERT INTO attempt_answers (attempt_id,question_id,selected) VALUES ?', [rows]);
    await c.query('UPDATE attempts SET score=?, total=?, submitted_at=NOW() WHERE id=?', [score, qs.length, a.id]);
    await c.commit(); res.json({ score, total: qs.length });
  } catch (err) { await c.rollback(); throw err; } finally { c.release(); }
});
export default r;
