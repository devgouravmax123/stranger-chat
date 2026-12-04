# Chirp

Chirp is a browser-based chat app for meeting someone new or keeping in touch with friends. Match by language, interests, and conversation goals, then exchange messages, photos, and voice notes or start a video call.

[Live demo](https://stranger-chat-gamma-five.vercel.app/) · [Quick start](#quick-start) · [Configuration](#configuration) · [Testing](#testing)

## Features

- **Stranger matching.** Set your preferences and join the queue for a one-on-one chat.
- **Messaging.** Send texts, photos, and voice notes. Reply, react, and see typing and read status.
- **Friends and discovery.** Search profiles, send friend requests, and return to private conversations.
- **Video calls.** Use your microphone and camera in the browser, with text chat available during calls.
- **Conversation ideas.** Open starter prompts at any time. Request context-based ideas after three text messages.
- **Mobile and desktop layouts.** Switch between light and dark mode. On phones, the message field expands while you draft.
- **Account and safety controls.** Edit your profile, manage notifications, report or block strangers, and delete your account in Settings.

## Quick start

Use Node.js **22.12 or later in the 22.x release line**, npm, and a PostgreSQL database for development. Docker Compose provides Redis. If you run both apps directly, start Redis separately.

```bash
git clone https://github.com/devgouravmax123/stranger-chat.git
cd stranger-chat
cp backend/.env.example backend/.env
```

On PowerShell, use `Copy-Item backend/.env.example backend/.env`. Set `DATABASE_URL` in `backend/.env` before running Prisma. Leave the Gemini API key blank to use built-in starter prompts.

### Docker Compose

Compose runs the frontend, backend, and Redis. PostgreSQL runs separately. Use a database address reachable from both your terminal and the backend container. Inside a container, `localhost` refers to that container.

Apply the checked-in database migrations before starting the stack.

```bash
cd backend
npm ci
npx prisma migrate deploy
cd ..
docker compose up -d --build
docker compose ps
```

Open [Chirp](http://localhost:3000/) and check [backend health](http://localhost:3001/health). Run `docker compose logs -f frontend backend` to follow app logs or `docker compose down` to stop the stack.

The backend container runs in production mode. Configure Backblaze B2 to send photos and voice notes. Redis is available on the Compose network.

### Run without Compose

Start PostgreSQL and Redis. Set `DATABASE_URL` and `REDIS_URL` in `backend/.env`. For Redis running on your machine, use `redis://127.0.0.1:6379`.

Start the backend.

```bash
cd backend
npm ci
npx prisma generate
npx prisma migrate deploy
npm run start:dev
```

Start the frontend in a separate terminal from the repository root.

```bash
npm ci
npm run dev
```

The frontend defaults to `http://localhost:3001` for API and Socket.IO traffic. To try matchmaking, create a profile in each of two separate browser profiles, then search from both. The [audio diagnostics page](http://localhost:3000/diagnostic) can help check microphone and playback issues.

## Configuration

[Backend environment template](backend/.env.example) · [Full environment template](.env.example)

| Variable | Where to set it | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Backend | PostgreSQL connection string for Prisma and the API. |
| `REDIS_URL` | Backend | Redis connection for matchmaking, presence, and suggestion limits. Compose defaults to `redis://redis:6379`. |
| `SESSION_SECRET` | Backend | Session signing secret. Set a long random value for hosted deployments. |
| `FRONTEND_URL` or `CORS_ORIGIN` | Backend | Allowed frontend origins. |
| `NEXT_PUBLIC_API_URL` | Frontend | Public API and Socket.IO origin. Set it in root `.env.local` for local development or in the hosted frontend build environment. |
| `NEXT_PUBLIC_BACKEND_URL` | Frontend / Compose | Alias for the public API origin. Compose uses this variable as a build argument. Rebuild the frontend when it changes. |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Backend | Optional Gemini access and model selection. Default model is `gemini-3.1-flash-lite`. |
| `AI_SUGGESTION_COOLDOWN_SECONDS`, `AI_SUGGESTION_DAILY_LIMIT` | Backend | Per-user AI cooldown and daily quota. The code defaults are 10 seconds and 5 requests. |
| `AI_GLOBAL_RPM_LIMIT`, `AI_GLOBAL_RPD_LIMIT` | Backend | Project-wide AI request limits. Defaults are 15 per minute and 500 per day. |
| `B2_ENDPOINT`, `B2_REGION`, `B2_ACCESS_KEY_ID`, `B2_SECRET_ACCESS_KEY`, `B2_BUCKET_NAME` | Backend | S3-compatible settings for the private Backblaze B2 bucket. |

For Compose, set interpolated overrides such as the public API URL and Redis URL through the shell or root `.env`. Put backend secrets in `backend/.env`. Keep keys and credentials out of public frontend variables and version control.

## Architecture and privacy

```mermaid
flowchart LR
    Browser["Next.js browser client"]
    Peer["Peer browser"]
    API["NestJS · REST and Socket.IO"]
    DB[("PostgreSQL · Prisma")]
    Cache[("Redis")]
    Media[("Backblaze B2")]
    AI["Gemini"]

    Browser <-->|REST and Socket.IO| API
    Browser <-->|WebRTC calls| Peer
    Browser <-->|Encrypted media via presigned URLs| Media
    API <--> DB
    API <--> Cache
    API -->|Signs media URLs| Media
    API -->|Recent text on request| AI
```

- **Messages and attachments.** The browser uses Web Crypto with ECDH P-256, HKDF-SHA-256, and AES-256-GCM. Private keys are stored in IndexedDB. Clearing site data or switching browser profiles can make older encrypted messages unreadable.
- **Media uploads.** The API checks chat membership before issuing short-lived storage URLs. The browser encrypts files before upload, and the receiving browser decrypts them.
- **Conversation ideas.** Built-in starters run locally. When you request contextual ideas after three text messages, the browser sends up to 15 recent text messages through the backend to Gemini. A provider failure brings back starter prompts and leaves the user's AI quota untouched.
- **Calls.** Socket.IO handles call signaling and WebRTC carries audio and video. The default configuration uses STUN. Some networks require a TURN relay to connect reliably.

| Path | Contents |
| --- | --- |
| [`app/`](app/) | Next.js routes, layout, and styles |
| [`components/`](components/) | Matchmaking, chat, profiles, and dialogs |
| [`hooks/useVideoCall.ts`](hooks/useVideoCall.ts) | WebRTC connection and call state |
| [`lib/`](lib/) | Browser encryption, media transfers, and client configuration |
| [`backend/src/`](backend/src/) | NestJS API, Socket.IO, and service integrations |
| [`backend/prisma/`](backend/prisma/) | Database schema and migrations |
| [`e2e/`](e2e/) | Playwright browser tests |
| [`docker-compose.yml`](docker-compose.yml) | Local container setup |

For API details, see the [session routes](backend/src/users/users.controller.ts), [media routes](backend/src/media/media.controller.ts), [conversation ideas endpoint](backend/src/gemini/gemini.controller.ts), and [Socket.IO gateway](backend/src/chat/chat.gateway.ts).

## Testing

Run `npm run build` from the repository root to verify the frontend build.

Backend tests create and remove records. Point them at a dedicated test database and Redis instance or logical database. After applying migrations, run from `backend/`.

```bash
npm run build
npm test -- --exclude src/test/e2e-b2-real.spec.ts
```

The excluded live B2 test requires a running backend at `http://localhost:3001` and Backblaze credentials in `backend/.env`. Use a dedicated test bucket if you run it.

Start both apps, then run Playwright from the repository root.

```bash
npx playwright install chromium
npx playwright test --project=chromium-desktop --project=mobile-chromium
```

Set `CHIRP_TEST_BASE_URL` if the frontend runs on a different origin. To include the encrypted-media browser test, configure the backend with placeholder B2 credentials and a test `B2_ENDPOINT`, then set `CHIRP_TEST_STORAGE_URL` to the same origin. The test intercepts storage requests, so it works without a live bucket.

## Deployment

The demo uses Vercel for the Next.js frontend and Render for the NestJS backend. The repository also includes separate Dockerfiles for both services.

1. Provision PostgreSQL and Redis, then apply the Prisma migrations.
2. Set backend environment variables and allow the deployed frontend origin. Keep the Socket.IO endpoint reachable over HTTPS.
3. Build the frontend with the public API origin. Use HTTPS on both services for browser media permissions.
4. For attachments, configure the private B2 bucket's CORS rules to allow presigned `PUT` and `GET` requests from the frontend. For contextual ideas, configure a Gemini key and test generation from the deployed backend.
5. Check `GET /health`. Use two browser profiles to test matchmaking, messaging, attachments, and a call.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| The frontend opens but chat stays disconnected | Check backend health, the frontend's build-time API origin, and the backend's allowed origins. |
| Matchmaking stays in the queue | Confirm Redis connectivity and start a search from two separate browser profiles. |
| Photos or voice notes won't send | In Compose or production, check all five B2 settings and bucket CORS. If only older messages fail to decrypt, check whether the original browser profile still has its IndexedDB keys. |
| Ideas only shows starter prompts | Send three text messages and try again. If Gemini reports a location restriction, check provider access from the deployed backend. [Gemini availability](https://aistudio.google.com/docs/available-regions) |
| Camera or microphone is unavailable | Check permissions and use HTTPS or localhost. If calls work locally but fail across networks, check whether your deployment needs TURN. |

## Contributing

When reporting a bug, include the affected screen, browser, and steps to reproduce. For pull requests, describe the change, list the checks you ran, and include desktop and mobile screenshots for visible UI changes. Use test accounts and keep credentials and private chat content out of reports.
