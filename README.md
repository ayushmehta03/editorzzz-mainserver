# Editorzzz – Main Server

Editorzzz is a contest platform for video and photo editors. Creators sign up, join editing contests, submit their work, vote on other entries and climb the leaderboards.

This repository contains the user-facing side of the platform: a Go (Gin) REST API and a Next.js web client. The admin and judge console lives in a separate repository: [editorzzAdmin](https://github.com/ayushmehta03/editorzzAdmin).

Website: [editorzzz.com](https://editorzzz.com)

## Features

**Accounts and security**
- Sign-up with phone number verification by SMS OTP (Message Central).
- Password login with bcrypt-hashed passwords and JWT bearer tokens (valid for 24 hours).
- Forgot and reset password through an OTP sent to the registered phone.
- Redis-backed exponential backoff on OTP resends: 60 s, then 120 s, then 240 s, then a one-hour block.

**Contests**
- Two contest types: judge-based (scored by judges) and vote-based (decided by community votes).
- A background cron job runs every minute and moves each contest through its stages automatically (see [Contest lifecycle](#contest-lifecycle)).
- Contest registration, design submission with media uploaded to Cloudinary, submission status tracking and countdown timers.

**Community**
- A ranked feed of submissions, with likes, view tracking, suggestions and threaded replies.
- Reporting of inappropriate posts and a featured post chosen by admins.
- Public profile pages, profile editing with image cropping, "My contests" and "My posts".

**Voting and leaderboards**
- One vote per user per contest; a user can change their vote while voting is open.
- Points-based leaderboards for judged contests and vote leaderboards for community contests, built with MongoDB aggregation pipelines.

**Other**
- Hiring "radar" page, Android app download page, FAQ, policy and terms pages.
- Day and night themes and privacy-friendly analytics with Plausible.

## Tech stack

| Part | Technology |
| --- | --- |
| Backend | Go 1.25, Gin |
| Database | MongoDB (official Go driver) |
| Cache / rate limiting | Redis (go-redis) |
| Auth | JWT (golang-jwt), bcrypt, SMS OTP via Message Central |
| Scheduling | robfig/cron |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| UI | Framer Motion, next-themes, react-easy-crop, react-icons |
| Media | Cloudinary |
| Analytics | Plausible |
| Hosting | Linux VPS, processes kept running with tmux |

## Project structure

```
editorzzz-mainserver/
├── backend/
│   ├── cmd/server/main.go        # Entry point: env, MongoDB, Redis, routes, cron, indexes
│   ├── internal/
│   │   ├── controllers/          # Request handlers (auth, contests, feed, votes, comments, users)
│   │   ├── database/             # MongoDB connection and index creation
│   │   ├── middleware/           # JWT auth (required and optional)
│   │   ├── models/               # User, tournament and post models
│   │   ├── routes/               # Auth, public and protected route groups
│   │   ├── services/             # Phone OTP verification
│   │   └── utils/                # JWT, password hashing, Message Central client, OTP backoff
│   └── .air.toml                 # Hot reload config for local development
└── client/
    ├── src/app/                  # Next.js pages (home, contests, profile, voting, auth, ...)
    ├── src/components/           # Navbar, post cards, leaderboards, vote cards, loaders, ...
    ├── src/lib/                  # API client, Cloudinary upload, image cropping helpers
    └── src/types/                # Shared TypeScript types
```

## Getting started

### Prerequisites

- Go 1.25 or later
- Node.js 20 or later
- MongoDB (local or Atlas)
- Redis running on `localhost:6379`
- A Message Central account for SMS OTP

### Backend

```bash
cd backend
# create a .env file with the variables listed below
go mod download
go run ./cmd/server    # or: air  (hot reload)
```

The API starts on port `1100` unless `PORT` is set.

### Client

```bash
cd client
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:1100" > .env.local
npm run dev
```

## Environment variables

### Backend (`backend/.env`)

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (required) |
| `DATABASE_NAME` | Database name |
| `JWT_SECRET` | Secret used to sign JWTs |
| `PORT` | API port (default `1100`) |
| `ENV` | Set to `production` to skip loading `.env` and read variables from the environment |
| `MESSAGE_CENTRAL_CUSTOMER_ID` | Message Central customer ID |
| `MESSAGE_CENTRAL_AUTH_TOKEN` | Message Central auth token |
| `MESSAGE_CENTRAL_COUNTRY_CODE` | Country code for phone numbers (for example `91`) |

### Client (`client/.env.local`)

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API |

## Contest lifecycle

A cron job checks contests every minute and updates their status:

```
Judge-based:  upcoming -> active -> judging -> completed (after admin approval in editorzzAdmin)
Vote-based:   upcoming -> active -> voting  -> completed (leaderboard goes live automatically)
```

- `upcoming -> active` when the start time is reached.
- `active -> judging` or `active -> voting` when the submission end time is reached, depending on the contest type.
- `voting -> completed` when the voting end time is reached; the vote leaderboard is then published.

## API reference

All routes are prefixed with `/api`. Protected routes need an `Authorization: Bearer <token>` header.

### Auth (`/api/auth`)

| Method | Route | Description |
| --- | --- | --- |
| POST | `/register` | Create an account and send a phone OTP |
| POST | `/verify-phone` | Verify the OTP and receive a JWT |
| POST | `/login` | Log in with password |
| POST | `/resend-phone-otp` | Resend the OTP (rate limited with Redis backoff) |
| GET | `/phone-cooldown` | Time left before another OTP can be requested |
| POST | `/forgot-password` | Send a reset OTP to the registered phone |
| POST | `/reset-password` | Set a new password using the OTP |
| POST | `/logout` | Log out |
| GET | `/me` | Current user from the token |

### Public (optional auth)

| Method | Route | Description |
| --- | --- | --- |
| GET | `/active-tournaments` | Active and upcoming contests |
| GET | `/completed-tournaments` | Completed contests |
| GET | `/tournament/:id` | Contest details |
| GET | `/leaderboard/:id` | Leaderboard of a judged contest |
| GET | `/vote/leaderboard/:id` | Leaderboard of a vote-based contest |
| GET | `/user/:id` | Public user profile |

### Protected (JWT required)

| Method | Route | Description |
| --- | --- | --- |
| POST | `/contest/register/:id` | Register for a contest |
| POST | `/submit/:id` | Submit a design to a contest |
| GET | `/submission_state/:id` | Status of the user's submission |
| PATCH | `/tournaments/:id/submissions/media` | Update submission media |
| GET | `/my-tournaments` | Contests the user has joined |
| GET | `/feed` | Ranked feed of submissions |
| GET | `/get-featurepost` | Current featured post |
| GET | `/submission/:id` | Single submission |
| POST | `/submissions/:id/like` | Like or unlike a submission |
| POST | `/submissions/:id/view` | Record a view |
| POST / GET | `/submissions/:id/suggestions` | Add or list suggestions on a submission |
| POST / GET | `/suggestions/:id/replies` | Add or list replies to a suggestion |
| POST | `/report/:id` | Report a submission |
| GET | `/live-voting-contest` | Contest currently open for voting |
| GET | `/vote/contest/:slug` | Voting contest by slug |
| GET | `/vote/submissions/:tournament_id` | Submissions in a voting contest |
| POST | `/vote/:tournament_id/:submission_id` | Cast or change a vote |
| GET | `/me` | Current user's profile |
| PUT | `/profile/update` | Update profile |
| GET | `/profile/posts` | Current user's posts |

## Database indexes

Indexes are created on startup:

| Collection | Index | Purpose |
| --- | --- | --- |
| `submissions` | `tournament_id` + `user_id` (unique) | One entry per user per contest |
| `submissions` | `tournament_id` + `points` (descending) | Fast leaderboards |
| `tournaments` | `status` | Fast lookups for the cron job and contest lists |
| `likes` | `submission_id` + `user_id` (unique) | One like per user per submission |
| `submission_views` | `submission_id` + `user_id` (unique) | Count each viewer once |
| `suggestions` | `submission_id` | Fast comment loading |

## Deployment

Production runs on a Linux VPS. The API and the web client each run in their own tmux session, so they keep running after the SSH connection closes. Redis runs on the same machine.

```bash
# API
tmux new -s editorzzz-api
cd backend
go build -o editorzzz-api ./cmd/server
ENV=production ./editorzzz-api      # export the backend variables first
# detach with Ctrl+b, then d

# Web client
tmux new -s editorzzz-web
cd client
npm ci && npm run build
npm run start
# detach with Ctrl+b, then d
```

Reattach to a session with `tmux attach -t editorzzz-api` (or `editorzzz-web`).

## Related

- [editorzzAdmin](https://github.com/ayushmehta03/editorzzAdmin) – admin dashboard, contest management and judging console.

## Author

Ayush Mehta – [GitHub](https://github.com/ayushmehta03) · [LinkedIn](https://linkedin.com/in/ayush-mehta-7357ba314)
