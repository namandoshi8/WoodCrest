<div align="center">

  <img src="./public/woodcrest5.png" alt="logo" width="90" height="auto">

  <h1>WoodCrest Hotels - Admin</h1>

  <h3>
    <a href="https://wood-crest.vercel.app/">
      <strong>Live Site</strong>
    </a>
  </h3>

  <hr>

</div>

<!-- Badges -->

<!-- Brief -->
<p align="center">
Welcome to <b>WoodCrest Hotels</b>! This is a hotel management web app, where hotel employees can manage cabins, bookings, and guests. It uses a Node.js/Express API backed by MongoDB and implements advanced React techniques such as React Query.
</p>

## Key Features

- User authentication ensures that only hotel employees can access the system.
- Employees can manage their profiles, including uploading avatars and changing passwords.
- The app features a dashboard showing recent stats on bookings, check-ins, and sales.
- Manage cabins with the ability to create, update, or delete cabin records.
- Handle bookings with the ability to check guests in and out, and update booking statuses.
- Cabin images and user avatars stored directly in MongoDB (GridFS).
- Visual statistics with charts displaying sales, occupancy rates, and other important data.
- Fully functional dark mode for a customized user experience.

## Technologies Used

- **React** for the frontend.
- **MongoDB + Mongoose** for the database (images stored with GridFS).
- **Express** REST API with JWT authentication (`server/`).
- ~~Supabase~~ (deprecated, kept in `src/services/supabase-legacy/` for reference).
- **React Query** for data fetching and caching.
- **React Router** for navigation.
- **React Hook Form** for efficient form handling.
- **Recharts** for data visualization (charts and stats).
- **Styled Components** for styling the UI, including dark mode.
- **Vite** for development environment and build system.

## What I Learned

This project was a deep dive into several advanced React concepts, including:

- **Authentication and Authorization:** JWT-based auth with hashed passwords so only hotel employees can access the system.
- **Backend Development:** Building a REST API with Express and MongoDB to replace a BaaS (Supabase).
- **State Management and Data Fetching:** Using React Query to efficiently manage the app's data flow.
- **Complex UI Patterns:** Implementing reusable patterns like the Compound Component Pattern and Higher-Order Components (HOC) to create more maintainable and scalable code.
- **Responsive and Adaptive Design:** Building a responsive user interface using Styled Components, making sure it works well on different devices and screen sizes.
- **Dark Mode:** Adding dark mode functionality for a personalized user experience.
- **Data Visualization:** Using Recharts to create meaningful visual representations of hotel statistics.

## Getting Started

### Prerequisites

- Node.js 20+
- A MongoDB database: a local `mongod` or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### Setup

```bash
npm install
cp .env.example .env     # then fill in MONGODB_URI and JWT_SECRET
npm run seed             # creates the demo user + sample cabins, guests and bookings
npm run dev              # starts the API (port 5050) and the Vite app (port 5173)
```

Log in with the demo account `test@namandoshi.in` / `Test@1234` (configurable with `SEED_USER_*` in `.env`). The demo account's password cannot be changed, so the shared login keeps working; choose locked accounts with `PASSWORD_LOCKED_EMAILS`.

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | API + frontend together (API restarts on change) |
| `npm run client` | Frontend only (Vite). `/api` is proxied to the API |
| `npm run server` | API only |
| `npm run seed` | Reset sample data (`npm run seed -- --bookings` for bookings only) |
| `npm run build` | Production build of the frontend |

### Project structure

```
server/                  Express + MongoDB API
  config/                env + database connection (GridFS bucket)
  models/                Mongoose models: Cabin, Guest, Booking, Setting, User
  routes/                /api/auth, /api/cabins, /api/bookings, /api/settings, /api/files, /api/seed
  seed/                  sample-data seeder (uses src/data)
src/services/            frontend API layer (apiClient.js + api*.js)
src/services/supabase-legacy/   deprecated Supabase implementations (not used)
```

### Deployment

**Vercel (frontend + API in one project).** `vercel.json` builds the Vite app and runs the Express API as
a serverless function (`api/index.js`) for every `/api/*` request, so both share one domain.

1. Import the GitHub repo in Vercel (framework: Vite, the settings come from `vercel.json`).
2. Add the environment variables `MONGODB_URI`, `JWT_SECRET` and optionally `ALLOW_SEED=false`.
   Leave `VITE_API_URL`, `PUBLIC_URL` and `CLIENT_URL` unset.
3. In MongoDB Atlas → Network Access, allow `0.0.0.0/0` (Vercel has no fixed IP addresses).

Vercel limits request bodies to 4.5 MB, so image uploads must be smaller than that.

**Separate hosts.** Alternatively deploy `server/` to any Node host (Render, Railway, Fly.io, a VPS, …) with
`npm run server`, setting `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL` (the frontend URL)
and `PUBLIC_URL` (the API's own URL), and build the frontend with `VITE_API_URL` set to the API URL.

### Migrating from Supabase

Supabase is deprecated. The original code is kept, not deleted:

- `src/services/supabase.js`: the Supabase client (marked `@deprecated`, no longer imported by the app)
- `src/services/supabase-legacy/`: original `apiAuth`, `apiBookings`, `apiCabins`, `apiSettings`
- `src/data/Uploader.supabase.jsx`: original sample-data uploader

API responses keep the same shape the UI used with Supabase (`id`, `created_at`, joined `cabins` / `guests`,
`user.user_metadata`), so the React components did not need changes. Note that ids are now MongoDB ObjectIds (strings).
#### Importing the old Supabase data

`server/migrations/data/supabase-data.json` holds the settings, cabins, guests and bookings exported from the
Supabase backup. Login accounts go in `server/migrations/data/supabase-users.json`, which is **gitignored**
because it contains password hashes.

```bash
npm run import:supabase                  # into an empty database
npm run import:supabase -- --replace     # delete existing cabins/guests/bookings first
npm run import:supabase -- --skip-users  # data only
npm run import:supabase -- --overwrite-users
```

Each record keeps its old Supabase id in `legacyId`, and bookings are re-linked to the new cabin and guest ids.
Users keep their old passwords because Supabase used bcrypt hashes.

