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

## Caching, Async Events & Scaling Analysis (Task 5)

### Response-Time Evidence (`GET /api/v1/hubs` — 3 MISS vs 3 HIT)

Measured from the Express `requestLogger` (`X-Cache: MISS` queried from MongoDB vs `X-Cache: HIT` served from `node-cache` with 60s TTL; cache invalidated via `PATCH /api/v1/hubs/:id` between MISS runs):

| Trial | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | `4.22` | `0.72` |
| 2 | `2.15` | `0.55` |
| 3 | `1.96` | `0.50` |
| **Average** | **`2.78 ms`** | **`0.59 ms`** |

Cache hits are roughly **4.7× faster** than cache misses (`0.59 ms` vs `2.78 ms` on average) because responses are served directly from in-memory RAM (`node-cache`) without round-trip network/query overhead to MongoDB.

### Non-Blocking Event-Driven Notification Log (`POST /api/v1/parcels`)

```text
[NOTIFY] start [2026-12-08T09:45:29.781Z] trackingId=SP17967231297777379 email=customer@swiftparcel.in destination=Surat
[POST] [/api/v1/parcels] [201] [6.83 ms]
[NOTIFY] done [2026-12-08T09:45:31.785Z] trackingId=SP17967231297777379 email=customer@swiftparcel.in destination=Surat
```

`requestLogger` logs the `201` response in `6.83 ms` before `[NOTIFY] done` executes 2 seconds later (`09:45:31.785Z`).

### Scaling Analysis (3 Backend Instances Behind a Load Balancer)

With 3 backend instances behind a load balancer, `node-cache` lives in each process's local memory, so a `PATCH /api/v1/hubs/:id` invalidation on instance 1 leaves stale cached hubs on instances 2 and 3 until their 60s TTL expires. Similarly, an in-process `EventEmitter` only notifies listeners in the originating instance and loses pending 2-second `setTimeout` jobs if that process restarts or crashes. To keep every API instance **stateless** and horizontally scalable without sticky sessions, replace `node-cache` with a shared external cache such as **Redis**, and replace the in-process `EventEmitter` with a durable distributed message queue/broker such as **BullMQ (Redis)** or **RabbitMQ**.



