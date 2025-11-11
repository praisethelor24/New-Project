# CopilotVersionofMYProject — Front-end scaffold

This folder contains a minimal front-end prototype for the Student Wellness & Health Management System (SHMS).

Files:
- `index.html` — Login page (choose Student or Health Official). Health preset password: `healthpass` (demo).
- `student-dashboard.html` — Student area: profile, prescriptions, book appointments.
- `health-dashboard.html` — Health official area: approve appointments, add notes, generate JSON report.
- `styles.css` — Simple shared styles.
- `app.js` — Front-end logic using sessionStorage/localStorage (no backend).

Backend (optional)
-------------------
An optional local backend is included in `server/`. It's a tiny Express API that stores data in `server/data.json`.

To run the backend locally (Node.js required):

```powershell
cd CopilotVersionofMYProject/server
npm install
npm start
```

The front-end includes a `useBackend` flag in `app.js` (default: false). Set it to `true` and restart the backend to point the UI at the API endpoints (CORS enabled).

How to run:
1. Open `index.html` in a browser (double-click or via a local static server).
2. Use a student email and any password to sign in as a student.
3. Use any email with password `healthpass` to sign in as health official.

Notes:
- This is a front-end-only demo intended for prototyping and manual testing.
- Appointments and notes are stored in your browser's Local Storage.

Next steps you might ask me to do:
- Add validation, nicer UI and animations.
- Wire to a real backend (API) and protect routes with server auth.
- Add unit tests and componentize styles (SCSS).