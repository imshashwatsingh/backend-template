---
name: architecture
description: Overview of the backend-template four-layer modular architecture (Route -> Middleware -> Controller -> Service -> Database) and feature module structure.
---

# Architecture Skill

Use when understanding or extending the backend-template modular architecture.

## Architecture Overview

The application uses a **four-layer pattern** per feature module:

```
Route -> Middleware (auth + validate) -> Controller -> Service -> Database (pg)
```

### Feature Module Structure

Each module lives under `src/modules/` and follows this layout:

```
module/
├── module.routes.js      # Express routes + middleware attachment
├── module.controller.js  # Request parsing, service delegation, ApiResponse
├── module.service.js     # Business logic, database queries (no req/res)
├── dto/                  # Joi validation schemas (extend BaseDto)
├── module.model.js       # SQL table schema documentation (optional)
└── module.middleware.js  # Custom middleware (optional)
```

Only add `model.js`, `middleware.js` or other feature-specific files when the
feature actually needs them. Keep specialized helpers (e.g. exporters) inside
the module they belong to rather than in `src/common`.

### Cross-Cutting Concerns (`src/common/`)

- `config/db.js` — shared `pg.Pool` with SSL enabled in production
- `middleware/validate.middleware.js` — Joi validation using DTOs
- `middleware/logging.middleware.js` — request/response logging
- `middleware/error.middleware.js` — global Express error handler (registered last)
- `utils/api-error.js` — `ApiError` with HTTP status factories
- `utils/api-response.js` — `ApiResponse.ok()` / `ApiResponse.created()`
- `utils/jwt.utils.js` — JWT sign/verify for access and refresh tokens
- `dto/base.dto.js` — base class with `static validate(data)`

### Request Lifecycle

1. `src/app.js` applies global middleware: JSON parsing, CORS, request logging
2. Router matches the path and runs `authenticate` (where required) + `validate(Dto)`
3. Controller calls a service, which runs parameterized SQL against the pool
4. The global error handler converts thrown `ApiError` instances into a
   consistent JSON envelope

### Key Conventions

- DTOs extend `BaseDto` and override the static `schema` (Joi). `validate()`
  collects all errors (`abortEarly: false`) and strips unknown keys
  (`stripUnknown: true`).
- Errors: throw `ApiError`; the global handler returns `{ success: false, message }`.
- Responses: use `ApiResponse.ok(res, ...)` / `ApiResponse.created(res, ...)`.
- Authentication: Bearer access token verified by `authenticate()`, which
  attaches the reloaded user to `req.user`.
- Services never touch `req`/`res`; they throw `ApiError` and return plain data.
- All user-scoped queries filter by `user_id`.
