// src/index.js
import express from 'express';
import usersRouter from './routes/users.routes.js';
import todosRouter from './routes/todos.routes.js';

const app = express();

// JSON middleware
app.use(express.json());

// Mount routers
app.use('/users', usersRouter);
app.use('/todos', todosRouter);

// Health check (optional)
app.get('/', (req, res) => {
  res.status(200).json({ message: 'API is up' });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});