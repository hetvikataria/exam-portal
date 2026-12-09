import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { pool } from './db.js';
import { auth } from './middleware/auth.js';
import authR from './routes/auth.js';
import questions from './routes/questions.js';
import exams from './routes/exams.js';
import materials from './routes/materials.js';
import admin from './routes/admin.js';

const app = express();
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: '100kb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60_000, limit: 50 }), authR);
app.use('/api/questions', questions);
app.use('/api/exams', exams);
app.use('/api/materials', materials);
app.use('/api/admin', admin);

// Current user's results + progress
app.get('/api/me/results', auth, async (req, res) => {
  const [rows] = await pool.query(`SELECT e.title,a.score,a.total,a.submitted_at FROM attempts a JOIN exams e ON e.id=a.exam_id
    WHERE a.user_id=? AND a.submitted_at IS NOT NULL ORDER BY a.submitted_at DESC`, [req.user.id]);
  res.json(rows);
});
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.code === 'ER_DUP_ENTRY' ? 'Already exists' : err.message || 'Server error' });
});
export default app;
