const fs = require('fs');
const path = require('path');
const Task = require('../models/Task');
const Activity = require('../models/Activity');
const { uploadDir } = require('../config');

const STATUS_LABEL = { todo: 'To do', doing: 'Doing', done: 'Done' };

// Members see their own tasks; admins see all.
function scope(req, extra = {}) {
  return req.user.role === 'admin' ? extra : { ...extra, owner: req.user.id };
}

function removeFile(filename) {
  fs.unlink(path.join(uploadDir, filename), () => {});
}

async function log(req, task, message) {
  try {
    await Activity.create({ user: req.user.id, task: task ? task._id : null, message });
  } catch (e) {
    /* activity logging must never break the request */
  }
}

exports.list = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    const tasks = await Task.find(scope(req, filter)).sort({ createdAt: -1 });
    res.status(200).json({ tasks });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate } = req.body || {};
    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate: dueDate || null,
      owner: req.user.id,
    });
    await log(req, task, `Created task "${task.title}"`);
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
};

exports.get = async (req, res, next) => {
  try {
    const task = await Task.findOne(scope(req, { _id: req.params.id }));
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.status(200).json({ task });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const task = await Task.findOne(scope(req, { _id: req.params.id }));
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const prevStatus = task.status;
    const prevPriority = task.priority;
    ['title', 'description', 'status', 'priority', 'dueDate'].forEach((k) => {
      if (req.body && req.body[k] !== undefined) task[k] = req.body[k] === '' && k === 'dueDate' ? null : req.body[k];
    });
    await task.save();
    if (task.status !== prevStatus) {
      await log(req, task, `Moved "${task.title}" from ${STATUS_LABEL[prevStatus]} to ${STATUS_LABEL[task.status]}`);
    } else if (task.priority !== prevPriority) {
      await log(req, task, `Changed priority of "${task.title}" to ${task.priority}`);
    } else {
      await log(req, task, `Updated task "${task.title}"`);
    }
    res.status(200).json({ task });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete(scope(req, { _id: req.params.id }));
    if (!task) return res.status(404).json({ message: 'Task not found' });
    task.attachments.forEach((a) => removeFile(a.filename));
    await log(req, null, `Deleted task "${task.title}"`);
    res.status(200).json({ message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
};

exports.addAttachment = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded (field name: file)' });
    const task = await Task.findOne(scope(req, { _id: req.params.id }));
    if (!task) {
      removeFile(req.file.filename);
      return res.status(404).json({ message: 'Task not found' });
    }
    task.attachments.push({
      originalName: req.file.originalname,
      filename: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
    });
    await task.save();
    await log(req, task, `Attached ${req.file.originalname} to "${task.title}"`);
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
};

exports.removeAttachment = async (req, res, next) => {
  try {
    const task = await Task.findOne(scope(req, { _id: req.params.id }));
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const att = task.attachments.id(req.params.attachmentId);
    if (!att) return res.status(404).json({ message: 'Attachment not found' });
    removeFile(att.filename);
    att.deleteOne();
    await task.save();
    await log(req, task, `Removed ${att.originalName} from "${task.title}"`);
    res.status(200).json({ task });
  } catch (err) {
    next(err);
  }
};

// Simulated AI summary: builds a deterministic synthesis from task context.
exports.summarize = async (req, res, next) => {
  try {
    const task = await Task.findOne(scope(req, { _id: req.params.id }));
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const due = task.dueDate ? `due ${task.dueDate.toISOString().slice(0, 10)}` : 'with no due date';
    const files = task.attachments.length
      ? `${task.attachments.length} attachment(s): ${task.attachments.map((a) => a.originalName).join(', ')}`
      : 'no attachments';
    const desc = task.description
      ? task.description.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')
      : 'No description provided.';
    task.aiSummary = `"${task.title}" is a ${task.priority}-priority task currently ${STATUS_LABEL[task.status]}, ${due}. ${desc} It has ${files}.`;
    await task.save();
    res.status(200).json({ summary: task.aiSummary, task });
  } catch (err) {
    next(err);
  }
};

// Simulated retrieval Q&A over the task's description and attachment names.
exports.ask = async (req, res, next) => {
  try {
    const question = String((req.body && req.body.question) || '').trim();
    if (!question) return res.status(400).json({ message: 'Question is required' });
    const task = await Task.findOne(scope(req, { _id: req.params.id }));
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const words = question.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
    const sentences = (task.description || '').split(/(?<=[.!?])\s+/).filter(Boolean);
    const hits = sentences.filter((s) => words.some((w) => s.toLowerCase().includes(w)));
    const matchedFiles = task.attachments.filter((a) => words.some((w) => a.originalName.toLowerCase().includes(w)));

    const answer = hits.length
      ? hits.slice(0, 2).join(' ')
      : `I couldn't find a direct answer in this task's description. It is ${STATUS_LABEL[task.status]} with ${task.priority} priority.`;
    const sources = [{ name: `Task: ${task.title}` }, ...matchedFiles.map((a) => ({ name: a.originalName }))];
    res.status(200).json({ answer, sources });
  } catch (err) {
    next(err);
  }
};
