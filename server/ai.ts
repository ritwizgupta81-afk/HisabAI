import { getSnapshot, money } from "./db";

export type ParsedAction =
  | { kind: "credit"; customerId: number; customerName: string; amount: number; previousOutstanding: number; projectedOutstanding: number; note: string }
  | { kind: "repayment"; customerId: number; customerName: string; amount: number; note: string }
  | { kind: "sale"; amount: number; note: string }
  | { kind: "expense"; amount: number; category: string; note: string }
  | { kind: "supplier_payment"; amount: number; note: string };

function amountFrom(text: string) {
  const match = text.replace(/,/g, "").match(/(?:₹|rs\.?|rup(?:aye|ay)?|rupees?)?\s*(\d+(?:\.\d+)?)/i);
  return match ? Number(match[1]) : null;
}
function findCustomer<T extends { id: number; name: string }>(text: string, customers: T[]) {
  const lower = text.toLowerCase();
  return customers.find(customer => lower.includes(customer.name.toLowerCase().split(" ")[0])) ?? customers.find(customer => lower.includes(customer.name.toLowerCase()));
}

export async function parseCommand(command: string) {
  const snapshot = await getSnapshot();
  const text = command.trim();
  const lower = text.toLowerCase();
  const customer = findCustomer(text, snapshot.customers);
  const amount = amountFrom(text);
  const hasCredit = /udhaar|credit|baaki|borrow|owe|lend|samaan.*diya/i.test(lower);
  const hasRepayment = /jama|wapas|repay|paid|payment.*mil|de diya|chuka/i.test(lower);
  const asksBalance = /kitna.*udhaar|udhaar.*kitna|total.*udhaar|how much.*owe|outstanding|receivable|customers.*owe/i.test(lower);
  const asksSales = /sale|sales|bika|biki|revenue|business summary|aaj ka hisaab|today/i.test(lower);
  const asksStock = /stock|restock|khatam|inventory|product.*low/i.test(lower);
  const asksExpense = /expense|kharcha|biggest expense/i.test(lower);
  const asksBestSeller = /sabse zyada.*bik|best sell|most.*sold|sold.*most|top product/i.test(lower);
  const asksComparison = /compare|comparison|last month|pichle mahine|month.*month/i.test(lower);

  if (asksBalance && customer) {
    return { mode: "demo" as const, kind: "answer" as const, response: `${customer.name} ka total udhaar ₹${Math.round(customer.outstanding).toLocaleString("en-IN")} hai.`, data: { customer: customer.name, outstanding: customer.outstanding } };
  }
  if (asksSales) {
    return { mode: "demo" as const, kind: "answer" as const, response: `Aaj ki sales ₹${Math.round(snapshot.metrics.todaySales).toLocaleString("en-IN")} hain. Is hafte ₹${Math.round(snapshot.metrics.weekSales).toLocaleString("en-IN")} ka business hua.`, data: snapshot.metrics };
  }
  if (asksStock) {
    const low = snapshot.products.filter(product => product.stock <= product.lowStockThreshold).map(product => product.name).join(", ");
    return { mode: "demo" as const, kind: "answer" as const, response: low ? `In products ka stock low hai: ${low}.` : "Abhi koi product low-stock nahi hai.", data: { lowStock: low } };
  }
  if (asksExpense) {
    const expense = snapshot.topExpenses[0];
    return { mode: "demo" as const, kind: "answer" as const, response: expense ? `Sabse bada recent outflow ${expense.category ?? "expense"} ka ₹${Math.round(money(expense.amount)).toLocaleString("en-IN")} tha.` : "Abhi expense data kam hai.", data: expense ?? null };
  }
  if (asksBestSeller) {
    const best = snapshot.bestProducts[0];
    return { mode: "demo" as const, kind: "answer" as const, response: best ? `${best.name} sabse zyada bika — ${best.quantity} units recorded.` : "Abhi best-seller batane ke liye enough sales data nahi hai.", data: best ?? null };
  }
  if (asksComparison) {
    const current = snapshot.metrics.monthSales;
    return { mode: "demo" as const, kind: "answer" as const, response: current ? `Is mahine abhi tak ₹${Math.round(current).toLocaleString("en-IN")} ki sales record hui hai. Pichle mahine ka comparable demo data available nahi hai, isliye percentage comparison nahi bataunga.` : "Month comparison ke liye abhi enough data nahi hai.", data: { currentMonthSales: current, priorMonthAvailable: false } };
  }
  if (customer && amount && hasCredit && !hasRepayment) {
    const projected = customer.outstanding + amount;
    return { mode: "demo" as const, kind: "action" as const, action: { kind: "credit" as const, customerId: customer.id, customerName: customer.name, amount, previousOutstanding: customer.outstanding, projectedOutstanding: projected, note: text } };
  }
  if (customer && amount && hasRepayment) {
    return { mode: "demo" as const, kind: "action" as const, action: { kind: "repayment" as const, customerId: customer.id, customerName: customer.name, amount, note: text } };
  }
  if (amount && /supplier|vendor|wholesale|dukaan wale/i.test(lower)) {
    return { mode: "demo" as const, kind: "action" as const, action: { kind: "supplier_payment" as const, amount, note: text } };
  }
  if (amount && /expense|kharcha|bill|electricity|rent/i.test(lower)) {
    return { mode: "demo" as const, kind: "action" as const, action: { kind: "expense" as const, amount, category: "Store expense", note: text } };
  }
  if (amount && /sale|sales|bika|bikri|cash counter/i.test(lower)) {
    return { mode: "demo" as const, kind: "action" as const, action: { kind: "sale" as const, amount, note: text } };
  }
  if (hasCredit && !customer) {
    return { mode: "demo" as const, kind: "clarify" as const, response: "Kis customer ke naam par udhaar record karna hai? Naam ke saath amount bata dein." };
  }
  return { mode: "demo" as const, kind: "clarify" as const, response: "Main udhaar, repayment, sale, expense, supplier payment aur stock questions samajh sakta hoon. Example: ‘Ramesh ko 500 rupaye ka samaan udhaar diya.’" };
}
