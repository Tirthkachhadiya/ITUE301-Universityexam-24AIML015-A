# SwiftParcel Courier Booking & Tracking System

## Frontend Performance Evidence (Task 2 — Lazy Loading)

`AgentPanel` is lazy-loaded via `React.lazy(() => import('./pages/AgentPanel'))` and `Suspense` (`"Loading agent tools…"`), splitting it out of the initial route bundle so it downloads only when `/agent` is visited.

| Build Variant | Main JS Bundle Size | Gzip Size | Separate `AgentPanel` Chunk |
| --- | --- | --- | --- |
| Before lazy loading (`import AgentPanel`) | `276.22 kB` (`index-CqL-O6r9.js`) | `87.35 kB` | None (bundled into main JS) |
| After lazy loading (`React.lazy` + `Suspense`) | `277.06 kB` (`index-Hx0kdM_2.js`) | `87.74 kB` | `0.44 kB` (`AgentPanel-BZ9rTnWX.js`, `0.29 kB` gzip) |

> **Note:** With Vite's module preload runtime helper added for dynamic `import()`, the main bundle changes slightly (`+0.84 kB` for the small `AgentPanel` placeholder), while `AgentPanel` is isolated into its own on-demand chunk (`AgentPanel-BZ9rTnWX.js`) that is only fetched when navigating to `/agent`.

## REST API Architecture (Task 3 — Richardson Maturity Model)

**Richardson Maturity Model Level: Level 2 (HTTP Verbs & Status Codes over Resource URIs)**

Our Express API exposes distinct resource-oriented endpoints (`/api/v1/auth/...`, `/api/v1/hubs`, `/api/v1/parcels/...`) and uses semantic HTTP methods (`GET`, `POST`, `PATCH`) together with standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because JSON responses do not embed HATEOAS hypermedia control links for state transitions.

## MongoDB Validation & Error Mapping (Task 4)

Database errors are mapped in [errorHandler.js](file:///D:/EXAM/24AIML_AWDF_EXT/backend/middleware/errorHandler.js) without exposing raw Mongoose errors or stack traces:

- **`ValidationError` → `400`** (e.g., `POST /api/v1/parcels` with `weightKg: 35`):
  ```json
  {
    "success": false,
    "message": "Weight cannot exceed 30 kg",
    "errors": ["Weight cannot exceed 30 kg"]
  }
  ```
- **Duplicate key (`code: 11000`) → `409`** (e.g., duplicate `email` on `POST /api/v1/auth/register`):
  ```json
  {
    "success": false,
    "message": "Duplicate value for email: already exists."
  }
  ```
- **Invalid ObjectId (`CastError`) → `400`** (e.g., invalid `originHubId` or `:id` param):
  ```json
  {
    "success": false,
    "message": "Invalid _id format."
  }
  ```


