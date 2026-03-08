# Amdocs DayZero – Prototype

Proof-of-concept demo for AI-driven intern onboarding. Sample data only; no real GitHub, SSO, or AI.

## Quick start

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

## Demo login

- **Intern:** intern1@amdocs.com (or pick any intern from login)
- **Manager:** manager1@amdocs.com

## Flow

1. Login → choose Intern or Manager
2. Intern: Career selection → Training plan → Open task → Submit code → AI review
3. Manager: Admin dashboard → Intern analytics (readiness, skills)
