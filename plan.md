# HisabAI implementation plan

## Product direction
HisabAI is a multilingual, voice-first operating console for Indian kirana retailers. The MVP is designed around the demo shop “Vaibhav General Store” and makes the strongest workflow — recording Ramesh’s udhaar through a conversational confirmation — obvious, reliable, and easy to present live.

## Implementation approach

- Use the initialized React + TypeScript + Tailwind frontend with Wouter routes, Recharts, and Lucide icons.
- Use the initialized Express + tRPC backend and Drizzle ORM against the managed relational database selected during initialization. The schema will separate shops, customers, products, financial transactions, line items, inventory movements, expense categories, and AI conversation history. All business queries are scoped to the demo shop.
- Keep all ledger-changing operations in backend procedures. The assistant only creates a parsed action preview; `assistant.commit` validates the pending action and applies a database transaction. No model response can directly mutate balances.
- Ship a deterministic demo-mode assistant parser that handles the required Hindi/Hinglish examples, data questions, sales, expenses, repayments, and restocking prompts. The service layer will expose a clear `DEMO MODE` status and an extension point for an LLM provider via environment variables later.
- Seed the demo shop idempotently with realistic Indian retail data and expose `demo.reset` so the hackathon flow can be replayed.
- Provide browser SpeechRecognition input and SpeechSynthesis output when supported; unsupported browsers fall back to typed input with a visible status note.
- Use optimistic-feeling refetches after mutations so dashboard, customers, inventory, and history stay synchronized.

## Route and module structure

- `/` — dashboard with KPI strip, weekly sales chart, business pulse, low-stock rail, and recent transactions.
- `/assistant` — conversational assistant, mic interaction, parsed action confirmation, and demo script prompt.
- `/customers` — customer search, udhaar totals, customer detail/history, add customer, repayment/credit actions.
- `/finance` — sales, expenses, supplier payments, cash-flow summary, and quick record form.
- `/inventory` — product table, low-stock alerts, suggested restocking, and add product form.
- `/insights` — “Ask your business” question cards and data-backed answers.
- `/history` — auditable transaction timeline with type, amount, counterparty, and status.
- `/settings` — shop profile, demo mode status, voice capability, and reset demo controls.

## Project structure

- `drizzle/schema.ts` — users plus HisabAI relational schema and enums.
- `server/db.ts` — connection, seed/reset helpers, transaction reads, and validated write operations.
- `server/ai.ts` — deterministic parser/insight service with an LLM integration seam.
- `server/routers.ts` — public demo-safe tRPC API procedures for dashboard, customers, finance, inventory, assistant, insights, and settings.
- `client/src/App.tsx` — route shell and persistent navigation.
- `client/src/pages/*` — focused route-level screens.
- `client/src/components/dukaan/*` — shared shell, charts, cards, assistant UI, and form patterns.
- `client/src/index.css` — ivory / charcoal / sage visual system, typography, responsive layout, and restrained motion.
- `public/manus-routes.json` — complete route manifest for the app.

## Design system

### Candidate styles
- **Quiet Operator Console** (0.06): warm ivory workspace, editorial type, sage signals, compact data surfaces.
- **Modern Ledger Atelier** (0.04): paper-like layers, serif-led hierarchy, precise tables, muted brass accents.
- **Soft Utility Grid** (0.08): pale neutral canvas, modular cards, rounded controls, and calm green status cues.

### Chosen style: Quiet Operator Console

- **Design movement:** premium fintech meets Indian retail daybook; the interface should feel calm at 8am opening time and legible on a busy counter.
- **Core principles:** clarity before decoration; one primary action per surface; financial confidence through explicit status; respect low-tech users with generous tap targets and plain language.
- **Color philosophy:** warm ivory (#F7F7F2) grounds the workspace like a clean paper ledger; charcoal anchors amounts and actions; sage marks confirmed progress without looking like a bank alert; sand and muted amber indicate attention.
- **Layout paradigm:** persistent left rail plus a wide “workbench” canvas. Important actions live in a calm top band; supporting analytics sit in stacked horizontal bands rather than a dense dashboard grid.
- **Signature elements:** thin ruled dividers; sage vertical accent bars on active/confirmed states; small “sample data” labels that make demo provenance visible.
- **Interaction philosophy:** every mutation previews its effect, then asks for confirmation. Buttons use direct verbs (“Record sale”, “Confirm udhaar”), and empty/loading/error states explain what to do next.
- **Animation:** short 160–220ms opacity/translate transitions; a subtle three-bar waveform while recording; no glow, gradients, or looping decoration.
- **Typography system:** DM Sans for UI and numbers, paired with Fraunces for small editorial section labels and the wordmark. Use high-contrast numerals for rupee amounts and roomy line-height for Hindi/Hinglish copy.
- **Brand essence:** a calm digital business partner for small Indian retailers; dependable, human, practical.
- **Brand voice:** direct, warm, and respectful. Example lines: “Aaj ka hisaab seedha rakhein.” / “Pehle dekhte hain, phir confirm karte hain.”
- **Wordmark & logo:** a compact “D” ledger mark made from two offset ruled strokes, paired with a lowercase wordmark.
- **Signature brand color:** sage green #71856B.

## Scope boundaries

- The MVP is single-shop demo scoped but schema-ready for shop isolation.
- Real external LLM credentials are not assumed. Demo mode is clearly labeled and deterministic; no fake claim of live model integration.
- Voice uses native browser capabilities only; no paid or external speech API is required.
- Revenue, expenses, and cash movement are shown with correct labels. “Net profit” is not presented because COGS is not fully modeled in this MVP.
