# DayZero Prototype – API Contract

Base URL: `http://localhost:5000/api`

## Auth

**POST** `/api/auth/login`

- Body: `{ "email": "intern1@amdocs.com" }` (or `ssoToken` for demo)
- Response: `{ "userId", "name", "role", "token" }`

## Training

**POST** `/api/training/generate-plan`

- Body: `{ "userId", "careerPaths", "teamContext" }`
- Response: `{ "trainingPlanId", "weeks": [...] }`

**GET** `/api/training/plan/:userId`

- Response: `{ "weeks": [...], "completedTaskIds": ["t001", "t002"] }`

**GET** `/api/tasks/completed/:userId`

- Response: `{ "completedTaskIds": ["t001", "t002"] }`

## Tasks

**GET** `/api/tasks/:taskId`

- Response: `{ "taskId", "title", "description", "starterCode", "hints", "estimatedTime" }`

**POST** `/api/tasks/submit`

- Body: `{ "taskId", "userId", "code" }`
- Response: `{ "reviewId", "status", "feedback", "comments", "hints" }`

## Admin

**GET** `/api/admin/interns`

- Response: `[{ "userId", "name", "readinessScore", ... }]`

**GET** `/api/admin/intern-analytics/:userId`

- Response: `{ "skillProfile", "readinessScore", "strengths", "improvements" }`
