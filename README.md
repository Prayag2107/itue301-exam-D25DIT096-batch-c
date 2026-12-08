# SwiftParcel frontend

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `VITE_API_URL` to the Express API origin.
3. Start the frontend with `npm run dev`.

The frontend expects the API routes `POST /api/v1/auth/login`, `GET /api/v1/parcels/my`, `POST /api/v1/parcels`, and `PATCH /api/v1/parcels/:id/cancel`. Protected API calls send the JWT as a Bearer token.
The login page includes customer registration; use **New to SwiftParcel? Create an account** before signing in if you do not have an account yet.

## Backend setup

1. Copy `backend/.env.example` to `backend/.env`, set a private `JWT_SECRET`, and configure `MONGO_URI`.
2. From the project root, run `npm install --prefix backend`.
3. Run `npm run seed:hubs --prefix backend` to add four starter hubs (Surat is seeded as non-operational).
4. Start the API with `npm run dev --prefix backend`.

The API also exposes `POST /api/v1/auth/register`, `GET /api/v1/hubs`, `PATCH /api/v1/hubs/:id`, and `PATCH /api/v1/parcels/:id/status`. The status endpoint expects a JSON `status` and accepts only the next step in `booked → in-transit → out-for-delivery → delivered`. Register endpoints always create customers. To make an agent, register its account and then change the role directly in MongoDB, for example: `db.Customer.updateOne({ email: "agent@example.com" }, { $set: { role: "agent" } })`.

Parcels accept weights from 0.1 to 30 kg. The API calculates charges itself and only permits the next delivery status in order. Mongoose validation failures return HTTP 400 with a list of messages; for example, an invalid phone returns `{ "success": false, "message": "Validation failed.", "errors": ["Path \`phone\` is invalid (bad-phone)."] }`. Duplicate emails return HTTP 409 with `Email is already registered.`

## Hub-cache response-time evidence

Measured against the local API with a small HTTP client after warming the MongoDB connection; each MISS was preceded by invalidating `hubs:all`, and each HIT reused the cached response.

| Request | `X-Cache` | Response time |
| --- | --- | ---: |
| MISS 1 | MISS | 9.87 ms |
| MISS 2 | MISS | 3.60 ms |
| MISS 3 | MISS | 3.39 ms |
| **MISS average** |  | **5.62 ms** |
| HIT 1 | HIT | 1.87 ms |
| HIT 2 | HIT | 1.29 ms |
| HIT 3 | HIT | 1.13 ms |
| **HIT average** |  | **1.43 ms** |

The average cache hit was 4.19 ms (about 75%) faster because it avoided the MongoDB read.

## Booking notification evidence

The parcel booking request returned in 6.51 ms; the request logger recorded its 201 response before the simulated 2-second notification completed:

```text
[NOTIFY] start 2026-12-08T09:04:34.755Z trackingId=SP1796720674753714BB42B9A8EFEF1 destination=Surat
[POST] [/api/v1/parcels] [201] [5.5 ms]
[NOTIFY] done 2026-12-08T09:04:36.770Z trackingId=SP1796720674753714BB42B9A8EFEF1
```

## Scaling analysis

- Each instance has its own `node-cache`; entries can diverge and a hub update invalidates only the instance handling it. Replace it with shared Redis caching and cross-instance invalidation.
- An in-process `EventEmitter` reaches only listeners in the booking instance, and queued work is lost if that process stops. Replace it with a durable broker such as RabbitMQ or a cloud queue and separate workers.
- Keep API instances stateless: use shared cache/broker infrastructure and signed JWTs rather than storing session or work state in an instance.

## Richardson Maturity Model

The API reaches **Level 2**: it uses resource-based URLs, HTTP methods, and meaningful status codes.
It does not implement hypermedia controls (HATEOAS), so it does not reach Level 3.

## Lazy-load performance evidence

The eager baseline was measured by temporarily changing the Agent Panel to a static import and building the same frontend. The final build restores `React.lazy` and `Suspense`. Task 1 already had the lazy import, so the baseline was reconstructed for an apples-to-apples measurement.

| Build | Main JavaScript bundle | Main bundle gzip |
| --- | ---: | ---: |
| Before lazy loading (eager Agent Panel) | 198.57 kB | 64.68 kB |
| After lazy loading (Agent Panel deferred) | 199.06 kB | 65.06 kB |

The lazy build also emits `AgentPanel-BtbabWhj.js` as a separate **0.78 kB** chunk (**0.39 kB gzip**). The main bundle includes a small lazy-loading runtime; the Agent Panel chunk is fetched only when its route is rendered.

To reproduce the final build and chunk output, run `npm run build`.
