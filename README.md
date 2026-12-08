# SwiftParcel Courier Booking & Tracking System

## Frontend Performance Evidence (Task 2 — Lazy Loading)

`AgentPanel` is lazy-loaded via `React.lazy(() => import('./pages/AgentPanel'))` and `Suspense` (`"Loading agent tools…"`), splitting it out of the initial route bundle so it downloads only when `/agent` is visited.

| Build Variant | Main JS Bundle Size | Gzip Size | Separate `AgentPanel` Chunk |
| --- | --- | --- | --- |
| Before lazy loading (`import AgentPanel`) | `276.22 kB` (`index-CqL-O6r9.js`) | `87.35 kB` | None (bundled into main JS) |
| After lazy loading (`React.lazy` + `Suspense`) | `277.06 kB` (`index-Hx0kdM_2.js`) | `87.74 kB` | `0.44 kB` (`AgentPanel-BZ9rTnWX.js`, `0.29 kB` gzip) |

> **Note:** With Vite's module preload runtime helper added for dynamic `import()`, the main bundle changes slightly (`+0.84 kB` for the small `AgentPanel` placeholder), while `AgentPanel` is isolated into its own on-demand chunk (`AgentPanel-BZ9rTnWX.js`) that is only fetched when navigating to `/agent`.
