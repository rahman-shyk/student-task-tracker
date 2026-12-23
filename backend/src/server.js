import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import tasksRouter from './routes/tasks.js';

const app = express();
const PORT = process.env.PORT || 5000;

// CORS: allow only the configured frontend origins (comma-separated in CORS_ORIGIN)
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',').map((o) => o.trim()).filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // allow tools without an Origin header (Postman, curl, health checks)
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
}));
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  res.status(200).json({
    name: 'Student Task Tracker API',
    status: 'running',
    endpoints: ['GET /api/items', 'GET /api/items/:id', 'POST /api/items', 'PUT|PATCH /api/items/:id', 'DELETE /api/items/:id'],
  });
});
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

app.use('/api/items', tasksRouter);

// Unknown routes
app.use((req, res) => res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` }));

// Malformed JSON and any other unexpected error
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Request body contains invalid JSON' });
  console.error('Unexpected error:', err);
  return res.status(500).json({ message: 'Internal server error' });
});

// On Vercel the platform runs the exported app; everywhere else (local, Render) we listen on PORT.
if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`Student Task Tracker API listening on port ${PORT}`));
}

export default app;
