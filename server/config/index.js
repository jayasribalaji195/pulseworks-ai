require('dotenv').config();
const path = require('path');

module.exports = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pulseworks',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  uploadDir: path.join(__dirname, '..', 'uploads'),
  maxFileSize: 5 * 1024 * 1024,
  allowedMimeTypes: ['image/png', 'image/jpeg'],
  adminEmail: process.env.ADMIN_EMAIL || 'admin@pulseworks.ai',
  adminPassword: process.env.ADMIN_PASSWORD || 'Admin@12345',
};
