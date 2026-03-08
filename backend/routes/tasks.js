const express = require('express');
const path = require('path');
const fs = require('fs');
const { reviewCode } = require('../controllers/code-review');

const router = express.Router();
const tasksPath = path.join(__dirname, '../data/tasks.json');
const completedPath = path.join(__dirname, '../data/completed-tasks.json');

function getCompleted() {
  try {
    return JSON.parse(fs.readFileSync(completedPath, 'utf8'));
  } catch {
    return {};
  }
}

function setCompleted(data) {
  fs.writeFileSync(completedPath, JSON.stringify(data, null, 2), 'utf8');
}

router.get('/:taskId', (req, res) => {
  const { taskId } = req.params;
  const tasks = JSON.parse(fs.readFileSync(tasksPath, 'utf8'));
  const task = tasks.find((t) => t.taskId === taskId);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json(task);
});

router.post('/submit', (req, res) => {
  const { taskId, userId, code } = req.body;
  const result = reviewCode(code || '');
  if (result.status === 'approved' && userId) {
    const completed = getCompleted();
    const list = completed[userId] || [];
    if (!list.includes(taskId)) {
      completed[userId] = [...list, taskId];
      setCompleted(completed);
    }
  }
  res.json({
    reviewId: 'rev-' + Date.now(),
    status: result.status,
    feedback: result.feedback,
    hints: result.hints || [],
  });
});

router.get('/completed/:userId', (req, res) => {
  const { userId } = req.params;
  const completed = getCompleted();
  res.json({ completedTaskIds: completed[userId] || [] });
});

module.exports = router;
