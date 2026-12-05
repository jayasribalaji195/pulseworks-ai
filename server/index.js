const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const config = require('./config');
const connectDB = require('./config/db');
const routes = require('./routes');
const { authenticate } = require('./middleware/auth');
const { notFound, errorHandler } = require('./middleware/error');
const Task = require('./models/Task');

const app = express();

app.use(cors({ origin: config.clientOrigin, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/api/v1/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/v1', routes);

// Authenticated file serving with ownership check (admins can view all).
app.get('/api/v1/files/:filename', authenticate, async (req, res, next) => {
  try {
    const filename = require('path').basename(req.params.filename);
    const query = { 'attachments.filename': filename };
    if (req.user.role !== 'admin') query.owner = req.user.id;
    const task = await Task.findOne(query);
    if (!task) return res.status(404).json({ message: 'File not found' });
    res.sendFile(require('path').join(config.uploadDir, filename));
  } catch (err) {
    next(err);
  }
});

app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  connectDB()
    .then(() => app.listen(config.port, () => console.log(`API listening on http://localhost:${config.port}`)))
    .catch((err) => {
      console.error('Failed to start server:', err.message);
      process.exit(1);
    });
}

module.exports = app;
