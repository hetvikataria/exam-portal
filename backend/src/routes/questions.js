import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { auth, adminOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const r = Router();
r.use(auth, adminOnly);
const q = z.object({
  topic: z.string().max(80).default('General'), text: z.string().min(3).max(500),
  option_a: z.string().min(1).max(200), option_b: z.string().min(1).max(200),
  option_c: z.string().min(1).max(200), option_d: z.string().min(1).max(200),
  correct_option: z.enum(['a', 'b', 'c', 'd']),
});

r.get('/', async (req, res) => {
  const page = Math.max(1, +req.query.page || 1), limit = Math.min(50, +req.query.limit || 10);
  const s = `%${req.query.search || ''}%`;
  const [rows] = await pool.query('SELECT * FROM questions WHERE text LIKE ? OR topic LIKE ? ORDER BY id DESC LIMIT ? OFFSET ?', [s, s, limit, (page - 1) * limit]);
  const [[{ total }]] = await pool.query('SELECT COUNT(*) total FROM questions WHERE text LIKE ? OR topic LIKE ?', [s, s]);
  res.json({ rows, total, page, pages: Math.ceil(total / limit) });
});
r.post('/', validate(q), async (req, res) => {
  const b = req.body;
  const [ins] = await pool.query('INSERT INTO questions (topic,text,option_a,option_b,option_c,option_d,correct_option,created_by) VALUES (?,?,?,?,?,?,?,?)',
    [b.topic, b.text, b.option_a, b.option_b, b.option_c, b.option_d, b.correct_option, req.user.id]);
  res.status(201).json({ id: ins.insertId });
});
r.delete('/:id', async (req, res) => { await pool.query('DELETE FROM questions WHERE id=?', [req.params.id]); res.json({ ok: true }); });
export default r;
