# Job & Internship Portal — Group 8

**Course:** IT-321-L Web Technologies Lab (Section A)  
**Department:** Computer Science, International Islamic University Islamabad

## Group Members
- Zoha Anjum
- Ayesha Noor
- Hamna Nadeem
- Arsheen Zahra

## Project Description
A full-stack Job & Internship Portal where recruiters post jobs and internships (after admin approval), job seekers apply with a PDF CV, and admins manage company approvals.

## Tech Stack
- **Frontend:** React (Vite) + React Router
- **Backend:** Node.js + Express.js
- **Database:** MySQL (XAMPP)
- **Authentication:** JWT + bcrypt
- **Third-Party API:** REST Countries API (`restcountries.com`)

## Setup Steps
1. Clone this repository.
2. Create a MySQL database named `job_portal_db` in XAMPP and import `database/schema.sql`.
3. Copy `.env.example` to `backend/.env` and fill in your values.
4. Run `npm install` and `npm run dev` in both `backend` and `frontend`.

## Default Test Accounts (Seed Data)
- **Admin:** `admin@portal.com` / `Admin@123`
- **Recruiter:** `recruiter@company.com` / `Recruiter@123`
- **Job Seeker:** `seeker@student.com` / `Seeker@123`