# AgriMarket — Backend API

REST API for **AgriMarket**, a marketplace that connects farmers and buyers through verified agents. Agents register, verify their email, manage their profile and list agricultural products with prices, stock, images and harvest details.

**Live demo:** [ad-web-frontend-kappa.vercel.app](https://ad-web-frontend-kappa.vercel.app) · **Frontend code:** [AD-WEB-Frontend](https://github.com/dipsarker50/AD-WEB-Frontend)

---

## Features

- **Agent accounts** — sign up, log in and log out with JWT authentication (HTTP-only cookies)
- **Email verification and password reset** — token-based links sent by email
- **Profile management** — update profile, change password and upload a profile picture
- **Product management** — create, update, delete and browse products with categories, units, stock, discounts, organic flag, harvest and expiry dates
- **Image storage** — product images stored in Supabase Storage
- **Real-time events** — login and verification events pushed to the frontend with Pusher
- **Protected routes** — guard checks the JWT before private actions
- **Input validation** — DTOs validated with `class-validator`

## Tech stack

| Layer | Technology |
|---|---|
| Framework | NestJS 11 (TypeScript) |
| Database | PostgreSQL on Supabase, TypeORM |
| Auth | JWT, bcrypt, cookie-parser |
| Storage | Supabase Storage |
| Email | Nodemailer (Gmail SMTP) |
| Real-time | Pusher |
| Deployment | Render (backend), Vercel (frontend) |

## Project structure

```
src/
├── agent/          # Agent accounts: controller, service, entities, DTOs
├── product/        # Product listings: controller, service, entity, DTOs
├── auth/
│   ├── agentGuard.ts   # JWT route guard
│   └── Mailer/         # Email service (verification, password reset)
├── storage/        # Supabase Storage upload service
├── pusher/         # Real-time event service
├── app.module.ts   # Root module: database, mailer, config
└── main.ts         # App bootstrap: CORS, cookies, port
```

## Getting started

### Prerequisites
- Node.js 20 or later
- A [Supabase](https://supabase.com) project (database and storage)
- A [Pusher](https://pusher.com) app (free plan)
- A Gmail account with an [App Password](https://myaccount.google.com/apppasswords)

### Installation

```bash
git clone https://github.com/dipsarker50/AD-WEB-Backend.git
cd AD-WEB-Backend
npm install
cp .env.example .env      # then fill in your own values
```

### Run

```bash
npm run start:dev         # development, with auto-reload
npm run build             # compile to dist/
npm run start:prod        # run the compiled app
```

The API runs at `http://localhost:10000` by default (set `PORT` in `.env`). Database tables are created automatically on first run.

## Environment variables

All settings are listed in [`.env.example`](.env.example).

| Variable | Purpose |
|---|---|
| `PORT`, `NODE_ENV` | Server port and environment |
| `FRONTEND_URL` | Allowed frontend origin for CORS |
| `JWT_SECRET` | Secret used to sign login tokens |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Supabase PostgreSQL connection |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET_NAME` | Supabase Storage for images |
| `MAIL_USER`, `MAIL_PASSWORD` | Gmail SMTP for emails |
| `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER` | Pusher real-time events |

## API endpoints

🔒 = requires login (JWT)

### Agent — `/agent`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/agent/signup` | Register a new agent |
| POST | `/agent/login` | Log in and receive a JWT |
| POST | `/agent/logout` 🔒 | Log out |
| GET | `/agent/verify-auth` 🔒 | Check whether the current session is valid |
| GET | `/agent/verify-email` | Verify email from the link sent by email |
| GET | `/agent/verify-status/:email` | Check whether an email is verified |
| POST | `/agent/forgot-password` | Send a password reset link |
| POST | `/agent/reset-password` | Reset password with the token |
| GET | `/agent/allagents` | List all agents |
| GET | `/agent/getagentby` | Search agents |
| GET | `/agent/getagentsbyage` | Filter agents by age |
| PATCH | `/agent/updateagent` 🔒 | Update own profile |
| PUT | `/agent/updateagent/:id` 🔒 | Replace agent details |
| PATCH | `/agent/updatepassword/:id` 🔒 | Change password |
| POST | `/agent/upload/:id` 🔒 | Upload profile picture |
| GET | `/agent/getimage/:id` | Get profile picture |
| GET | `/agent/agentproducts/:id` | List an agent's products |
| POST | `/agent/createagentproduct/:id` 🔒 | Create a product for an agent |
| DELETE | `/agent/deleteagent/:id` | Delete an agent |

### Product — `/product`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/product/allproducts` | List all products |
| GET | `/product/productbyid/:id` | Get one product |
| POST | `/product/addProduct` | Add a product with an image |
| PATCH | `/product/updateProduct/:id` | Update a product |
| DELETE | `/product/deleteProduct/:id` | Delete a product |
| GET | `/product/getproductimage/:id` | Get a product image by product ID |
| GET | `/product/getproductimageby/:name` | Get a product image by file name |

## Deployment (Render)

1. Create a new **Web Service** on [Render](https://render.com) and connect this repository.
2. **Build command:** `npm install && npm run build`
3. **Start command:** `npm run start:prod`
4. Add every variable from `.env.example` under **Environment**, with `NODE_ENV=production` and `FRONTEND_URL` set to the frontend's live URL.
5. In the frontend (Vercel), set `NEXT_PUBLIC_API_URL` to the Render URL and redeploy.

See [`deployment-guide.md`](deployment-guide.md) for cookie and CORS details in production.

## Author

**Dip Sarker** — [GitHub](https://github.com/dipsarker50) · [LinkedIn](https://linkedin.com/in/dipsarker05)
