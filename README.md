# U2E Platform — Full-Stack Job Portal

A full-stack MERN job portal with separate **Candidate** and **Employer** web applications powered by a shared Node.js/Express REST API and MongoDB Atlas.

## Live Deployments
- **Candidate Portal (`seeker-client`):** https://u2e-platform-rq51.vercel.app
- **Employer Portal (`admin-client`):** https://u2e-platform-n15f.vercel.app
- **Backend API (`Render`):** https://u2e-platform-api.onrender.com

*(Note: Verify your exact production URLs under each Vercel project's **Settings → Domains** tab and update the links above if needed.)*

---

## Tech Stack
- **Frontend:** React, Vite, React Router, Axios (deployed on Vercel)
- **Backend:** Node.js, Express, Mongoose 9, Multer, Helmet, CORS, Morgan (deployed on Render)
- **Database:** MongoDB Atlas
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs` password hashing, role-based route protection (`seeker` / `admin`)

---

## Key Features

### Candidate Portal (`seeker-client`)
- **Public Job Board:** Browse open roles immediately without logging in.
- **Authentication:** Sign Up and Sign In with hashed passwords and JWT Bearer tokens.
- **Multi-Step Onboarding:** Basic info & ID verification → Photo upload with preview → Profile completion (education, address, experience, resume upload).
- **One-Click Apply & Tracker:** Apply to open roles (gated by profile completion) and track real-time application status (`applied`, `under_review`, `shortlisted`, `selected`, `rejected`).

### Employer Portal (`admin-client`)
- **Recruiter Auth:** Sign In, Create Recruiter Account, or launch a Quick Demo Workspace.
- **Job Management:** Post new roles with skills, location, and salary range; view applicant counts per listing.
- **Candidate Pipeline:** Inspect applicants, view uploaded photos and resumes, and update candidate statuses in real time.

---

## Project Structure

```text
u2e-platform/
├── server.js          # Express app, Helmet, CORS, static uploads, graceful shutdown
├── db.js              # MongoDB Atlas connection
├── models.js          # Mongoose schemas (Seeker, Admin, Job, Application)
├── auth.js            # JWT generation & role-based auth middleware
├── routes.js          # REST API endpoints & Multer file upload config
├── admin-client/      # React + Vite Employer Portal
└── seeker-client/     # React + Vite Candidate Portal