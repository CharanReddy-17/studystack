const mongoose = require('mongoose');

// Cache connection across serverless warm invocations (Vercel/Render)
let isConnected = false;

const connectDB = async () => {
  if (isConnected) return;

  if (!process.env.DATABASE) {
    throw new Error('DATABASE environment variable is missing');
  }

  await mongoose.connect(process.env.DATABASE);
  isConnected = true;
  console.log('Database connection established');
};

module.exports = connectDB;
