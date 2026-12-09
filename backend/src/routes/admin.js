import { Router } from 'express';
import { pool } from '../db.js';
import { auth, adminOnly } from '../middleware/auth.js';
import { sendReport } from '../jobs/weeklyReport.js';

const r = Router();
r.use(auth, adminOnly);
r.get('/stats', async (_, res) => {
  const [[s]] = await pool.query(`SELECT (SELECT COUNT(*) FROM users WHERE role='user') users, (SELECT COUNT(*) FROM questions) questions,
    (SELECT COUNT(*) FROM exams) exams, (SELECT COUNT(*) FROM materials) materials`);
  res.json(s);
});
r.get('/users', async (_, res) => {
  const [rows] = await pool.query(`SELECT u.id,u.name,u.email,u.created_at, COUNT(a.id) attempts, ROUND(AVG(a.score/a.total*100),1) avg_pct,
    (SELECT COUNT(*) FROM material_reads m WHERE m.user_id=u.id) materials_read
    FROM users u LEFT JOIN attempts a ON a.user_id=u.id AND a.submitted_at IS NOT NULL WHERE u.role='user' GROUP BY u.id ORDER BY u.id DESC`);
  res.json(rows);
});
r.post('/send-report', async (_, res) => res.json({ sent: await sendReport() }));
export default r;
