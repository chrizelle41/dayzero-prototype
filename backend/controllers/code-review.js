const fs = require('fs');
const path = require('path');

const scenariosPath = path.join(__dirname, '../data/review-scenarios.json');
const scenarios = JSON.parse(fs.readFileSync(scenariosPath, 'utf8'));

function reviewCode(code) {
  if (!code || typeof code !== 'string') {
    return { ...scenarios['default'], feedback: 'No code submitted.' };
  }
  const normalized = code.trim();

  // Wrong: using raw JDBC
  if (normalized.includes('DriverManager') || normalized.includes('getConnection')) {
    return scenarios['wrong-jdbc'];
  }

  // Good: uses BillingDBConnector and has error handling
  if (normalized.includes('BillingDBConnector') && (normalized.includes('try') || normalized.includes('catch'))) {
    return scenarios['has-billingdbconnector'];
  }

  // Has BillingDBConnector but no try-catch
  if (normalized.includes('BillingDBConnector')) {
    return scenarios['missing-error-handling'];
  }

  // No try-catch
  if (!normalized.includes('try') && !normalized.includes('catch')) {
    return scenarios['missing-error-handling'];
  }

  return scenarios['default'];
}

module.exports = { reviewCode };
