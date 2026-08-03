const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const courseRoutes = require('./routes/courseRoutes');
const authRoutes = require('./routes/authRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');
const logger = require('./middlewares/logger');
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();

// ─── Security & utility middleware ────────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting — 200 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api', limiter);

app.use(express.json({ limit: '10kb' }));
app.use(logger);

// ─── Serve frontend static files ──────────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'frontend')));

// ─── API health check ─────────────────────────────────────────────────────────
app.get('/api', (req, res) => {
  res.json({
    message: 'Welcome to the StudyStack API v2',
    version: '2.0.0',
    endpoints: {
      auth:        '/api/auth  (POST /register, POST /login)',
      users:       '/api/users (GET, GET/:id, PUT/:id, DELETE/:id)',
      courses:     '/api/courses',
      enrollments: '/api/enrollments'
    }
  });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/users',       authRoutes);
app.use('/api/courses',     courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);

// ─── API 404 ──────────────────────────────────────────────────────────────────
app.use('/api/{*path}', (req, res) => {
  res.status(404).json({ error: `API route not found: ${req.originalUrl}` });
});

// ─── Frontend SPA catch-all ───────────────────────────────────────────────────
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// ─── Global error handler ────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;