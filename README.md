# Personalized Horoscope API

Node.js + Express + MongoDB API for user signup/login with JWT, auto-calculated zodiac from birthdate, daily horoscope retrieval, and 7-day history. Includes rate limiting and Swagger docs.

## Contents
- Overview and features
- Architecture and folder structure
- Prerequisites
- Quickstart (local)
- Configuration (env vars)
- API reference (requests, headers, bodies, sample responses)
- Postman collection and usage
- Rate limiting
- Data models
- Scripts
- Troubleshooting
- Design decisions, improvements, and scaling plan
- License

---

## Overview
This service authenticates users, computes their zodiac sign from the provided birthdate, and returns mock daily horoscope text for their sign. For a logged-in user, the API can also return the last 7 days of stored horoscopes.

## Features
- User signup/login with JWT
- Auto-detect zodiac sign from birthdate
- GET `/api/horoscope/today`
- GET `/api/horoscope/history` (last 7 days)
- Rate limiting (default 5 requests/minute)
- Swagger docs at `/docs`

## Architecture and Folder Structure
Layered approach: Routes → Controllers → Models/Utils. Stateless auth using JWT.

```
ASTROTALK/
├─ server.js                 # App entry: middleware, routes, swagger, start
├─ package.json
├─ .env.example
├─ README.md
├─ config/
│  └─ db.js                  # Mongo connection with retries
├─ controllers/
│  ├─ authController.js      # signup, login
│  └─ horoscopeController.js # today, history
├─ middleware/
│  ├─ authMiddleware.js      # JWT auth
│  └─ rateLimiter.js         # express-rate-limit setup
├─ models/
│  ├─ User.js
│  └─ HoroscopeHistory.js
├─ routes/
│  ├─ authRoutes.js
│  └─ horoscopeRoutes.js
├─ utils/
│  ├─ zodiacCalculator.js
│  └─ mockHoroscopes.js
└─ postman/
    └─ PersonalizedHoroscopeAPI.postman_collection.json
```

## Prerequisites
- Node.js 18+ (tested with Node v24)
- MongoDB running locally (default URI) or a MongoDB Atlas connection string

## Quickstart (Local)
1) Copy and edit env
```bash
cp .env.example .env
```
Set at least `MONGO_URI` and a strong `JWT_SECRET`.

2) Install dependencies
```bash
npm install
```

3) Start MongoDB (local or ensure Atlas URI works)

4) Run the server
```bash
npm run dev
# or
npm start
```

5) Open
- Health: http://localhost:4000/health
- Docs:   http://localhost:4000/docs

If you changed `PORT` in `.env`, update the URLs accordingly.

## Configuration (Environment Variables)
- `PORT` (default: 4000)
- `MONGO_URI` (default: `mongodb://localhost:27017/horoscope_api`)
- `JWT_SECRET` (no default, must set in production)
- `RATE_LIMIT_WINDOW_MS` (default: 60000)
- `RATE_LIMIT_MAX` (default: 5)

Example `.env`:
```bash
PORT=4000
MONGO_URI=mongodb://localhost:27017/horoscope_api
JWT_SECRET=change-me
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=5
```

## API Reference
Base URL: `http://localhost:4000`

### 1) Signup
- Method: POST
- URL: `/api/auth/signup`
- Headers:
   - `Content-Type: application/json`
- Body (JSON):
```json
{
   "name": "Yash Agarwal",
   "email": "yash@example.com",
   "password": "Passw0rd!",
   "birthdate": "1998-04-15"
}
```
- Success (201):
```json
{
   "id": "<userId>",
   "name": "Yash Agarwal",
   "email": "yash@example.com",
   "zodiacSign": "Aries"
}
```

### 2) Login
- Method: POST
- URL: `/api/auth/login`
- Headers:
   - `Content-Type: application/json`
- Body (JSON):
```json
{
   "email": "yash@example.com",
   "password": "Passw0rd!"
}
```
- Success (200):
```json
{ "token": "<JWT>" }
```

### 3) Get Today’s Horoscope
- Method: GET
- URL: `/api/horoscope/today`
- Headers:
   - `Authorization: Bearer <JWT>`
- Success (200):
```json
{
   "date": "2025-10-18",
   "zodiacSign": "Aries",
   "horoscope": "Today is a day of new beginnings, Aries. Take initiative and trust your instincts."
}
```
Note: Also upserts today’s entry into the user’s history.

### 4) Get Last 7 Days History
- Method: GET
- URL: `/api/horoscope/history`
- Headers:
   - `Authorization: Bearer <JWT>`
- Success (200):
```json
[
   {
      "_id": "<docId>",
      "userId": "<userId>",
      "date": "2025-10-18T00:00:00.000Z",
      "zodiacSign": "Aries",
      "horoscope": "Today is a day of new beginnings, Aries. Take initiative and trust your instincts.",
      "createdAt": "...",
      "updatedAt": "..."
   }
]
```

## Postman Collection
- Import: `postman/PersonalizedHoroscopeAPI.postman_collection.json`
- Create a Postman environment with variables:
   - `baseUrl = http://localhost:4000`
   - `token =` (left empty; the Login request test will set it automatically)
- Flow: Signup → Login (saves `token`) → Today → History

## Rate Limiting
Implemented via `express-rate-limit`. Defaults to 5 requests per minute per IP. Customize with `RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX` env vars. Exceeding the limit returns `429 Too Many Requests`.

## Data Models (Mongoose)
### User
- `name: String`
- `email: String` (unique)
- `password: String` (bcrypt hash)
- `birthdate: Date`
- `zodiacSign: String`

### HoroscopeHistory
- `userId: ObjectId` (ref `User`)
- `date: Date` (UTC date-only)
- `zodiacSign: String`
- `horoscope: String`

Indexes: `User.email` unique; `HoroscopeHistory.userId` and `date` indexed for recent queries.

## Scripts
- `npm run dev` — start with nodemon
- `npm start` — start server
- `npm run lint` — lint (if using ESLint configuration)

## Troubleshooting
- Mongo connection error: ensure MongoDB is running or `MONGO_URI` is correct.
- Port in use: set a different `PORT` in `.env`.
- 401 Unauthorized: check `Authorization: Bearer <JWT>` header and token expiry (7 days by default).
- 429 Too Many Requests: rate limit exceeded; wait for window reset or raise limits in `.env`.
- Duplicate index warning: resolved by using one unique index on `email`. If you see it after schema changes, drop duplicate indexes in Mongo.

## Design Decisions
- Express + Mongoose for fast iteration and a well-known stack.
- Stateless JWT auth for easy horizontal scaling (no server-side session state).
- Route-level validators (`express-validator`) to ensure required fields and types.
- Simple mock horoscope texts for each sign to keep scope focused on API behavior.
- History persistence on fetch to demonstrate storage without a separate cron.

## Improvements With More Time
- Refresh tokens and short-lived access tokens.
- Stronger validation via Zod/Joi and a shared error response schema.
- Centralized config management and secrets handling (Vault/Parameter Store).
- Observability: structured logs (pino), metrics, tracing, and audit logs.
- Caching (Redis) for today’s horoscope per user/sign to lower latency.
- Pagination and filters on history endpoint.
- E2E tests (Jest + Supertest) and CI (GitHub Actions).
- Dockerfile + docker-compose for one-command local dev.
- Production hardening: CORS policy, rate limit per route, security headers review.

## Scaling to Truly Personalized Horoscopes (Per-User)
If each user gets a unique, ML-driven horoscope instead of a zodiac-wide message:
- Service Split: Move horoscope generation into a separate service (HGS). The API enqueues jobs to a message queue (SQS/RabbitMQ) and reads results asynchronously.
- Caching: Cache the final per-user per-day horoscope (Redis). Persist to Mongo for history. Cache TTL tied to user’s local midnight.
- Throughput: Precompute for active users off-peak. Use backpressure via queue depth and fair scheduling to control costs.
- Model Strategy: Use smaller distilled models for real-time; fall back to last good or sign-level text during outages.
- Feature Store: Maintain user traits/preferences to condition generation. Index by `userId`.
- Observability: Monitor generation latency, queue depth, cache hit rates, and failure SLIs; circuit breakers for graceful degradation.

## License
MIT (update if needed)
