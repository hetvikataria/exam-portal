# Exam Portal (React + Node/Express + MySQL + Tailwind)

## Setup
1. Install MySQL 8 and Node 18+.
2. Backend:
   cd backend && cp .env.example .env   # fill DB + SMTP values
   npm install && npm run db:init       # creates tables, admin user, 100 questions
   npm run dev                          # http://localhost:5000
3. Frontend (new terminal):
   cd frontend && npm install && npm run dev   # http://localhost:5173
4. Log in as the admin from .env (default admin@example.com / Admin@123). Change it.

## Weekly email
node-cron runs REPORT_CRON (default Monday 08:00 server time) and emails ONE summary table (every user) to ADMIN_EMAIL.
Gmail: enable 2-step verification, create an App Password, put it in SMTP_PASS.
Test it any time: Admin dashboard -> "Send weekly report now".

## Deploy notes
Set a strong JWT_SECRET, serve over HTTPS, put the API behind a reverse proxy, build frontend with `npm run build`,
and back up the `uploads/` folder along with the database (or move PDFs to S3).
