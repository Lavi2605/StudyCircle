# StudyCircle – MERN (Full Stack) in VS Code

## 0) Prerequisites
- Node.js 18+ and npm
- MongoDB running locally (or a Mongo Atlas URI)
- VS Code

## 1) Get the Code
- Open this folder in VS Code or unzip it somewhere:
  - `studycircle-backend/`
  - `studycircle-frontend/`

## 2) Backend Setup
1. `cd studycircle-backend`
2. `cp .env.example .env` and set values (use defaults for local dev)
3. `npm install`
4. Start: `npm run dev`
   - Server at `http://localhost:5000`
   - API base: `http://localhost:5000/api`

## 3) Frontend Setup
1. In a new terminal: `cd studycircle-frontend`
2. `cp .env.example .env` (keeps API URLs pointing to backend)
3. `npm install`
4. Start: `npm run dev`
   - App at `http://localhost:5173`

## 4) Features Walkthrough
- Register/login (JWT); token stored in localStorage for dev.
- Create or join groups (via invite code).
- Tasks: Add tasks and drag/drop across Todo / In Progress / Done.
- Resources: Add links or upload files (GridFS). Download files from list.
- Chat: Real-time per group using Socket.io.

## 5) Suggested Next Steps (Optional Extras)
- Leaderboard: compute counts of done tasks per member and render on Group page.
- Deadlines & reminders: add `dueDate` to tasks and show warnings. Add email/notifications with a cron job.
- Better search & tags: improve `autoTag` in backend and add filter UI on Resources tab.
- Security: move JWT to httpOnly cookies and enable CORS credentials in production.

## Made by- Lavish
