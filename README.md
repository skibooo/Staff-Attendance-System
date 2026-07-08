# Staff Attendance System

A kiosk-style time and attendance web app. Staff select their name from a shared screen, enter a 4-digit PIN, and the system automatically records their clock-in or clock-out time with no manual entry and no double clock-ins.

## Features

- **Kiosk clock-in/out** — tap your name, enter your PIN, done. The system automatically detects whether you're clocking in or out based on your current status, so there's only ever one action per tap.
- **Live clock display** with the current date, shown prominently on the kiosk screen.
- **Alphabetically sorted staff list** for fast lookup as the team grows.
- **Admin dashboard** — view every attendance record with staff name, clock-in time, clock-out time, and a color-coded status badge at a glance.
- **PIN-protected actions** — prevents one staff member from clocking in/out on another's behalf.
- **Duplicate clock-in protection** — a staff member can't clock in twice without clocking out first.

## Tech stack

- **Frontend:** Next.js (App Router), React, Tailwind CSS
- **Backend:** FastAPI (Python)
- **Database:** Supabase (PostgreSQL)

## Project structure

Staff-Attendance-System/
├── backend/            # FastAPI server + Supabase connection
│   └── main.py
└── frontend/            # Next.js kiosk UI + admin dashboard
    └── src/app/
        ├── page.js       # Kiosk clock-in/out screen
        └── admin/
            └── page.js   # Attendance logs dashboard

## API endpoints

| Method | Endpoint      | Description                              |
|--------|---------------|-------------------------------------------|
| GET    | `/staff`      | List all active staff                     |
| POST   | `/staff`      | Add a new staff member                    |
| POST   | `/clock-in`   | Clock a staff member in                   |
| POST   | `/clock-out`  | Clock a staff member out                  |
| GET    | `/logs`       | Get all attendance records                |

## Running locally

### Backend

cd backend
python -m venv venv
venv\Scripts\activate
pip install fastapi uvicorn supabase python-dotenv
uvicorn main:app --reload

Create a `.env` file inside `backend/` with:

SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_service_role_key

### Frontend

cd frontend
npm install
npm run dev

Visit `http://localhost:3000` for the kiosk screen, and `http://localhost:3000/admin` for the attendance dashboard.
