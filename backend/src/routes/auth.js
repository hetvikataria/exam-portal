import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { pool } from '../db.js';
import { sign, auth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const r = Router();
const signup = z.object({ name: z.string().min(2).max(100), email: z.string().email(), password: z.string().min(8).max(72) });
const login = z.object({ email: z.string().email(), password: z.string().min(1) });

r.post('/signup', validate(signup), async (req, res) => {
  const { name, email, password } = req.body;
  const [[ex]] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
  if (ex) return res.status(409).json({ error: 'Email already registered' });
  const [ins] = await pool.query('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)', [name, email, await bcrypt.hash(password, 10)]);
  const user = { id: ins.insertId, name, role: 'user' };
  res.status(201).json({ token: sign(user), user });
});

r.post('/login', validate(login), async (req, res) => {
  const [[u]] = await pool.query('SELECT * FROM users WHERE email=?', [req.body.email]);
  if (!u || !(await bcrypt.compare(req.body.password, u.password_hash))) return res.status(401).json({ error: 'Wrong email or password' });
  const user = { id: u.id, name: u.name, role: u.role };
  res.json({ token: sign(user), user });
});

r.get('/me', auth, (req, res) => res.json({ user: req.user }));
export default r;
