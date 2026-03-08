const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const plansPath = path.join(__dirname, '../data/training-plans.json');
const templatePath = path.join(__dirname, '../data/training-template.json');
const completedPath = path.join(__dirname, '../data/completed-tasks.json');

function getCompletedTaskIds(userId) {
  try {
    const data = JSON.parse(fs.readFileSync(completedPath, 'utf8'));
    return data[userId] || [];
  } catch {
    return [];
  }
}

router.post('/generate-plan', (req, res) => {
  const { userId } = req.body;
  const template = JSON.parse(fs.readFileSync(templatePath, 'utf8'));
  const plans = JSON.parse(fs.readFileSync(plansPath, 'utf8'));
  const existing = plans[userId];
  if (existing) {
    return res.json({ trainingPlanId: userId, weeks: existing.weeks });
  }
  const newPlan = {
    userId,
    weeks: [template.week1, template.week2].map((w) => ({
      title: w.title,
      days: w.days,
    })),
  };
  res.json({ trainingPlanId: userId, weeks: newPlan.weeks });
});

router.get('/plan/:userId', (req, res) => {
  const { userId } = req.params;
  const plans = JSON.parse(fs.readFileSync(plansPath, 'utf8'));
  const plan = plans[userId];
  const completedTaskIds = getCompletedTaskIds(userId);
  if (!plan) {
    const template = JSON.parse(fs.readFileSync(templatePath, 'utf8'));
    return res.json({
      weeks: [
        { title: template.week1.title, days: template.week1.days },
        { title: template.week2.title, days: template.week2.days },
      ],
      completedTaskIds,
    });
  }
  res.json({ weeks: plan.weeks, completedTaskIds });
});

module.exports = router;
