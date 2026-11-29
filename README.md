# PETTEL

<p align="center">
  <img src="frontend/public/pettel-logo.png" alt="PETTEL logo" width="220" />
</p>

**A pet care and sitter booking platform for Da Nang, Vietnam** — connecting pet parents with caregivers through service discovery, sitter profiles, availability scheduling, booking and in-app communication, care updates, reviews, and moderation workflows.

## Note

**Project Demo Video:** [Watch the PETTEL demo](https://youtu.be/gry7uHKLkU8)

## Product Screenshots

| PETTEL homepage                                           | Service discovery                                                    |
| --------------------------------------------------------- | -------------------------------------------------------------------- |
| ![PETTEL homepage](docs/screenshots/product/homepage.png) | ![Service discovery](docs/screenshots/product/service-discovery.png) |

| Sitter service detail                                                        | Admin overview                                                 |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------- |
| ![Sitter service detail](docs/screenshots/product/sitter-service-detail.png) | ![Admin overview](docs/screenshots/product/admin-overview.png) |

<details>
<summary>More product and admin screenshots</summary>

### About PETTEL

![About PETTEL](docs/screenshots/product/about-pettel.png)

### Mission and care principles

| Our story                                                               | Care principles                                                         |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| ![PETTEL mission and story](docs/screenshots/product/mission-story.png) | ![PETTEL care principles](docs/screenshots/product/care-principles.png) |

### Admin workflows

| Sitter review queue                                                      | Community safety                                                       |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| ![Sitter review queue](docs/screenshots/product/sitter-review-queue.png) | ![Admin safety and reports](docs/screenshots/product/admin-safety.png) |

</details>

## 1. Tech Stack & Runtime Versions

| Layer                   | Technology                                          | Version / runtime                                            |
| ----------------------- | --------------------------------------------------- | ------------------------------------------------------------ |
| Backend API             | Laravel, PHP, Sanctum, Socialite                    | Laravel 13, PHP 8.3+                                         |
| Admin portal            | Filament                                            | Filament 5                                                   |
| Database                | MySQL                                               | MySQL 8.4                                                    |
| Frontend web            | Next.js App Router, React, TypeScript, Tailwind CSS | Next.js 16, React 19, Tailwind CSS 4, Node.js 22 recommended |
| Cache, queue & realtime | Redis, Laravel Reverb                               | Redis 7, Reverb 1                                            |
| API documentation       | Scramble / OpenAPI                                  | Generated from Laravel API definitions                       |
| Local orchestration     | Docker Compose                                      | Docker Engine/Desktop with Compose plugin                    |
| Testing & quality       | PHPUnit, Pint, Larastan, Vitest, ESLint             | PHPUnit 12, PHPStan via Larastan, Vitest 5                   |

## 2. Project Structure

- backend/ — Laravel API, domain logic, policies, migrations, seeders, jobs, monitoring and PHP tests.
- frontend/ — Next.js application for public discovery, pet parent and caregiver workflows, chat and admin portal.
- docs/ — Product, module, workflow, architecture, database, implementation and acceptance documentation.
- docs/screenshots/product/ — Selected product screenshots used in this README.
- .github/workflows/ — Continuous integration workflows.
- compose.yaml — Local application stack: Next.js web, Laravel API, MySQL, Redis, queue worker, scheduler, Reverb and Mailpit.
- compose.test.yaml — Isolated MySQL test database and backend test/quality job.

## 3. Clean-Machine Setup

### 3.1 Prerequisites

- Docker Desktop (Windows/macOS) or Docker Engine with the Docker Compose plugin.
- Git to clone the repository.
- For frontend development outside Docker: Node.js 22.x and npm.
- For backend development outside Docker: PHP 8.3+ with Laravel-required extensions and Composer 2.x.

### 3.2 Start the complete application with Docker

From the repository root:

    git clone <repository-url>
    cd PETTEL
    Copy-Item backend/.env.example .env

Generate a local application key before starting the stack. Build the backend image, print a fresh key, and place that value in APP_KEY in the root .env file:

    docker compose build backend
    docker compose run --rm --no-deps backend php artisan key:generate --show

Then start the containers and initialize the database:

    docker compose up -d --build
    docker compose exec backend php artisan migrate --force
    docker compose exec backend php artisan db:seed --force

Open the application at [http://localhost:3000](http://localhost:3000). The Laravel API is served at [http://localhost:8080](http://localhost:8080), Reverb is exposed on port 8081, and Mailpit is available at [http://localhost:8025](http://localhost:8025).

The first Docker build can take several minutes. Subsequent starts can use docker compose up -d. To rebuild only the Next.js web container after frontend changes, run docker compose up -d --build web.

### 3.3 Frontend hot-reload development

Start backend services from the repository root, then run Next.js locally:

    docker compose up -d db redis backend frontend worker scheduler reverb
    Copy-Item frontend/.env.example frontend/.env.local
    cd frontend
    npm install
    npm run dev

Open [http://localhost:3000](http://localhost:3000). The web container also uses port 3000, so stop it before starting the local dev server with docker compose stop web. Stop the local server before restarting the containerized web service.

### 3.4 Frontend production build

    cd frontend
    npm ci
    npm run lint
    npm run typecheck
    npm test
    npm run build

## 4. Environment Variables (Names Only — No Secrets)

Use backend/.env.example as the backend and Compose starting point, and frontend/.env.example for local frontend development. Keep credentials and secret values in local environment files or a secret manager; never commit them.

### 4.1 Backend and Docker Compose

| Variable names                                                                                                                                                                                                                  | Purpose                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| APP_NAME, APP_ENV, APP_KEY, APP_DEBUG, APP_URL, APP_LOCALE, FRONTEND_URL                                                                                                                                                        | Application identity, key, environment, locale and frontend origin |
| APP_PORT, FRONTEND_PORT                                                                                                                                                                                                         | Host ports for the Laravel/Nginx endpoint and Next.js web app      |
| DB_CONNECTION, DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD, DB_ROOT_PASSWORD                                                                                                                                        | MySQL connection and local database credentials                    |
| REDIS_CLIENT, REDIS_HOST, REDIS_PORT, REDIS_PASSWORD, REDIS_QUEUE_RETRY_AFTER                                                                                                                                                   | Redis cache and queue connection                                   |
| SESSION_DRIVER, SESSION_LIFETIME, SESSION_SECURE_COOKIE, SESSION_DOMAIN, SANCTUM_STATEFUL_DOMAINS                                                                                                                               | Session and Sanctum SPA authentication settings                    |
| CACHE_STORE, QUEUE_CONNECTION, BROADCAST_CONNECTION, FILESYSTEM_DISK                                                                                                                                                            | Cache, async work, realtime transport and file storage drivers     |
| REVERB_APP_ID, REVERB_APP_KEY, REVERB_APP_SECRET, REVERB_HOST, REVERB_PORT, REVERB_SCHEME                                                                                                                                       | Laravel Reverb server configuration                                |
| MAIL_MAILER, MAIL_HOST, MAIL_PORT, MAIL_USERNAME, MAIL_PASSWORD, MAIL_FROM_ADDRESS, MAIL_FROM_NAME, RESEND_API_KEY                                                                                                              | Local Mailpit and optional outbound email provider configuration   |
| GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI                                                                                                                                                                     | Optional Google sign-in integration                                |
| PETTEL_ADMIN_EMAIL, PETTEL_ADMIN_PASSWORD, PETTEL_SUPPORT_EMAIL, PETTEL_SUPPORT_PASSWORD                                                                                                                                        | Optional local staff account seeding/configuration                 |
| LOG_CHANNEL, LOG_STACK, LOG_LEVEL, LOG_SLACK_WEBHOOK_URL, LOG_SLACK_LEVEL                                                                                                                                                       | Application logging and optional Slack log channel                 |
| TELESCOPE_ENABLED                                                                                                                                                                                                               | Local diagnostics access via Laravel Telescope                     |
| SLOW_QUERY_ALERTS_ENABLED, SLOW_QUERY_THRESHOLD_MS, SLOW_QUERY_ALERT_COOLDOWN_SECONDS                                                                                                                                           | Slow-query alert configuration                                     |
| SERVER_RESOURCE_ALERTS_ENABLED, SERVER_CPU_ALERT_THRESHOLD, SERVER_MEMORY_ALERT_THRESHOLD, SERVER_DISK_ALERT_THRESHOLD, SERVER_NETWORK_ALERT_BYTES_PER_MINUTE, SERVER_NETWORK_INTERFACE, SERVER_RESOURCE_ALERT_COOLDOWN_SECONDS | Server resource monitoring and alert thresholds                    |

### 4.2 Frontend

| Variable names                                                               | Purpose                                         |
| ---------------------------------------------------------------------------- | ----------------------------------------------- |
| NEXT_PUBLIC_API_URL                                                          | Laravel API origin used by the browser          |
| NEXT_PUBLIC_REVERB_APP_KEY, NEXT_PUBLIC_REVERB_HOST, NEXT_PUBLIC_REVERB_PORT | Public connection settings for realtime updates |

## 5. Database, Seeders, Workers & Scheduler

### 5.1 Database and demo data

The local stack uses MySQL 8.4 and Redis 7. Laravel migrations create the application schema. DatabaseSeeder runs the demo, staff account and sitter catalog seeders:

    docker compose exec backend php artisan migrate --force
    docker compose exec backend php artisan db:seed --force

The seeders provide local demo data. Keep demo accounts and passwords restricted to a local/test database; do not reuse them in a public or production deployment.

### 5.2 Background processes

The standard Compose stack starts the worker and scheduler services automatically. To inspect them:

    docker compose logs -f worker scheduler

To list scheduled Artisan tasks:

    docker compose exec backend php artisan schedule:list

### 5.3 Entity-relationship design

The database design document contains the Mermaid ER diagram, entity details, keys and integrity rules: [Database Design](<docs/08 — Architecture & Technical Design/database design.md>). It describes the intended P0 schema; consult migrations and tests for the schema currently implemented in code.

## 6. API, Caching, Authentication & Monitoring

- Laravel serves the API and the Next.js frontend consumes it. Scramble generates the OpenAPI documentation from Laravel API definitions; see [http://localhost:8080/docs/api](http://localhost:8080/docs/api) and the [frontend/backend integration notes](docs/frontend-backend-integration.md).
- Browser authentication uses Laravel Sanctum's session and CSRF flow. API tokens use Sanctum; configure their abilities and expiry through the backend implementation.
- Redis backs cache, queues and sessions in the Docker setup. Laravel Reverb provides realtime events; chat has polling fallback.
- Filament provides the admin portal. Telescope and Pulse are backend operational tools, gated by the application's access controls and environment configuration.
- Payment is sandbox/demo only. The app does not process real payments. Video-call/live-camera screens are simulations, and the map is illustrative rather than live GPS/radius search.

## 7. Testing & Quality Commands

### Backend

Run the isolated MySQL-backed PHPUnit suite and backend static/style checks using the test Compose file:

    docker compose -f compose.test.yaml up --build --abort-on-container-exit --exit-code-from test test
    docker compose -f compose.test.yaml down

Coverage output is written under artifacts/coverage/. For commands inside an existing backend container:

    docker compose exec backend php artisan test
    docker compose exec backend composer lint:check
    docker compose exec backend composer types:check

### Frontend

    cd frontend
    npm run lint
    npm run typecheck
    npm test
    npm run build

## 8. Project Documentation & Evidence

| Topic                                | Reference                                                                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| Product documentation index          | [PETTEL Documentation Index](<docs/00 — PETTEL Documentation Index.md>)                                                        |
| Database design and ERD              | [Database Design](<docs/08 — Architecture & Technical Design/database design.md>)                                              |
| Docker topology and deployment       | [Docker Topology & Deployment Design](<docs/08 — Architecture & Technical Design/09 — Docker Topology & Deployment Design.md>) |
| Frontend/backend integration         | [Integration notes](docs/frontend-backend-integration.md)                                                                      |
| Submission checklist                 | [Submission checklist](docs/submission-checklist.md)                                                                           |
| Local verification report            | [Submission verification](docs/submission-verification.md)                                                                     |
| Frontend route and development guide | [Frontend README](frontend/README.md)                                                                                          |

The docs/ directory contains implementation and acceptance evidence. Refer to the linked checklist and verification report for the current evidence inventory and known limitations.

## Demo Accounts (Local/Test Only)

These accounts are created by DemoSeeder and all use the local-only password shown below. Do not use them in a public or production environment.

| Account                | Role                     | Password     |
| ---------------------- | ------------------------ | ------------ |
| owner@example.test     | Pet parent               | DemoOnly123! |
| caregiver@example.test | Pet parent and caregiver | DemoOnly123! |
| admin@example.test     | Admin                    | DemoOnly123! |

## Nhóm phát triển

PETTEL được thực hiện trong học phần **Advanced Web — CSB35050, VNUK**. Issues, pull requests and code contributions are tracked in the repository's Git history and project documentation.
