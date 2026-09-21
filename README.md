# 8ty Hotel Account

Russian-language, two-hotel demonstration: https://luchresort.ru/ and https://cheposhpark.ru/. See [Russian walkthrough](README.ru.md).

React + TypeScript, a streaming public-site crawler, deterministic agent/policy engine, and explicit Demo PMS. Public URL: https://eightty-hotel-account.evgeny-n-sobolev.chatgpt.site

## Commands

- npm ci; npm run dev — localhost:5173 (keep the server running).
- npm run build — browser bundle and Cloudflare-compatible Worker.
- npm test — domain, permissions, multi-hotel isolation and PMS inventory tests.
- node node_modules/typescript/bin/tsc --noEmit — type check.

## Architecture

api/crawl.mjs and api/cheposh.mjs: evidence-gated hotel facts with linked sources and conflicts. src/hotels.mjs: per-hotel presentation and separate persisted accounts. src/pms.mjs: simulated inventory, reservations and computed metrics. src/engine.mjs: policy-controlled quotes, room allocation, reservations, staff actions and audited outcomes. src/Pms.tsx: weekly room grid, reservations, rates, housekeeping and booking details. Integrations stay isolated under integrations/.

Demo availability is shared by agent sales and the grid. Booking acceptance rechecks available units; cancellation releases inventory and reverses the agent's sales outcome. ADR/RevPAR exclude ancillary charges. Room maintenance removes a unit from sale. No real credentials, payments or external booking writes are performed. Hotel website content and supplied photos are real public sources; stock, guests and prices are clearly simulated. Accounts live only in localStorage and do not provide a production authorization or concurrent multi-user boundary.

The app uses a deterministic fact router, not an LLM. Real TravelLine integration would require authorized hotel API access and a server-side adapter. Official API context: https://www.travelline.ru/dev-portal/docs/connect/intro/ .

Photos: official hotel URLs in public/assets/sources.json and public/assets/cheposh-sources.json; no ownership is asserted. Existing Site identity is retained in .openai/hosting.json.
