const express = require('express');
const { authenticate, requireRole } = require('../middleware/auth');
const { uploadSingle } = require('../middleware/upload');
const auth = require('../controllers/authController');
const tasks = require('../controllers/taskController');
const admin = require('../controllers/adminController');
const activity = require('../controllers/activityController');

const router = express.Router();

// Auth
router.post('/auth/signup', auth.signup);
router.post('/auth/login', auth.login);
router.post('/auth/logout', authenticate, auth.logout);
router.get('/auth/me', authenticate, auth.me);

// Tasks
router.get('/tasks', authenticate, tasks.list);
router.post('/tasks', authenticate, tasks.create);
router.get('/tasks/:id', authenticate, tasks.get);
router.patch('/tasks/:id', authenticate, tasks.update);
router.delete('/tasks/:id', authenticate, tasks.remove);

// Attachments
router.post('/tasks/:id/attachments', authenticate, uploadSingle('file'), tasks.addAttachment);
router.delete('/tasks/:id/attachments/:attachmentId', authenticate, tasks.removeAttachment);

// AI (simulated)
router.post('/tasks/:id/summarize', authenticate, tasks.summarize);
router.post('/tasks/:id/ask', authenticate, tasks.ask);

// Activity feed
router.get('/activity', authenticate, activity.list);

// Admin only
router.get('/admin/users', authenticate, requireRole('admin'), admin.listUsers);

module.exports = router;
