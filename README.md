# LinkOps — MERN Stack URL Shortener

LinkOps is a clean, modern URL shortening web application built with the MERN stack (MongoDB, Express.js, React.js, Node.js). Users can register, log in, create shortened URLs, copy and delete links from their personal dashboard, track click counts, and redirect visitors in real time.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router DOM, Axios, Lucide React
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens (JWT in `httpOnly` cookies) and `bcrypt`

## Project Structure

```text
linkops/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

## Prerequisites

- **Node.js** (v18 or later recommended)
- **npm**
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas connection string)

## Environment Variables

### Backend (`server/.env`)

Copy `server/.env.example` to `server/.env` and configure:

```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/linkops
JWT_SECRET=linkops_dev_jwt_secret_change_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
BASE_URL=http://localhost:5001
NODE_ENV=development
```

### Frontend (`client/.env`)

Copy `client/.env.example` to `client/.env` and configure:

```env
VITE_API_URL=http://localhost:5001
```

## Database Configuration

Ensure MongoDB is running locally on `127.0.0.1:27017` (or set `MONGO_URI` in `server/.env` to your MongoDB Atlas URI).

Mongoose automatically creates the `linkops` database and indexes for two collections:
- `users`: `name`, `email` (unique), `password` (bcrypt-hashed), `createdAt`
- `urls`: `userId` (ref: `User`), `originalUrl`, `shortCode` (unique), `clicks`, `isActive`, `createdAt`

## Installation & Running Locally

### 1. Install Backend Dependencies & Start Server

```bash
cd server
npm install
npm run dev
```

For production mode without nodemon:

```bash
npm start
```

The backend API and redirect service will run at `http://localhost:5001`.

### 2. Install Frontend Dependencies & Start Client

Open a new terminal window:

```bash
cd client
npm install
npm run dev
```

The React frontend will run at `http://localhost:5173`.

## API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Authenticate user and issue JWT cookie
- `POST /api/auth/logout` — Clear authentication cookie
- `GET /api/auth/me` — Get current authenticated user (protected)

### URL Management (`/api/urls`)
- `POST /api/urls` — Create a shortened URL (protected)
- `GET /api/urls` — Get all URLs for the logged-in user (protected)
- `GET /api/urls/stats` — Get `totalUrls`, `activeUrls`, and `totalClicks` (protected)
- `DELETE /api/urls/:id` — Delete a user-owned URL (protected)

### Redirection
- `GET /:shortCode` — Redirect to the original URL and increment click count (returns 404 / inactive page if missing or inactive)
