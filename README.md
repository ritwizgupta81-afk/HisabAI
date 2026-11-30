# HisabAI

HisabAI is a production-quality hackathon MVP for Indian kirana stores: a multilingual, voice-first business operating console for sales, customer udhaar, repayments, expenses, supplier payments, inventory, and data-backed business insights.

The seeded demo shop is **Vaibhav General Store**. The strongest live-demo workflow is:

1. Open **AI Assistant**.
2. Enter: `Ramesh ko 500 rupaye ka samaan udhaar diya. Uske pehle 300 bhi baaki hain.`
3. Review the interpreted action card: Ramesh Kumar, ₹500 credit, ₹300 previous outstanding, ₹800 projected outstanding.
4. Confirm the action.
5. Ask: `Ramesh ka kitna udhaar baaki hai?` and receive the updated ₹800 balance.
6. Use **Settings → Reset demo data** to replay the flow.

## Product surface

- Dashboard with today/week/month sales, expenses, receivables, customer/product counts, low-stock alerts, weekly sales, monthly revenue, recent activity, and business pulse.
- AI Assistant with Hindi, English, and Hinglish parsing, typed input, browser speech recognition when available, browser text-to-speech, interpreted-action previews, and confirmation-gated financial writes.
- Customers with search, balances, customer creation, credit, repayment, and transaction history.
- Sales & Expenses for sales, expenses, and supplier payments.
- Inventory with product creation, purchase cost, selling price, stock, thresholds, restocking suggestions, and stock decrement on product-linked sales.
- Business Insights for today’s sales, receivables, best sellers, biggest outflows, low stock, and honest month-comparison answers when prior-period data is unavailable.
- Transaction History and Settings with clear demo-mode provenance and reset controls.

## Technology stack and architecture

The initialized managed Webdev starter uses the following production-oriented stack:

- **Frontend:** React 19, TypeScript, Tailwind CSS, Wouter, Recharts, and Lucide React.
- **Backend:** Express with tRPC procedures.
- **Database:** MySQL 8.4 in Docker for local submission runs, accessed through Drizzle ORM and checked-in migrations. The managed Webdev deployment uses its MySQL-compatible database connection.
- **Business logic:** `server/db.ts` owns seeded data, snapshot aggregation, validated transaction writes, customer balances, inventory movement, and restocking.
- **Assistant:** `server/ai.ts` provides deterministic demo-mode parsing and data-grounded responses. `server/routers.ts` keeps parsing separate from mutation and validates the pending action again before committing it through `assistant.commit`.

The original preferred brief mentioned React/Tailwind plus Python/FastAPI/SQLite. The project is implemented with the initialized managed starter’s React/TypeScript/Express/tRPC/Drizzle/MySQL-compatible stack instead; this is the deliberate architecture deviation recorded in `plan.md`.

All financial writes are backend-controlled. Assistant output only proposes an action. The commit procedure re-checks customer identity and outstanding balance before writing an auditable transaction. Duplicate-safe reference keys protect assistant retries.

## Prerequisites

For the recommended hackathon run, install Docker Desktop or Docker Engine with the Docker Compose v2 plugin. No Node.js installation, `.env` file, API key, or separate database installation is needed for the containerized run.

For development outside Docker, use Node.js 22+, Corepack/pnpm 10.18+, and a MySQL-compatible database when running database migrations or persistent writes.

## Local commands

Run commands from the project directory:

```bash
pnpm install
pnpm dev       # development server on port 3000
pnpm check     # TypeScript diagnostics
pnpm build     # Vite client + bundled Express server
pnpm start     # serve the production build
pnpm db:migrate
pnpm db:push
pnpm test
```

The managed Webdev runtime is configured to run `pnpm dev` on port `3000` with `/api/health` as the health endpoint. The app also serves `manus-routes.json` for its page routes.

## Docker submission run

Start the complete application and database with:

```bash
docker compose up --build
```

Then open `http://localhost:3000`. The Compose app runs the checked-in migrations before starting and stores database data in the `hisabai-mysql` volume. Copy `.env.example` only when you need to customize local configuration; no `.env` file or AI credential is required for the demo.

The host port is `3000`, mapped to the Express application inside the container. Express serves the built React dashboard and the `/api/trpc` backend from the same origin, so the browser never uses a container-internal `localhost` address. The application binds to `0.0.0.0` inside the container.

Stop the containers with:

```bash
docker compose down
```

This preserves the database volume. To intentionally delete the persisted demo database as well, use `docker compose down -v`.

## Environment and credentials

The managed project supplies the database connection and platform runtime configuration. No external LLM credential is required for the current MVP: the assistant is explicitly labeled **Demo AI / deterministic demo mode**, uses the local deterministic transaction processor, and never claims that live AI is active.

Native browser speech features are capability-dependent. Speech recognition requires browser permission and browser support; otherwise typed input remains available. Text-to-speech uses the browser’s built-in speech synthesis. There is no paid speech or external AI API dependency in the prototype.

There is currently no AI credential to configure. If a real LLM is added later, keep the existing `parse → review → backend validation → commit` boundary and add the provider only on the server behind an environment variable or managed secret. Never put a provider key in frontend code or allow raw model output to write balances directly.

## Deployment

For the managed project, use the Webdev Preview for the current development server. A production artifact is built with `pnpm build` and served with `pnpm start`; the project includes a `Dockerfile`, `docker-compose.yml`, `.dockerignore`, health route, database migrations, and managed server/database capabilities. Publication is intentionally separate from saving a checkpoint; use the project’s Publish action when a public deployment is explicitly needed.

## Key files

- `client/src/App.tsx` — routed app shell and page experiences.
- `client/src/index.css` — ivory / charcoal / sage Quiet Operator Console design system.
- `server/routers.ts` — tRPC API procedures and confirmation-gated assistant commit flow.
- `server/db.ts` — database access, seeding, aggregation, validation, and inventory logic.
- `server/ai.ts` — deterministic multilingual demo parser and insights responder.
- `drizzle/schema.ts` — relational schema and foreign-key constraints.
- `drizzle/*.sql` — checked-in database migrations.
- `Dockerfile` / `docker-compose.yml` — production image and persistent MySQL submission runtime.
- `.env.example` / `.dockerignore` — placeholder configuration and secret/build-context protections.
- `plan.md` — implementation plan, design system, and scope boundaries.
- `TODO.md` — acceptance checklist.
