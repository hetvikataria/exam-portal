import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { pool } from '../db.js';
import { auth, adminOnly } from '../middleware/auth.js';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');
fs.mkdirSync(dir, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({ destination: dir, filename: (_, f, cb) => cb(null, crypto.randomUUID() + '.pdf') }),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_, f, cb) => cb(f.mimetype === 'application/pdf' ? null : new Error('Only PDF files allowed'), f.mimetype === 'application/pdf'),
});

const r = Router();
r.use(auth);
r.get('/', async (req, res) => {
  const [rows] = await pool.query(
    `SELECT m.id,m.title,m.created_at, r.last_read_at FROM materials m LEFT JOIN material_reads r ON r.material_id=m.id AND r.user_id=? ORDER BY m.id DESC`, [req.user.id]);
  res.json(rows);
});
r.post('/', adminOnly, upload.single('file'), async (req, res) => {
  if (!req.file || !req.body.title?.trim()) return res.status(400).json({ error: 'Title and PDF are required' });
  const [i] = await pool.query('INSERT INTO materials (title,file_name,uploaded_by) VALUES (?,?,?)', [req.body.title.trim(), req.file.filename, req.user.id]);
  res.status(201).json({ id: i.insertId });
});
// Files are only served to logged-in users; reading is logged for progress reports.
r.get('/:id/file', async (req, res) => {
  const [[m]] = await pool.query('SELECT file_name FROM materials WHERE id=?', [req.params.id]);
  if (!m) return res.status(404).json({ error: 'Not found' });
  if (req.user.role === 'user') await pool.query('INSERT INTO material_reads (user_id,material_id) VALUES (?,?) ON DUPLICATE KEY UPDATE last_read_at=NOW()', [req.user.id, req.params.id]);
  res.type('application/pdf').sendFile(path.join(dir, m.file_name));
});
r.delete('/:id', adminOnly, async (req, res) => {
  const [[m]] = await pool.query('SELECT file_name FROM materials WHERE id=?', [req.params.id]);
  if (m) { fs.rmSync(path.join(dir, m.file_name), { force: true }); await pool.query('DELETE FROM materials WHERE id=?', [req.params.id]); }
  res.json({ ok: true });
});
export default r;
