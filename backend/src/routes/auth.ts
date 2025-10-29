import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

const router = Router();

router.post('/register', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ success: false, error: 'Missing credentials' });
  try {
    const existing = await (prisma as any).user.findUnique({ where: { username } });
    if (existing) return res.status(409).json({ success: false, error: 'Username already exists' });
    await (prisma as any).user.create({ data: { username, password } });
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ success: false, error: 'Missing credentials' });
  try {
    const user = await (prisma as any).user.findUnique({ where: { username } });
    if (!user) return res.status(401).json({ success: false, error: 'Invalid credentials' });
    if (user.password !== password) return res.status(401).json({ success: false, error: 'Invalid credentials' });
    const secret = process.env.JWT_SECRET || 'dev-secret';
    const token = jwt.sign({ sub: user.id, username: user.username }, secret, { expiresIn: '12h' });
    res.json({ success: true, token });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Login failed' });
  }
});

router.get('/me', (req, res) => {
  res.json({ success: true });
});

export default router;


