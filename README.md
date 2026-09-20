# 8ty Hotel Account

Interactive Russian-language hotel prototype for https://luchresort.ru/, inspired by the public 8ty visual language. React + TypeScript frontend, a streaming multi-page crawler, an isolated deterministic agent/policy layer, and explicit demo PMS adapters. The local server runs on Node.js; the build also includes a Cloudflare-compatible Worker for hosting. No hosted deployment has been completed.

## Run

`npm ci` then `npm run dev` opens the app at http://localhost:5173. `npm run build` builds client and Worker; `npm test` runs policy and end-to-end domain tests. `npx tsc --noEmit` checks TypeScript.

## Walkthrough

1. Submit `https://luchresort.ru/`; the server reads the homepage, sitemap, rooms, services, restaurant, about/FAQ, policies, contacts, events and offers. Progress events correspond to crawler stages.
2. Inspect Guest View, Agent View and source coverage; claim with clearly marked Demo owner access.
3. Connect TravelLine Demo. The Live form is explicitly unavailable and accepts no secrets. Bnovo v1/v2 demo profiles have different permissions; they are not claims about actual API versions.
4. Confirm early check-in and discount policies. Try early check-in 3,000 RUB and discount limit 5%, both Auto.
5. Generate a simulated Sber request. Quote is 85,000 RUB (78,000 room + 3,000 early + 4,000 transfer). Negotiate to 80,000: transfer removed, 1,000 discount allowed by policy. Accept and verify a demo reservation.
6. Try read-only PMS access or Ask me policy for approval paths. No duplicate booking/outcome is created by repeated acceptance.
7. After booking, request towels and advance the task to guest verification. Inspect Activity and Sales for action-linked outcomes.

## Data and boundaries

- Real public hotel content is Observed, with source URL and crawl time. Owner edits are Verified **in Demo**; no real owner verification happens.
- Example policies, inventory, rates, reservations, approvals, operational task status and outcomes are Demo. There are no real financial actions, messages, PMS bookings or payment integrations.
- Profile coverage is the average of completion ratios for 10 explicit groups. Live inventory stays missing; connecting Demo does not inflate real coverage.
- The crawler discovers linked PDF menus but does not parse menu items/prices. Unknown facts remain null. Restaurant room-service hours conflict between the homepage and restaurant page and require resolution.
- Luchresort extraction is curated and evidence-gated. Other HTTPS hotels use generic navigation and JSON-LD extraction with partial coverage. JavaScript-only sites, anti-bot protection, missing structured data and unsupported documents may produce partial or failed crawls.
- Hotel Agent uses a deterministic fact-based intent router, not an LLM. Unsupported questions return uncertainty. It reads normalized facts, permission map, policy records and request context, not UI components.
- State is device-local in localStorage and can be edited by the browser owner. It is suitable for a single-user prototype, not a security boundary or production PMS authorization. No credentials are stored.
- WebMCP exposes read-only account inspection and navigation. It does not expose financial actions.

## Code map

`api/crawl.mjs`: public-site crawl and factual extraction. `api/handler.mjs`: streaming HTTP boundary. `src/domain.mjs`: coverage, capability map, policy evaluation and grounded responses. `src/engine.mjs`: state transitions, tools, approvals and event-linked outcomes. `src/model.ts`: normalized entities. `integrations/`: separate demo and unavailable-live adapters. `worker.mjs`: hosted entrypoint. `server.mjs`: local server. `src/App.tsx`, `screens.tsx`, `components.tsx`: UI.

## Sources and assets

8ty typography and logo: https://8ty.travel/ and https://8ty.travel/hotels/. Hotel factual sources are listed in the app after every crawl. Real hotel photos: https://luchresort.ru/ and https://luchresort.ru/galereya. The images are used as references in this private prototype; no ownership is asserted.
