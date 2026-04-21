# Step-by-Step Guide (From Zero to Run)

This guide is written exactly for internship submission style.

## 1. Install Required Software

Install these first:

1. Node.js LTS (includes npm)  
   Download: https://nodejs.org
2. VS Code  
   Download: https://code.visualstudio.com

Verify installation:

```powershell
node -v
npm -v
```

If both commands show versions, setup is correct.

## 2. Keep Project on Desktop (Important)

If your project is not on Desktop, move it to Desktop.

Current folder from this workspace:

`C:\Users\uthej\Documents\New project\employee-management-system`

Target Desktop folder:

`C:\Users\uthej\Desktop\employee-management-system`

You can move it using File Explorer (cut/paste), or PowerShell:

```powershell
Move-Item "C:\Users\uthej\Documents\New project\employee-management-system" "C:\Users\uthej\Desktop\employee-management-system"
```

## 3. Open Project in VS Code

1. Open VS Code.
2. Click **File -> Open Folder**.
3. Select:
   `C:\Users\uthej\Desktop\employee-management-system`
4. Open integrated terminal:
   **Terminal -> New Terminal**

## 4. Backend Setup (Terminal 1)

In VS Code terminal:

```powershell
cd "C:\Users\uthej\Desktop\employee-management-system\backend"
npm install
```

Check `.env` file exists in backend folder with these values:

```env
PORT=5000
FRONTEND_URL=http://localhost:5173
JWT_SECRET=ems_super_secret_key_change_this_for_production_2026
DEFAULT_ADMIN_EMAIL=admin@ems.com
DEFAULT_ADMIN_PASSWORD=Admin@123
```

Start backend:

```powershell
npm run dev
```

Expected terminal message:

- `Backend running on http://localhost:5000`
- First run only: `Default admin seeded: admin@ems.com`

## 5. Frontend Setup (Terminal 2)

Open second terminal in VS Code:

```powershell
cd "C:\Users\uthej\Desktop\employee-management-system\frontend"
npm install
```

Check `.env` file exists:

```env
VITE_API_URL=http://localhost:5000/api
```

Start frontend:

```powershell
npm run dev
```

Open in browser:

- `http://localhost:5173`

## 6. Login Credentials

Use seeded admin credentials:

- Email: `admin@ems.com`
- Password: `Admin@123`

## 7. How to Use (Internship Demo Flow)

1. Login as admin.
2. Click **+ Add Employee**.
3. Fill all fields and submit.
4. Verify employee appears in table.
5. Click **Edit** and update any field.
6. Use search/filter to show filtered results.
7. Click **Delete** to remove a record.
8. Logout and login again.

This demonstrates full CRUD + authentication + validation.

## 8. API Endpoints (For Viva/Interview)

Base URL: `http://localhost:5000/api`

- `POST /auth/login` -> Admin login, returns JWT
- `GET /auth/me` -> Get logged-in admin data
- `GET /employees` -> List employees (protected)
- `GET /employees/:id` -> Get one employee (protected)
- `POST /employees` -> Create employee (protected)
- `PUT /employees/:id` -> Update employee (protected)
- `DELETE /employees/:id` -> Delete employee (protected)

All employee endpoints require:

`Authorization: Bearer <token>`

## 9. Validation and Security Implemented

- Passwords are hashed using bcrypt.
- JWT token required for employee APIs.
- Backend validates all inputs (email, salary, phone, dates, required fields).
- Frontend has form validation for better UX.
- Duplicate employee email is blocked.

## 10. Final Internship Submission Checklist

Before showing to mentor:

1. Run backend and frontend without errors.
2. Add at least 5 sample employees.
3. Demo full CRUD flow.
4. Show invalid input validation (example: wrong email).
5. Show protected API behavior (logout then try access dashboard).

## 11. Troubleshooting

If `npm` command fails:

1. Reinstall Node.js LTS.
2. Restart VS Code.
3. Run terminal as normal user and retry.

If frontend cannot call backend:

1. Ensure backend is running on port `5000`.
2. Ensure `frontend/.env` has `VITE_API_URL=http://localhost:5000/api`.
3. Restart frontend dev server after editing `.env`.

If login fails:

1. Ensure backend started once without database errors.
2. Use exact credentials:
   `admin@ems.com` / `Admin@123`
