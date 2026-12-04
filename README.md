<div align="center">

<a href="https://sendflow-delta.vercel.app">
  <img src="docs/readme/banner.svg" alt="SendFlow: bulk email that you can watch run" width="100%">
</a>

<br>

[![Backend CI](https://github.com/Tanishktewetia/sendflow/actions/workflows/backend-ci.yml/badge.svg)](https://github.com/Tanishktewetia/sendflow/actions/workflows/backend-ci.yml)
[![Live demo](https://img.shields.io/badge/demo-live-10b981?logo=vercel&logoColor=white)](https://sendflow-delta.vercel.app)
![Java 17](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot 3.2](https://img.shields.io/badge/Spring%20Boot-3.2-6DB33F?logo=springboot&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Render-2496ED?logo=docker&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**[Live demo](https://sendflow-delta.vercel.app)** ·
[Features](#features) ·
[Screenshots](#screenshots) ·
[Architecture](#architecture) ·
[Getting started](#getting-started) ·
[API](#api)

</div>

SendFlow is a full-stack bulk email platform. You upload a recipient CSV,
write one template with merge tags, and send it through your own Gmail,
Outlook, SMTP or Resend account. A queue works through each list one row at a
time. Every send and failure streams to a live log, and you can pause a
campaign at any row and resume it later from the same place.

> The live demo runs on Render's free plan. If the backend has been idle, the
> first request can take up to a minute while it wakes up.

## See it run

<div align="center">
  <img src="docs/readme/demo.gif" alt="A 48-row campaign running: the dashboard counts up, the runtime log streams each send, and the queue offers the next list when it finishes" width="100%">
  <br>
  <sub>A 48-row campaign: progress on the dashboard, every row in the runtime log, then the queue offers the next list.</sub>
</div>

<br>

<img src="docs/readme/pipeline.svg" alt="How a campaign runs: connect a sender, upload a CSV, write once, start, watch it run" width="100%">

## Highlights

<table>
  <tr>
    <td width="33%" valign="top">
      <h4>Your sender, not ours</h4>
      Connect Gmail, Outlook, any SMTP host or a Resend API key. Each one is
      checked with a test email before it can be used, and its credentials are
      stored AES-encrypted.
    </td>
    <td width="33%" valign="top">
      <h4>A queue you can stop</h4>
      Up to five CSV lists run in order. Pause at any row, resume from that
      row, reprocess a finished list or send to a row range only.
    </td>
    <td width="33%" valign="top">
      <h4>Nothing happens silently</h4>
      Every row writes a runtime event. The dashboard and the log terminal poll
      them every 1.5 seconds, and the log exports to a file.
    </td>
  </tr>
</table>

## Features

- **Accounts.** Register with an emailed one-time code, sign in with JWT,
  reset a forgotten password, change it, upload an avatar, or delete the
  account. Passwords are hashed with BCrypt.
- **Email providers.** Add several senders and pick a default, or have SendFlow
  ask which one to use each time you press Start. Credentials are encrypted
  with AES-256 before they reach the database.
- **CSV upload.** Drag and drop a `.csv` up to 10 MB with `name` and `email`
  columns, plus optional `company`, `customField1` and `customField2`. You see
  a preview before you confirm, and the file is stored in Supabase Storage.
- **Compose once.** Write the subject and body with `{{name}}`, `{{email}}` and
  the other column tags. A live preview shows the message, and drafts save
  locally as you type and to the server on demand.
- **Queue-based sending.** A Spring `@Async` executor sends one row at a time
  and checks the queue's status before every row, so a pause takes effect
  within one email. Resume picks up at the stored row.
- **Live dashboard.** Current progress, the sender in use, the next list, and
  sent, failed and success-rate counters for today and lifetime, backed by
  daily and yearly stats tables.
- **Runtime log.** A terminal-style view of every status change, send and
  failure with the reason, colour-coded and exportable.
- **Guided tour.** First-time users get a 12-step walkthrough of a full
  campaign.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/landing.png" alt="Landing page"></td>
    <td width="50%"><img src="docs/screenshots/sign-in.png" alt="Sign in"></td>
  </tr>
  <tr>
    <td align="center"><b>Landing page</b></td>
    <td align="center"><b>Sign in</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/dashboard.png" alt="Dashboard with a campaign running"></td>
    <td><img src="docs/screenshots/logs.png" alt="Live runtime log"></td>
  </tr>
  <tr>
    <td align="center"><b>Dashboard</b>, campaign running</td>
    <td align="center"><b>Runtime log</b>, a failed row in red</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/compose.png" alt="Compose a template with merge tags"></td>
    <td><img src="docs/screenshots/recipients.png" alt="CSV upload and queue"></td>
  </tr>
  <tr>
    <td align="center"><b>Compose</b> with merge tags</td>
    <td align="center"><b>Recipients</b>: upload and queue</td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/providers.png" alt="Email provider settings"></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><b>Settings</b>: email providers and the default sender</td>
  </tr>
</table>

<sub>Screenshots use demo data and <code>example.com</code> addresses.</sub>

## Architecture

<img src="docs/readme/architecture.svg" alt="Architecture: a static frontend on Vercel calls a Spring Boot API on Render, which stores data in Supabase Postgres and Storage and sends each email through the user's own provider" width="100%">

| Layer | Technology |
| --- | --- |
| Frontend | HTML, CSS and vanilla JavaScript, served as static files from Vercel |
| API | Java 17, Spring Boot 3.2, Spring Security with JWT (jjwt 0.12), Spring Data JPA |
| Sending | Jakarta Mail for Gmail, Outlook and custom SMTP; Resend over HTTPS |
| Campaign engine | `@Async` executor, row-by-row with merge-tag substitution and pause checks |
| Database | PostgreSQL on Supabase, schema managed by 13 Flyway migrations |
| File storage | Supabase Storage through its S3-compatible API (CSV files and avatars) |
| CSV parsing | OpenCSV and Apache Commons CSV |
| Hosting | Docker image on Render, auto-deployed after CI passes; frontend on Vercel |

### Life of a campaign

```mermaid
sequenceDiagram
    autonumber
    actor U as You
    participant FE as Web app
    participant API as Spring Boot API
    participant DB as Postgres
    participant EX as Campaign executor
    participant P as Your provider

    U->>FE: Press Start campaign
    FE->>API: POST /campaign-queue/start-from-csv-upload
    API->>DB: Create queue entry (PROCESSING)
    API-->>EX: Run asynchronously
    API-->>FE: queueId
    loop every row in range
        EX->>DB: Still PROCESSING?
        alt paused or deleted
            EX->>DB: Save current row, stop
        else running
            EX->>EX: Fill {{name}}, {{email}}, ...
            EX->>P: Send one email
            P-->>EX: Accepted or error
            EX->>DB: Append runtime event, update counters
        end
    end
    EX->>DB: COMPLETED
    loop every 1.5 s while running
        FE->>API: GET /{queueId}/status and /{queueId}/events
        API-->>FE: Progress and new log lines
    end
```

### Campaign states

| State | Meaning |
| --- | --- |
| `QUEUED` | Waiting in the queue behind the running list |
| `PROCESSING` | The executor is sending; progress and events update live |
| `PAUSED` | Stopped at a stored row; Resume continues from there |
| `REPROCESSING` | A finished or failed list was sent back through the queue |
| `COMPLETED` | Every row in the range was attempted |
| `FAILED` | The run stopped on an error before finishing |

## Getting started

Requirements: Java 17+, Maven 3.8+, Python 3 (any static server works for the
frontend) and a PostgreSQL database. The project is set up for Supabase, which
also provides the file storage.

```bash
git clone https://github.com/Tanishktewetia/sendflow.git
cd sendflow
cp .env.example .env
```

Fill in `.env` (the names match what `application.properties` reads):

| Variable | What it is |
| --- | --- |
| `DB_USERNAME`, `DB_PASSWORD` | Supabase pooler credentials. The user is `postgres.<project-ref>`, not plain `postgres` |
| `JWT_SECRET` | At least 32 bytes, for example `openssl rand -base64 48` |
| `SUPABASE_API_KEY` | Supabase secret key (`sb_secret_...`). The legacy anon and service_role JWT keys are revoked and will not work |
| `SUPABASE_S3_ACCESS_KEY`, `SUPABASE_S3_SECRET_KEY` | Storage S3 credentials for the CSV and avatar buckets |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | Used for system email: sign-up codes, verification and password reset |
| `SMTP_USERNAME`, `SMTP_PASSWORD` | Optional default SMTP fallback |
| `CORS_ALLOWED_ORIGIN_PATTERNS` | Optional. Defaults allow `localhost:3000` and `*.vercel.app` |

Start the backend. Flyway applies the migrations on startup.

```bash
cd backend
mvn spring-boot:run
```

In a second terminal, serve the frontend:

```bash
cd frontend
python3 -m http.server 3000
```

Open http://localhost:3000. The frontend calls `http://localhost:8080/api`
when it runs on localhost. The health check is at
http://localhost:8080/api/emails/health.

To try a campaign: add a provider under **Account & settings**, upload a CSV
on **Recipients**, write the email on **Compose**, then press **Start
campaign**.

## API

All routes live under `/api` and, apart from sign-up, sign-in and the health
check, need an `Authorization: Bearer <jwt>` header.

<details>
<summary><b>Main routes</b></summary>

<br>

| Area | Routes |
| --- | --- |
| Auth | `POST /auth/register`, `/auth/verify-otp`, `/auth/login`, `/auth/forgot-password`, `/auth/reset-password`, `GET /auth/me` |
| CSV queue | `GET /csv/queue`, `POST /csv/queue/{id}`, `POST /csv/queue/reorder/{id}`, `DELETE /csv/queue/{id}` |
| Campaign queue | `POST /campaign-queue/start-from-csv-upload`, `POST /campaign-queue/{id}/pause`, `/resume`, `/reset`, `/reprocess` |
| Live data | `GET /campaign-queue/{id}/status`, `GET /campaign-queue/{id}/events?afterSeq=`, `GET /campaign-queue/events/recent`, `GET /campaign-queue/events/export`, `GET /campaign-queue/dashboard-stats` |
| Drafts | `POST /campaigns/draft/save`, `GET /campaigns/draft/latest`, `DELETE /campaigns/draft` |
| Providers | `GET/POST /email-providers`, `POST /email-providers/verify/{smtp,resend,outlook}`, `POST /email-providers/confirm`, `POST /email-providers/{id}/set-as-default`, `PUT /email-providers/{id}/credentials` |
| Users | `GET/PUT /users/profile`, `POST /users/change-password`, `POST /users/avatar/upload`, `GET/POST /users/email-selection-preference`, `DELETE /users/delete-account` |
| Health | `GET /emails/health` |

</details>

## Project structure

```
backend/
  src/main/java/com/javamailer/
    controller/        REST endpoints (auth, csv queue, campaign queue, providers, users)
    service/           campaign executor, queue, CSV parsing, storage, stats, system email
    util/              Gmail, Outlook, SMTP and Resend senders, provider factory, AES encryption
    security/          JWT filter, token provider, Spring Security config
    entity/            JPA entities
    repository/        Spring Data repositories
  src/main/resources/
    db/migration/      Flyway SQL migrations
  Dockerfile           image used by Render
frontend/
  index.html           landing page
  auth.html            sign in, sign up and OTP
  app.html             dashboard, compose, recipients, logs, settings
  js/                  app logic, API config, guided tour
docs/                  README images
render.yaml            Render service definition
SQL_SCHEMA_FINAL.sql   consolidated schema reference
```

## Deployment

<details>
<summary><b>Backend on Render (Docker)</b></summary>

<br>

1. Create a Web Service in Render and connect this repository.
2. Choose **Docker** as the runtime and set the root directory to `backend`.
3. Use `backend/Dockerfile`. The container listens on Render's `PORT`.
4. Set the health check path to `/api/emails/health`.
5. Add the environment variables from [Getting started](#getting-started).
   For `CORS_ALLOWED_ORIGIN_PATTERNS`, include your frontend's domain, for
   example `https://*.vercel.app,https://your-frontend.vercel.app,http://localhost:3000`.

`render.yaml` describes the same service.

</details>

<details>
<summary><b>Frontend on Vercel or any static host</b></summary>

<br>

Deploy the `frontend/` folder as static files. In production the app calls
`https://sendflow-backend.onrender.com/api`. If your backend lives elsewhere,
set `window.__API_BASE_URL__` before `frontend/js/api-config.js` loads, or store
an `api_base_url_override` value in `localStorage` for a quick test.

</details>

<details>
<summary><b>CI/CD</b></summary>

<br>

`.github/workflows/backend-ci.yml` runs on every push and pull request to
`main`. It builds the backend with `mvn verify` and then builds the Docker
image. Render auto-deploys `main` with Auto-Deploy set to **After CI checks
pass**, so a push only goes live once CI is green.

The backend has no automated test suite yet, so CI checks that it compiles
and that the image builds.

</details>

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Port 8080 or 3000 already in use | Stop the old process or serve the frontend on another port |
| Sign-in fails or redirects back | Check the backend logs and that `JWT_SECRET` is set |
| Provider verification fails | Recheck the credentials. Gmail and Outlook need an app password, and the host must allow outbound SMTP on port 587 |
| Storage errors on upload | Use the `sb_secret_...` key and the Storage S3 keys, not the legacy JWT keys |
| Database connection refused | Use the pooler host and the `postgres.<project-ref>` user |

## Responsible use

Send only to people who agreed to hear from you, and stay within your
provider's sending limits. Gmail and Outlook cap daily sends on personal
accounts, and providers may suspend accounts that send unsolicited mail.

## Contributing

1. Create a branch.
2. Keep changes focused.
3. Make sure the backend compiles: `cd backend && mvn -q -DskipTests compile`.
4. Open a pull request with notes on how you tested it.

## License

Released under the [MIT License](LICENSE).

<div align="center">
<br>
<sub>Built by Tanishk · <a href="#readme">Back to top</a></sub>
</div>
