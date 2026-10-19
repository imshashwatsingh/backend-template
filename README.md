# backend-template

A production-ready Express (ES modules) backend scaffold organized around a
feature-oriented, modular architecture:

```
Route -> Middleware (auth + validate) -> Controller -> Service -> PostgreSQL (pg)
```

It is intentionally simple. There are no repositories, use-cases, entities,
mappers, DI containers or ORMs. Business logic lives in feature services that
talk to a shared `pg` pool.

## Requirements

- Node.js 18+ (uses ES modules and Express 5)
- A PostgreSQL database (only required for the DB-backed routes)

## Project structure

```
server.js                       # server bootstrap (env, listen, serverless export)
src/
  app.js                        # Express composition root
  common/
    config/db.js                # shared pg Pool
    dto/base.dto.js             # BaseDto (Joi schema + validate)
    middleware/
      error.middleware.js
      logging.middleware.js
      validate.middleware.js
    utils/
      api-error.js
      api-response.js
      jwt.utils.js
  modules/
    health/                     # health.controller/service/routes
    auth/                       # controller/middleware/model/routes/service + dto/
    example/                    # controller/model/routes/service + dto/
```

Every feature owns its own routes, controller, service, DTOs and (optionally)
model/middleware. Shared, cross-cutting infrastructure lives under `src/common`
and must not contain business logic.

## Setup

```bash
npm install
cp .env.example .env      # then fill in real values
npm run dev               # nodemon, or: npm start
```

The server starts even if the database is unreachable (the pool connects
lazily), so `GET /` and `GET /health` work immediately.

### Database notes

- The `pg` pool connects lazily. The server boots and `/` + `/health` work even
  when the database is unavailable; DB errors only surface on DB-backed routes.
- On startup the config logs `[timestamp] Database pool initialized`; the first
  successful connection logs `[timestamp] Database connected`.
- `sslmode=require`, `prefer` and `verify-ca` in `DATABASE_URL` are normalized to
  `verify-full` (identical TLS behavior) to silence pg's deprecation warning.
  For cloud databases prefer `sslmode=verify-full` explicitly.
- No migrations are bundled; create the tables using the SQL in
  [Database schema](#database-schema).

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | no | HTTP port (default `3000`) |
| `NODE_ENV` | no | `production` enables SSL for the pg pool |
| `DATABASE_URL` | yes (for DB routes) | PostgreSQL connection string |
| `JWT_ACCESS_SECRET` | yes | Secret for access tokens |
| `JWT_ACCESS_EXPIRES_IN` | no | Access token lifetime (default `15m`) |
| `JWT_REFRESH_SECRET` | yes | Secret for refresh tokens |
| `JWT_REFRESH_EXPIRES_IN` | no | Refresh token lifetime (default `7d`) |
| `CORS_ORIGINS` | no | Comma-separated allowed frontend origins |

## Database schema

This scaffold does not include migrations (matching the reference
architecture). Run the following SQL against your database once. The same
schema is documented alongside each feature in its `*.model.js` file.

```sql
-- Enable UUID generation (built into PostgreSQL 13+ as gen_random_uuid()).
-- For older versions enable the pgcrypto extension:
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text UNIQUE NOT NULL,
    full_name text NOT NULL,
    password_hash text NOT NULL,
    role text NOT NULL DEFAULT 'user',
    refresh_token text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE examples (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);
```

## Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/` | no | Welcome message |
| GET | `/health` | no | Health probe |
| POST | `/api/auth/register` | no | Register (`name`, `email`, `password`) |
| POST | `/api/auth/login` | no | Login (`email`, `password`) |
| POST | `/api/auth/refresh-token` | no | Exchange refresh token for an access token |
| GET | `/api/auth/me` | yes | Current user |
| POST | `/api/auth/logout` | yes | Invalidate stored refresh token |
| POST | `/api/examples` | yes | Create example |
| GET | `/api/examples` | yes | List examples |
| GET | `/api/examples/:id` | yes | Get example |
| PUT | `/api/examples/:id` | yes | Update example |
| DELETE | `/api/examples/:id` | yes | Soft-delete example |

Protected routes expect `Authorization: Bearer <accessToken>`.

## Request logging

`src/common/middleware/logging.middleware.js` logs each request on arrival and
again on the response `finish` event with status and duration. `/favicon.ico`
is skipped to avoid noise from automatic browser requests.

## Adding a new module

1. Create `src/modules/<feature>/` with `*.routes.js`, `*.controller.js`,
   `*.service.js` and a `dto/` folder.
2. Define request DTOs by extending `BaseDto` with a Joi `schema`.
3. Throw `ApiError` from services; format successes with `ApiResponse`.
4. Mount the router in `src/app.js`.

## Author

Shashwat Singh

## License

MIT © Shashwat Singh
