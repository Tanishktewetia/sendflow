# SendFlow

[![Backend CI](https://github.com/Tanishktewetia/sendflow/actions/workflows/backend-ci.yml/badge.svg)](https://github.com/Tanishktewetia/sendflow/actions/workflows/backend-ci.yml)
[![Live demo](https://img.shields.io/badge/demo-live-22c55e?logo=vercel&logoColor=white)](https://sendflow-delta.vercel.app)
![Java 17](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot 3.2](https://img.shields.io/badge/Spring%20Boot-3.2-6DB33F?logo=springboot&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?logo=postgresql&logoColor=white)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**Live demo:** [sendflow-delta.vercel.app](https://sendflow-delta.vercel.app)

A full-stack bulk email campaign platform with CSV upload, queue-based execution, campaign runtime logs, dashboard stats, and provider-based sending.

## Table of Contents
- Overview
- Features
- Screenshots
- Tech Stack
- Project Structure
- Prerequisites
- Installation
- Configuration
- Run Locally
- API Overview
- Database Migrations
- Testing
- Deployment Notes
- Troubleshooting
- Contributing
- License

## Overview
SendFlow lets you upload recipient CSVs, create campaigns, select/verify providers, run queued sends, and monitor live status from the dashboard.

## Features
- User authentication (register/login/OTP/password reset)
- CSV upload and queue management
- Campaign execution with pause/resume/reprocess support
- Runtime terminal logs and activity feed
- Dashboard stats (today and lifetime)
- Provider verification and secure credential storage
- Account/profile management and account deletion

## Screenshots

| Landing page | Sign in |
| --- | --- |
| ![Landing page](docs/screenshots/landing.png) | ![Sign in](docs/screenshots/sign-in.png) |

| Dashboard, campaign running | Live runtime log |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.jpg) | ![Runtime log](docs/screenshots/logs.jpg) |

Screenshots use demo data and `example.com` recipients.

## Tech Stack
- Backend: Java 17, Spring Boot, Spring Security, JPA, Maven, Flyway
- Frontend: HTML, CSS, Vanilla JavaScript
- Database: PostgreSQL-compatible schema via Flyway SQL migrations

## Project Structure
- `backend/` Spring Boot API and business logic
- `frontend/` static web app
- `backend/src/main/resources/db/migration/` SQL schema migrations
- `SQL_SCHEMA_FINAL.sql` consolidated schema reference

## Prerequisites
- Java 17+
- Maven 3.8+
- Python 3 (for static frontend hosting)
- PostgreSQL (or compatible DB) configured for backend

## Installation
```bash
cd backend
mvn clean install
```

## Configuration
Set backend values in `backend/src/main/resources/application.properties`:
- DB connection
- JWT/auth settings
- Mail/provider settings
- CORS/frontend origin

## Run Locally
1. Start backend:
```bash
cd backend
mvn spring-boot:run
```
2. Start frontend:
```bash
cd frontend
python -m http.server 3000
```
3. Open:
- Frontend: `http://localhost:3000`
- Health: `http://localhost:8080/api/emails/health`

## API Overview
Primary routes are under `/api`, including:
- `/api/auth/*`
- `/api/csv/*`
- `/api/campaign-queue/*`
- `/api/emails/*`
- `/api/users/*`

## Database Migrations
Flyway SQL files are in:
- `backend/src/main/resources/db/migration/`

Apply automatically on backend startup when Flyway is enabled.

## Testing
Manual and ad-hoc test scripts may exist locally. For production workflow, use:
- backend compile: `mvn -q -DskipTests compile`
- endpoint checks via your preferred API client

## Deployment Notes
- Build backend jar with `mvn clean package`
- Serve frontend through any static web server
- Configure environment-specific DB, auth, and CORS values

### Frontend API Base URL
- Local development uses `http://localhost:8080/api` automatically.
- Production uses `https://sendflow-backend.onrender.com/api` by default.
- If your Render URL is different, set `window.__API_BASE_URL__` before `frontend/js/api-config.js` loads, or save a `api_base_url_override` value in localStorage for quick testing.

### Backend on Render
If Render does not show a Java runtime option, use Docker.

1. Create a new Web Service in Render and connect this repository.
2. Choose `Docker` as the runtime.
3. Set root directory to `backend`.
4. Use `backend/Dockerfile` as the image source.
5. Health check path: `/api/emails/health`
6. Add required environment variables:
	- `DB_USERNAME` (Supabase pooler user: `postgres.<project-ref>`, not plain `postgres`)
	- `DB_PASSWORD`
	- `JWT_SECRET`
	- `SUPABASE_API_KEY` (Supabase secret key, format `sb_secret_...`; the legacy anon/service_role JWT keys are revoked and will not work)
	- `SUPABASE_S3_ACCESS_KEY`
	- `SUPABASE_S3_SECRET_KEY`
	- `RESEND_API_KEY`
	- `RESEND_FROM_EMAIL`
	- `CORS_ALLOWED_ORIGIN_PATTERNS` (example: `https://*.vercel.app,https://your-frontend-domain.vercel.app,http://localhost:3000`)

Docker service notes:
- The Dockerfile runs the app on Render's `PORT` value automatically.
- Local development still uses `mvn spring-boot:run` on `8080`.

### CI/CD
- `.github/workflows/backend-ci.yml` runs on every push and pull request to `main`: it builds and tests the backend with Maven, then builds the Docker image.
- Render auto-deploys `main`. Set the service's Auto-Deploy to **After CI checks pass** (Settings → Build & Deploy) so a push only goes live once CI is green.
- Workflow: open a PR → CI runs → merge (or push) to `main` → CI passes → Render deploys.

## Troubleshooting
- Port 8080 busy: stop prior backend process
- Port 3000 busy: run frontend on another port
- Login/auth issues: verify backend logs and JWT config
- Provider verification issues: recheck provider credentials and outbound network rules

## Contributing
1. Create a branch
2. Make focused changes
3. Verify backend compiles
4. Open a pull request with clear testing notes

## License
Released under the [MIT License](LICENSE).
