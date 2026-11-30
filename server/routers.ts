import { z } from "zod";
import { parseCommand } from "./ai";
import { addAssistantMessage, createCustomer, createProduct, getCustomer, getSnapshot, money, recordTransaction, restockProduct, seedDemoData } from "./db";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

const actionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("credit"), customerId: z.number().int().positive(), customerName: z.string(), amount: z.number().positive(), previousOutstanding: z.number().nonnegative(), projectedOutstanding: z.number().positive(), note: z.string() }),
  z.object({ kind: z.literal("repayment"), customerId: z.number().int().positive(), customerName: z.string(), amount: z.number().positive(), note: z.string() }),
  z.object({ kind: z.literal("sale"), amount: z.number().positive(), note: z.string() }),
  z.object({ kind: z.literal("expense"), amount: z.number().positive(), category: z.string(), note: z.string() }),
  z.object({ kind: z.literal("supplier_payment"), amount: z.number().positive(), note: z.string() }),
]);

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  dashboard: router({
    get: publicProcedure.query(async () => getSnapshot()),
  }),
  customers: router({
    list: publicProcedure.input(z.object({ search: z.string().optional() }).optional()).query(async ({ input }) => {
      const snapshot = await getSnapshot();
      const query = input?.search?.toLowerCase().trim();
      return query ? snapshot.customers.filter(customer => `${customer.name} ${customer.phone ?? ""}`.toLowerCase().includes(query)) : snapshot.customers;
    }),
    get: publicProcedure.input(z.object({ id: z.number().int().positive() })).query(({ input }) => getCustomer(input.id)),
    create: publicProcedure.input(z.object({ name: z.string().min(2), phone: z.string().optional() })).mutation(({ input }) => createCustomer(input.name, input.phone)),
  }),
  finance: router({
    record: publicProcedure.input(z.object({ type: z.enum(["sale", "expense", "supplier_payment"]), amount: z.number().positive(), category: z.string().optional(), note: z.string().optional(), productId: z.number().int().positive().optional(), quantity: z.number().int().positive().optional() })).mutation(async ({ input }) => {
      const id = await recordTransaction({ ...input, source: "manual" });
      return { id, snapshot: await getSnapshot() };
    }),
    adjust: publicProcedure.input(z.object({ customerId: z.number().int().positive(), amount: z.number().positive(), note: z.string().min(2) })).mutation(async ({ input }) => {
      const customer = await getCustomer(input.customerId);
      if (!customer) throw new Error("Customer not found in this shop");
      if (input.amount > customer.outstanding) throw new Error("Correction cannot be greater than the current outstanding balance");
      const id = await recordTransaction({ type: "adjustment", amount: input.amount, customerId: input.customerId, note: `Balance correction: ${input.note}`, source: "manual" });
      return { id, snapshot: await getSnapshot() };
    }),
  }),
  inventory: router({
    list: publicProcedure.query(async () => (await getSnapshot()).products),
    create: publicProcedure.input(z.object({ name: z.string().min(2), sellingPrice: z.number().positive(), purchaseCost: z.number().positive(), stock: z.number().int().nonnegative(), lowStockThreshold: z.number().int().positive() })).mutation(async ({ input }) => {
      const id = await createProduct(input);
      return { id, products: (await getSnapshot()).products };
    }),
    restock: publicProcedure.input(z.object({ productId: z.number().int().positive(), quantity: z.number().int().positive() })).mutation(async ({ input }) => {
      const stock = await restockProduct(input.productId, input.quantity);
      return { stock, products: (await getSnapshot()).products };
    }),
  }),
  assistant: router({
    parse: publicProcedure.input(z.object({ command: z.string().min(2) })).mutation(async ({ input }) => {
      await addAssistantMessage("user", input.command);
      const parsed = await parseCommand(input.command);
      if (parsed.kind === "answer" || parsed.kind === "clarify") await addAssistantMessage("assistant", parsed.response);
      return parsed;
    }),
    commit: publicProcedure.input(z.object({ action: actionSchema })).mutation(async ({ input }) => {
      const action = input.action;
      if (action.kind === "credit") {
        const current = await getCustomer(action.customerId);
        if (!current || current.name !== action.customerName) throw new Error("Customer changed or could not be found. Please parse the command again.");
        if (Math.round(current.outstanding) !== Math.round(action.previousOutstanding) || Math.round(current.outstanding + action.amount) !== Math.round(action.projectedOutstanding)) {
          throw new Error("This customer balance changed while you were reviewing. Please parse the command again.");
        }
      }
      if (action.kind === "repayment") {
        const current = await getCustomer(action.customerId);
        if (!current || current.name !== action.customerName) throw new Error("Customer changed or could not be found. Please parse the command again.");
      }
      let transactionId: number;
      if (action.kind === "credit" || action.kind === "repayment") {
        transactionId = await recordTransaction({ type: action.kind, amount: action.amount, customerId: action.customerId, note: action.note, source: "assistant", referenceKey: `assistant-${action.kind}-${action.customerId}-${action.amount}-${action.note.slice(0, 24)}` });
      } else if (action.kind === "expense" || action.kind === "supplier_payment") {
        transactionId = await recordTransaction({ type: action.kind, amount: action.amount, category: action.kind === "expense" ? action.category : "Supplier payment", note: action.note, source: "assistant", referenceKey: `assistant-${action.kind}-${action.amount}-${action.note.slice(0, 24)}` });
      } else {
        transactionId = await recordTransaction({ type: "sale", amount: action.amount, note: action.note, source: "assistant", referenceKey: `assistant-sale-${action.amount}-${action.note.slice(0, 24)}` });
      }
      await addAssistantMessage("assistant", `Confirmed ${action.kind} for ₹${action.amount}`, action.kind);
      return { transactionId, snapshot: await getSnapshot() };
    }),
  }),
  insights: router({
    ask: publicProcedure.input(z.object({ question: z.string().min(2) })).mutation(async ({ input }) => {
      const parsed = await parseCommand(input.question);
      return { ...parsed, grounded: true };
    }),
  }),
  demo: router({
    reset: publicProcedure.mutation(async () => {
      await seedDemoData(true);
      return { success: true, snapshot: await getSnapshot() };
    }),
  }),
});

export type AppRouter = typeof appRouter;
