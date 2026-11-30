# HisabAI delivery checklist

## 1. Full-stack project foundation and visual system
- [x] A functional React frontend, Express/tRPC backend, relational database schema, business logic, and AI conversational interface exist; this is not only a landing page, UI mockup, or static dashboard.
- [x] The product uses warm off-white/ivory backgrounds, white surfaces, charcoal typography, muted stone secondary text, sage/emerald primary accents, thin borders, generous whitespace, soft rounded corners, restrained transitions, and clean data visualizations.
- [x] The UI does not use blue-purple gradients, neon colours, excessive glowing effects, ubiquitous glassmorphism, oversaturated backgrounds, excessive shadows, or generic AI dashboard styling.
- [x] Desktop uses a persistent sidebar and mobile uses responsive navigation; the visible app routes are dashboard, assistant, customers/udhaar, sales/expenses, inventory, insights, transaction history, and settings.

## 2. Seeded Vaibhav General Store demo environment
- [x] A realistic demo shop called “Vaibhav General Store” is populated with sample/demo data.
- [x] Sample customers include Ramesh Kumar, Amit Sharma, Suresh Gupta, and Priya Verma.
- [x] Sample products include Basmati Rice, Atta, Maggi, Amul Milk, Parle-G, Sugar, Cooking Oil, and Tea.
- [x] Seed data includes realistic sales, expenses, customer credit, repayments, and inventory records.
- [x] The interface clearly labels sample/demo data and provides a working reset-demo-data action.

## 3. AI voice assistant and demo workflow
- [x] Users can type natural-language commands and use microphone input where browser SpeechRecognition is supported.
- [x] The assistant shows the interpreted command before execution and asks for confirmation before financial transactions are committed.
- [x] The backend validates assistant actions and never lets model output directly modify database balances; ambiguous instructions are rejected with a follow-up prompt.
- [x] If no external LLM credential is available, deterministic simulated responses are clearly labeled Demo mode and do not pretend live AI is active.
- [x] Browser text-to-speech is used for assistant responses where supported; no external speech API is required.
- [x] The hackathon flow works end-to-end: “Ramesh ko 500 rupaye ka samaan udhaar diya. Uske pehle 300 bhi baaki hain.” parses to Ramesh + ₹500 credit + ₹300 previous outstanding + ₹800 projected outstanding, shows a confirmation card, commits after confirmation, then answers “Ramesh ka kitna udhaar baaki hai?” with the actual updated balance and refreshes dashboard data.

## 4. Smart Udhaar / customer credit
- [x] Users can add customers with names and phone numbers, search customers, view customer histories, identify pending balances, record credit, and record repayments.
- [x] Outstanding balances are calculated from auditable transactions; corrections/reversals are represented as transactions instead of silently overwriting records.
- [x] Example arithmetic is correct: a previous ₹300 outstanding plus new ₹500 credit becomes ₹800 outstanding.

## 5. Sales, expenses, and cash tracking
- [x] Users can record sales, expenses, supplier payments, and cash inflows/outflows with categories.
- [x] The app displays daily, weekly, and monthly summaries plus a transaction history.
- [x] Financial labels use correct accounting terminology; revenue minus expenses is not called net profit without COGS and other relevant costs.
- [x] Input validation, success/error states, and duplicate-safe write behavior are present.

## 6. Inventory
- [x] Users can add products with product name, selling price, purchase cost, available stock, and low-stock threshold.
- [x] Recorded product sales update stock; low-stock alerts and suggested restocking lists are visible.

## 7. Data-backed business intelligence and dashboard
- [x] Users can ask about today’s sales, customer receivables, best-selling products, biggest expenses, restocking, and month-over-month comparison.
- [x] Answers are based on actual database records, explicitly state when data is insufficient, and never invent statistics.
- [x] Dashboard shows today’s sales, today’s expenses, outstanding customer credit, customer count, product count, low-stock count, recent transactions, weekly sales graph, monthly revenue graph, and business activity overview.
- [x] Dashboard values update after transactions are added or modified.

## 8. Reliability and delivery evidence
- [x] Critical user workflows are typechecked/build-checked and confirmed through backend/frontend integration.
- [x] Loading states, empty states, confirmation dialogs, transaction history, and clear success/error messages are implemented.
- [x] Setup/deployment instructions, environment variables, required API keys, and genuine-versus-credential-dependent integrations are documented.
