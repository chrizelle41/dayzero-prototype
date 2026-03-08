const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();
const usersPath = path.join(__dirname, '../data/users.json');
const analyticsPath = path.join(__dirname, '../data/analytics.json');

router.get('/interns', (req, res) => {
  const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
  const analytics = JSON.parse(fs.readFileSync(analyticsPath, 'utf8'));
  const interns = users.filter((u) => u.role === 'intern').map((u) => {
    const a = analytics[u.id];
    return {
      userId: u.id,
      name: u.name,
      email: u.email,
      readinessScore: a ? a.readinessScore : 0,
      tasksCompleted: a ? a.tasksCompleted : 0,
      projectsCompleted: a ? a.projectsCompleted : 0,
    };
  });
  res.json(interns);
});

router.get('/intern-analytics/:userId', (req, res) => {
  const { userId } = req.params;
  const analytics = JSON.parse(fs.readFileSync(analyticsPath, 'utf8'));
  const data = analytics[userId];
  if (!data) {
    return res.status(404).json({ error: 'Analytics not found' });
  }
  res.json({
    skillProfile: data.skillProfile,
    readinessScore: data.readinessScore,
    strengths: data.strengths,
    improvements: data.improvements,
    tasksCompleted: data.tasksCompleted,
    projectsCompleted: data.projectsCompleted,
    averageIterations: data.averageIterations,
    name: data.name,
  });
});

module.exports = router;
