const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const usersPath = path.join(__dirname, '../data/users.json');
const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));

router.post('/login', (req, res) => {
  const { email } = req.body;
  const user = users.find((u) => u.email === email);
  if (!user) {
    return res.status(401).json({ error: 'User not found' });
  }
  res.json({
    userId: user.id,
    name: user.name,
    role: user.role,
    token: 'demo-token-' + user.id,
  });
});

module.exports = router;
