# GoalBook - Football Field Booking App

A full-stack web app for booking a football field, with an owner dashboard and user authentication.

---

## Tech Stack

- **Frontend:** React (Vite) + Tailwind CSS + Framer Motion + React Router
- **Backend:** Node.js + Express
- **Database:** MongoDB Atlas
- **Auth:** JWT (stored in HTTP-only cookies)
- **File uploads:** Multer

---

## Project Structure

```
GoalBook/
├── backend/         # Express API
│   ├── middleware/  # JWT auth middleware
│   ├── models/      # Mongoose models (User, Booking, ActivityLog)
│   ├── routes/      # auth.js, bookings.js, admin.js
│   └── server.js
└── frontend/        # React app
    └── src/
        ├── components/   # Navbar, Footer, PageTransition, FootballCelebration
        ├── contexts/     # AuthContext (login, register, logout)
        ├── pages/        # Home, Book, Login, Signup, MyBookings, AdminLogin, AdminDashboard
        ├── i18n/         # Translations (Arabic / English)
        └── utils/        # time.js helpers
```

---

## Pages & Routes

| Route | Page | Access |
|-------|------|--------|
| `/` | Home | Public |
| `/book` | Book a slot | Public |
| `/login` | User login | Public |
| `/signup` | User signup | Public |
| `/my-bookings` | User's bookings | Logged in users |
| `/admin` | Owner login | Public |
| `/admin/dashboard` | Owner dashboard | Owner only |

> The Login page has an **Owner Access** button that navigates to `/admin`.

---

## Backend API Endpoints

### Auth (`/api/auth`)
- `POST /register` — create user account
- `POST /login` — login, returns JWT cookie
- `POST /logout` — clears cookie
- `GET /me` — returns current user from cookie

### Bookings (`/api/bookings`)
- `GET /` — get available slots
- `POST /` — create a booking (auth required)

### Admin (`/api/admin`)
- `POST /login` — login with admin password
- `POST /logout` — clear admin cookie
- `GET /bookings` — all bookings (admin only)
- `GET /activity` — activity log (admin only)
- `PUT /bookings/:id/confirm` — confirm payment (admin only)
- `PUT /bookings/:id/cancel` — cancel booking (admin only)

### Field Info (`/api/field`)
- `GET /` — returns field name, location, hours, pricing

---

## Environment Variables (backend `.env`)

| Variable | Description |
|----------|-------------|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret for user JWT tokens |
| `ADMIN_JWT_SECRET` | Secret for admin JWT tokens |
| `PORT` | Server port (5000) |
| `CORS_ORIGIN` | Frontend URL (for CORS) |
| `NODE_ENV` | `development` or `production` |
| `FIELD_NAME` | Name of the football field |
| `FIELD_LOCATION` | Location/address of the field |
| `FIELD_WHISH` | Whish Money number for payment |
| `FIELD_OPEN` | Opening time (e.g. `10:00`) |
| `FIELD_CLOSE` | Closing time (e.g. `00:00`) |
| `ADMIN_PASSWORD` | Password to access the owner dashboard |

> To change the admin password or Whish number after deployment: go to Render → your backend service → **Environment** tab → edit the value → Save. Render restarts automatically.

---

## Running Locally

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`, backend on `http://localhost:5000`.
The Vite dev server proxies `/api` calls to the backend automatically.

---

## Deployment

- **Backend:** Render (Web Service)
  - Root directory: `backend`
  - Build command: `npm install`
  - Start command: `node server.js`
  - Add all environment variables in Render's Environment tab

- **Frontend:** Vercel
  - Root directory: `frontend`
  - Build command: `npm run build`
  - Output directory: `dist`
  - Set `VITE_API_URL` environment variable to the Render backend URL

- **GitHub repo:** https://github.com/oabdelkader222/goalbook

---

## SSH Setup (this PC)

SSH key generated and added to GitHub account `oabdelkader222`.
Key location: `C:/Users/Omar/.ssh/id_ed25519`
