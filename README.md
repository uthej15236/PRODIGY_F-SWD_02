# Employee Management System (Task-02)

Full-stack internship project with secure admin authentication and employee CRUD operations.

## What This Project Covers

- Admin login using JWT authentication
- Protected backend routes (only logged-in admin can access employee APIs)
- Employee Create, Read, Update, Delete operations
- Input validation on both frontend and backend
- SQLite database with seeded default admin user
- Responsive and modern React UI

## Tech Stack

- Frontend: React + Vite + Axios
- Backend: Node.js + Express
- Database: SQLite
- Authentication: JWT + bcrypt password hashing
- Validation: express-validator + client-side checks

## Folder Structure

```text
employee-management-system/
  backend/
    data/
    src/
      middleware/
      routes/
      db.js
      server.js
    .env
    .env.example
    package.json
  frontend/
    src/
      api/
      components/
      App.jsx
      main.jsx
      styles.css
    .env
    .env.example
    index.html
    vite.config.js
    package.json
  STEP_BY_STEP_GUIDE.md
```

## Quick Start

1. Start backend:
   - Open terminal in `backend`
   - Run `npm install`
   - Run `npm run dev`
2. Start frontend:
   - Open terminal in `frontend`
   - Run `npm install`
   - Run `npm run dev`
3. Open browser: `http://localhost:5173`
4. Login:
   - Email: `admin@ems.com`
   - Password: `Admin@123`

For complete beginner instructions, open `STEP_BY_STEP_GUIDE.md`.
