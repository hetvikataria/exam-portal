import cron from 'node-cron';
import nodemailer from 'nodemailer';
import { pool } from '../db.js';

export async function buildReport() {
  const [rows] = await pool.query(
    `SELECT u.name,u.email,DATE(u.created_at) joined,
            COUNT(a.id) attempts,
            COALESCE(SUM(a.submitted_at >= NOW() - INTERVAL 7 DAY),0) week_attempts,
            ROUND(AVG(a.score/a.total*100),1) avg_pct,
            (SELECT COUNT(*) FROM material_reads m WHERE m.user_id=u.id) materials_read,
            (SELECT COUNT(*) FROM material_reads m WHERE m.user_id=u.id AND m.last_read_at >= NOW() - INTERVAL 7 DAY) week_reads
     FROM users u LEFT JOIN attempts a ON a.user_id=u.id AND a.submitted_at IS NOT NULL
     WHERE u.role='user' GROUP BY u.id ORDER BY u.name`);
  const tr = rows.map((r) => `<tr>${[r.name, r.email, r.joined, r.attempts, r.week_attempts, r.avg_pct ?? '-', `${r.materials_read} (${r.week_reads} this week)`]
    .map((c) => `<td style="padding:6px 10px;border:1px solid #ddd">${String(c).replace(/</g, '&lt;')}</td>`).join('')}</tr>`).join('');
  const head = ['Name', 'Email', 'Joined', 'Exams taken', 'This week', 'Avg %', 'PDFs read'].map((h) => `<th style="padding:6px 10px;background:#eef;border:1px solid #ddd">${h}</th>`).join('');
  return { count: rows.length, html: `<h2>Weekly learner report</h2><p>${rows.length} users</p><table style="border-collapse:collapse;font:14px sans-serif"><tr>${head}</tr>${tr}</table>` };
}

export async function sendReport() {
  const { count, html } = await buildReport();
  const t = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: +process.env.SMTP_PORT, secure: +process.env.SMTP_PORT === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
  await t.sendMail({ from: process.env.SMTP_USER, to: process.env.ADMIN_EMAIL, subject: `Weekly report: ${count} users`, html });
  return count;
}

export const startWeeklyJob = () =>
  cron.schedule(process.env.REPORT_CRON || '0 8 * * 1', () => sendReport().catch((e) => console.error('Weekly report failed', e.message)));
