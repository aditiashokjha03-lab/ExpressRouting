// src/routes/todos.routes.js
import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { readDB, writeDB } from '../utils/db.js';

const router = Router();

// GET /todos - list all todos
router.get('/', (req, res) => {
  const db = readDB();
  return res.status(200).json(db.todos);
});

// GET /todos/:todoId - get single todo
router.get('/:todoId', (req, res) => {
  const { todoId } = req.params;
  const db = readDB();
  const todo = db.todos.find(t => t.todoId === todoId);
  if (!todo) return res.status(404).json({ error: 'Todo not found' });
  return res.status(200).json(todo);
});

// POST /todos/add - create todo
router.post('/add', (req, res) => {
  const { title, completed = false, userId } = req.body;

  if (!title) return res.status(400).json({ error: 'title is required' });

  const db = readDB();

  // Optional: validate userId if provided
  if (userId) {
    const userExists = db.users.some(u => u.userId === userId);
    if (!userExists) return res.status(400).json({ error: 'Invalid userId' });
  }

  const newTodo = {
    todoId: uuidv4(),
    title,
    completed: Boolean(completed),
    userId: userId || null,
    createdAt: new Date().toISOString()
  };

  db.todos.push(newTodo);
  writeDB(db);

  return res.status(201).json(newTodo);
});

// PUT /todos/update/:todoId - update todo
router.put('/update/:todoId', (req, res) => {
  const { todoId } = req.params;
  const { title, completed, userId } = req.body;

  const db = readDB();
  const idx = db.todos.findIndex(t => t.todoId === todoId);
  if (idx === -1) return res.status(404).json({ error: 'Todo not found' });

  // Optional: validate userId if provided
  if (userId) {
    const userExists = db.users.some(u => u.userId === userId);
    if (!userExists) return res.status(400).json({ error: 'Invalid userId' });
  }

  db.todos[idx] = {
    ...db.todos[idx],
    ...(title !== undefined && { title }),
    ...(completed !== undefined && { completed: Boolean(completed) }),
    ...(userId !== undefined && { userId }),
    updatedAt: new Date().toISOString()
  };

  writeDB(db);
  return res.status(200).json(db.todos[idx]);
});

// DELETE /todos/delete/:todoId - delete todo
router.delete('/delete/:todoId', (req, res) => {
  const { todoId } = req.params;
  const db = readDB();
  const exists = db.todos.some(t => t.todoId === todoId);
  if (!exists) return res.status(404).json({ error: 'Todo not found' });

  db.todos = db.todos.filter(t => t.todoId !== todoId);
  writeDB(db);

  return res.status(200).json({ message: 'Todo deleted', todoId });
});

export default router;