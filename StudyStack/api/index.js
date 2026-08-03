// Vercel serverless entry point for Express
// Vercel calls this file as a function — do NOT call app.listen() here.

require('dotenv').config();
const connectDB = require('../config/db');
const app = require('../app');

// Connect to MongoDB once per cold start (Vercel caches the module between invocations)
connectDB().catch((err) => {
  console.error('MongoDB connection failed:', err.message);
});

module.exports = app;
