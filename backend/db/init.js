// Creates tables + seeds admin and 100 sample questions. Run: npm run db:init
import 'dotenv/config';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';

// const conn = await mysql.createConnection({
//   host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, multipleStatements: true,
// });

const conn = await mysql.createConnection({
  host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  multipleStatements: true, allowPublicKeyRetrieval: true,
});
const schema = fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8')
  .replaceAll('exam_portal', process.env.DB_NAME || 'exam_portal');
await conn.query(schema);

const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
await conn.query(
  `INSERT IGNORE INTO users (name,email,password_hash,role) VALUES ('Admin',?,?, 'admin')`,
  [process.env.ADMIN_EMAIL, hash]);

const [[{ n }]] = await conn.query('SELECT COUNT(*) n FROM questions');
if (n === 0) {
  const rows = [];
  const L = ['a', 'b', 'c', 'd'];
  for (let i = 1; i <= 100; i++) {
    const a = 2 + (i % 12), b = 3 + ((i * 7) % 11);
    const add = i % 2 === 0;
    const ans = add ? a + b : a * b;
    const wrong = [ans + 1, ans - 2, ans + 5].map((x) => Math.abs(x));
    const opts = [ans, ...wrong];
    const k = i % 4;
    [opts[0], opts[k]] = [opts[k], opts[0]];
    rows.push([add ? 'Addition' : 'Multiplication', `Q${i}. What is ${a} ${add ? '+' : '×'} ${b}?`, ...opts, L[k]]);
  }
  await conn.query('INSERT INTO questions (topic,text,option_a,option_b,option_c,option_d,correct_option) VALUES ?', [rows]);
  console.log('Seeded 100 questions');
}
console.log(`Done. Admin: ${process.env.ADMIN_EMAIL}`);
await conn.end();
