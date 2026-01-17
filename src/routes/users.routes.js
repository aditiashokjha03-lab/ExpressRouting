// src/routes/users.routes.js
import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { readDB, writeDB } from '../utils/db.js';

const router = Router();

// GET /users - list all users
router.get('/', (req, res) => {
  const db = readDB();
  return res.status(200).json(db.users);
});

// GET /users/:userId - get single user
router.get('/:userId', (req, res) => {
  const { userId } = req.params;
  const db = readDB();
  const user = db.users.find(u => u.userId === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.status(200).json(user);
});

// POST /users/add - create user
router.post('/add', (req, res) => {
  const { name, email } = req.body;

  // Basic validation
  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required' });
  }

  const db = readDB();

  // Unique email check (optional but good practice)
  const exists = db.users.some(u => u.email === email);
  if (exists) return res.status(409).json({ error: 'Email already exists' });

  const newUser = {
    userId: uuidv4(),
    name,
    email,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  writeDB(db);

  return res.status(201).json(newUser);
});

// PUT /users/update/:userId - update user
router.put('/update/:userId', (req, res) => {
  const { userId } = req.params;
  const { name, email } = req.body;

  const db = readDB();
  const idx = db.users.findIndex(u => u.userId === userId);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });

  // Optional: prevent email collision
  if (email) {
    const collision = db.users.some(u => u.email === email && u.userId !== userId);
    if (collision) return res.status(409).json({ error: 'Email already in use' });
  }

  db.users[idx] = {
    ...db.users[idx],
    ...(name && { name }),
    ...(email && { email }),
    updatedAt: new Date().toISOString()
  };

  writeDB(db);
  return res.status(200).json(db.users[idx]);
});

// DELETE /users/delete/:userId - delete user
router.delete('/delete/:userId', (req, res) => {
  const { userId } = req.params;
  const db = readDB();
  const exists = db.users.some(u => u.userId === userId);
  if (!exists) return res.status(404).json({ error: 'User not found' });

  db.users = db.users.filter(u => u.userId !== userId);
  writeDB(db);

  return res.status(200).json({ message: 'User deleted', userId });
});

export default router;