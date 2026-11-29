require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoose = require('mongoose');
const connectDB = require('./db');
const routes = require('./routes');

const app = express();

// ===================================================
// 1. SECURITY & MIDDLEWARE
// ===================================================

app.use(helmet({
  crossOriginResourcePolicy: false, // Allow external access to uploaded images/PDFs
}));

app.use(morgan('dev'));

// Support multiple comma-separated URLs in CLIENT_URL + Vercel preview/production URLs
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((url) => url.trim().replace(/\/$/, ''))
  : [];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (curl, Postman, mobile apps)
    if (!origin) return callback(null, true);

    const isAllowedStatic = allowedOrigins.includes(origin);
    const isYourVercelApp = /^https:\/\/u2e-platform-.*\.vercel\.app$/.test(origin);

    if (isAllowedStatic || isYourVercelApp || allowedOrigins.length === 0) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
}));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ===================================================
// 2. ROUTES
// ===================================================

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Job Portal API is up and running!',
    environment: process.env.NODE_ENV || 'development',
  });
});

app.use('/api', routes);

// ===================================================
// 3. ERROR HANDLING
// ===================================================

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.originalUrl} not found.` });
});

app.use((err, req, res, next) => {
  console.error('🔥 Server Error:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    error: message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
});

// ===================================================
// 4. SERVER STARTUP & GRACEFUL SHUTDOWN
// ===================================================

const PORT = process.env.PORT || 5000;
let server;

connectDB().then(() => {
  server = app.listen(PORT, () => {
    console.log(`🚀 Server listening on http://localhost:${PORT}`);
  });
});

const gracefulShutdown = () => {
  console.log('\n🛑 Received kill signal, shutting down gracefully...');

  if (server) {
    server.close(async () => {
      console.log('✅ Closed out remaining HTTP connections.');
      await mongoose.connection.close();
      console.log('✅ MongoDB connection closed.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);