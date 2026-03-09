const fs = require('fs');
const path = require('path');
const filePath = "c:/Users/Lennard Ace Flores/Desktop/FINAL YEAR/AMDOCS_FE/dayzero-prototype/frontend/src/pages/intern/TaskWorkspacePage.jsx";
const content = `import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { getInternProfileKey, getStorageJson } from '../../services/storage'
import {
  commitAndPush,
  ensureRepoForCareerTrack,
  getAssignedTasks,
  getRepoState,
  getWorkspace,
  saveWorkspace,
  submitPullRequest,
  upsertTaskFile,
} from '../../services/taskService'

const QUICK_PROMPTS = [
  'Show me hints for this task',
  'Why was my PR rejected?',
  'How do I use BillingDBConnector?',
]

function getMockResponse(prompt, activeTask, lastReview) {
  const p = prompt.toLowerCase()
  if (p.includes('billingdbconnector') || p.includes('connector')) {
    return 'Use BillingDBConnector in the service layer and wrap initialization in try/catch. Avoid DriverManager directly in this workflow.'
  }
  if (p.includes('rejected') || p.includes('pr')) {
    if (lastReview?.status === 'changes_requested') {
      return \`Your last PR review requested changes: "\${lastReview.feedback}". Address those before resubmitting.\`
    }
    return 'If rejected, compare your code against the acceptance criteria and apply the hints before resubmitting.'
  }
  if (p.includes('hint')) {
    return activeTask?.hints?.join('\\n\\n') || 'No additional hints available for this task.'
  }
  return 'I can help with task hints, review feedback, and codebase patterns. Try one of the quick prompts above.'
}

function getFileLang(name) {
  if (!name) return 'Plain Text'
  const ext = name.split('.').pop().toLowerCase()
  return (
    {
      java: 'Java', js: 'JavaScript', jsx: 'JSX', ts: 'TypeScript',
      tsx: 'TSX', py: 'Python', md: 'Markdown', yaml: 'YAML',
      yml: 'YAML', json: 'JSON', xml: 'XML', sql: 'SQL', sh: 'Shell',
    }[ext] ?? 'Plain Text'
  )
}

function getFileExt(name) {
  if (!name) return ''
  return name.split('.').pop().toUpperCase()
}
`;
fs.writeFileSync(filePath, content, 'utf8');
console.log('Part 1 written, length:', content.length);
