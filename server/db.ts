import { and, desc, eq, gte, like, lt, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  aiConversations,
  customers,
  expenseCategories,
  inventoryMovements,
  products,
  shops,
  transactions,
  transactionLineItems,
  type Customer,
  type InsertUser,
  type Product,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;
const DEMO_SHOP_NAME = "Vaibhav General Store";

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  for (const field of ["name", "email", "loginMethod"] as const) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

function money(value: unknown) {
  return Number(value ?? 0);
}
function dateOnly(date: Date) {
  return date.toISOString().slice(0, 10);
}
function daysAgo(days: number, hour = 11) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 15, 0, 0);
  return date;
}

export async function getDemoShop() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  let shop = (await db.select().from(shops).where(eq(shops.name, DEMO_SHOP_NAME)).limit(1))[0];
  if (!shop) {
    const result = await db.insert(shops).values({ name: DEMO_SHOP_NAME, city: "Pune, Maharashtra", ownerName: "Vaibhav Patil", isDemo: 1 });
    const id = Number(result[0].insertId);
    shop = (await db.select().from(shops).where(eq(shops.id, id)).limit(1))[0];
  }
  return shop;
}

export async function seedDemoData(force = false) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const shop = await getDemoShop();
  const existingCustomers = await db.select().from(customers).where(eq(customers.shopId, shop.id));
  if (existingCustomers.length > 0 && !force) return shop;
  if (force) {
    await db.delete(aiConversations).where(eq(aiConversations.shopId, shop.id));
    await db.delete(inventoryMovements).where(eq(inventoryMovements.shopId, shop.id));
    await db.delete(transactionLineItems).where(sql`transactionId IN (SELECT id FROM transactions WHERE shopId = ${shop.id})`);
    await db.delete(transactions).where(eq(transactions.shopId, shop.id));
    await db.delete(expenseCategories).where(eq(expenseCategories.shopId, shop.id));
    await db.delete(products).where(eq(products.shopId, shop.id));
    await db.delete(customers).where(eq(customers.shopId, shop.id));
  }

  const customerRows = await db.insert(customers).values([
    { shopId: shop.id, name: "Ramesh Kumar", phone: "98220 44221" },
    { shopId: shop.id, name: "Amit Sharma", phone: "98901 11882" },
    { shopId: shop.id, name: "Suresh Gupta", phone: "97655 22990" },
    { shopId: shop.id, name: "Priya Verma", phone: "98192 34560" },
  ]);
  const customerIds = Array.from({ length: 4 }, (_, index) => Number(customerRows[0].insertId) + index);
  const productRows = await db.insert(products).values([
    { shopId: shop.id, name: "Basmati Rice", sku: "RICE-5KG", sellingPrice: "560.00", purchaseCost: "465.00", stock: 12, lowStockThreshold: 8 },
    { shopId: shop.id, name: "Atta", sku: "ATTA-10KG", sellingPrice: "480.00", purchaseCost: "395.00", stock: 7, lowStockThreshold: 8 },
    { shopId: shop.id, name: "Maggi", sku: "MAGGI-70", sellingPrice: "14.00", purchaseCost: "11.00", stock: 48, lowStockThreshold: 20 },
    { shopId: shop.id, name: "Amul Milk", sku: "MILK-500", sellingPrice: "31.00", purchaseCost: "27.00", stock: 9, lowStockThreshold: 12 },
    { shopId: shop.id, name: "Parle-G", sku: "PARLE-800", sellingPrice: "40.00", purchaseCost: "34.00", stock: 32, lowStockThreshold: 15 },
    { shopId: shop.id, name: "Sugar", sku: "SUGAR-1KG", sellingPrice: "52.00", purchaseCost: "44.00", stock: 18, lowStockThreshold: 10 },
    { shopId: shop.id, name: "Cooking Oil", sku: "OIL-1L", sellingPrice: "148.00", purchaseCost: "132.00", stock: 5, lowStockThreshold: 8 },
    { shopId: shop.id, name: "Tea", sku: "TEA-250", sellingPrice: "125.00", purchaseCost: "101.00", stock: 14, lowStockThreshold: 8 },
  ]);
  const productIds = Array.from({ length: 8 }, (_, index) => Number(productRows[0].insertId) + index);
  await db.insert(expenseCategories).values([
    { shopId: shop.id, name: "Utilities" },
    { shopId: shop.id, name: "Transport" },
    { shopId: shop.id, name: "Supplier payment" },
    { shopId: shop.id, name: "Store supplies" },
  ]);

  const seedTransactions = [
    { customerId: customerIds[0], type: "credit" as const, amount: "300.00", note: "Monthly household groceries", source: "demo_seed" as const, occurredAt: daysAgo(16) },
    { customerId: customerIds[1], type: "credit" as const, amount: "450.00", note: "School canteen items", source: "demo_seed" as const, occurredAt: daysAgo(13) },
    { customerId: customerIds[1], type: "repayment" as const, amount: "200.00", note: "UPI repayment", source: "demo_seed" as const, occurredAt: daysAgo(6) },
    { customerId: customerIds[2], type: "credit" as const, amount: "700.00", note: "Weekend groceries", source: "demo_seed" as const, occurredAt: daysAgo(9) },
    { customerId: customerIds[2], type: "repayment" as const, amount: "400.00", note: "Cash repayment", source: "demo_seed" as const, occurredAt: daysAgo(3) },
    { type: "sale" as const, amount: "4280.00", note: "Counter sales", source: "demo_seed" as const, occurredAt: daysAgo(0, 19) },
    { type: "sale" as const, amount: "3650.00", note: "Counter sales", source: "demo_seed" as const, occurredAt: daysAgo(1, 19) },
    { type: "sale" as const, amount: "5120.00", note: "Counter sales", source: "demo_seed" as const, occurredAt: daysAgo(2, 19) },
    { type: "sale" as const, amount: "2980.00", note: "Counter sales", source: "demo_seed" as const, occurredAt: daysAgo(3, 19) },
    { type: "sale" as const, amount: "4460.00", note: "Counter sales", source: "demo_seed" as const, occurredAt: daysAgo(4, 19) },
    { type: "sale" as const, amount: "3910.00", note: "Counter sales", source: "demo_seed" as const, occurredAt: daysAgo(5, 19) },
    { type: "sale" as const, amount: "4710.00", note: "Counter sales", source: "demo_seed" as const, occurredAt: daysAgo(6, 19) },
    { type: "expense" as const, amount: "620.00", category: "Utilities", note: "Electricity bill", source: "demo_seed" as const, occurredAt: daysAgo(1, 9) },
    { type: "supplier_payment" as const, amount: "3200.00", category: "Supplier payment", note: "Shree Wholesale", source: "demo_seed" as const, occurredAt: daysAgo(2, 15) },
    { type: "expense" as const, amount: "280.00", category: "Transport", note: "Local delivery fuel", source: "demo_seed" as const, occurredAt: daysAgo(4, 13) },
    { type: "expense" as const, amount: "190.00", category: "Store supplies", note: "Bags and labels", source: "demo_seed" as const, occurredAt: daysAgo(7, 11) },
  ];
  const inserted = await db.insert(transactions).values(seedTransactions.map(transaction => ({ ...transaction, shopId: shop.id })));
  const firstId = Number(inserted[0].insertId);
  const sales = [
    [5, productIds[0], 1, 560], [5, productIds[1], 1, 480], [5, productIds[2], 5, 14], [5, productIds[4], 2, 40],
    [6, productIds[2], 8, 14], [6, productIds[3], 4, 31], [6, productIds[4], 4, 40],
    [7, productIds[0], 2, 560], [7, productIds[5], 3, 52], [7, productIds[6], 2, 148],
    [8, productIds[1], 1, 480], [8, productIds[2], 4, 14], [8, productIds[7], 1, 125],
    [9, productIds[0], 1, 560], [9, productIds[6], 2, 148], [9, productIds[4], 5, 40],
    [10, productIds[2], 10, 14], [10, productIds[3], 5, 31], [10, productIds[5], 4, 52],
    [11, productIds[0], 2, 560], [11, productIds[1], 1, 480], [11, productIds[7], 1, 125],
  ];
  await db.insert(transactionLineItems).values(sales.map(([transactionOffset, productId, quantity, unitPrice]) => ({ transactionId: firstId + Number(transactionOffset), productId: Number(productId), quantity: Number(quantity), unitPrice: String(unitPrice), unitCost: String(Math.round(Number(unitPrice) * 0.82)) })));
  await db.insert(aiConversations).values({ shopId: shop.id, role: "system", content: "Demo mode enabled. Assistant responses are deterministic and grounded in shop records.", actionType: "system" });
  return shop;
}

export async function getSnapshot() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const shop = await seedDemoData();
  const [customerRows, productRows, transactionRows, lineRows] = await Promise.all([
    db.select().from(customers).where(eq(customers.shopId, shop.id)),
    db.select().from(products).where(eq(products.shopId, shop.id)),
    db.select().from(transactions).where(eq(transactions.shopId, shop.id)).orderBy(desc(transactions.occurredAt)),
    db.select().from(transactionLineItems).innerJoin(transactions, eq(transactionLineItems.transactionId, transactions.id)).where(eq(transactions.shopId, shop.id)),
  ]);
  const now = new Date();
  const todayKey = dateOnly(now);
  const weekStart = new Date(now); weekStart.setDate(now.getDate() - 6); weekStart.setHours(0, 0, 0, 0);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const today = transactionRows.filter(row => dateOnly(row.occurredAt) === todayKey);
  const week = transactionRows.filter(row => row.occurredAt >= weekStart);
  const month = transactionRows.filter(row => row.occurredAt >= monthStart);
  const sales = (rows: typeof transactionRows) => rows.filter(row => row.type === "sale").reduce((sum, row) => sum + money(row.amount), 0);
  const expenses = (rows: typeof transactionRows) => rows.filter(row => row.type === "expense" || row.type === "supplier_payment").reduce((sum, row) => sum + money(row.amount), 0);
  const receivables = customerRows.map(customer => ({
    ...customer,
    outstanding: transactionRows.filter(t => t.customerId === customer.id && (t.type === "credit" || t.type === "repayment" || t.type === "adjustment")).reduce((sum, t) => sum + (t.type === "credit" ? money(t.amount) : -money(t.amount)), 0),
  }));
  const bestProducts = new Map<number, { name: string; quantity: number; revenue: number }>();
  for (const row of lineRows) {
    const current = bestProducts.get(row.transaction_line_items.productId) ?? { name: productRows.find(p => p.id === row.transaction_line_items.productId)?.name ?? "Product", quantity: 0, revenue: 0 };
    current.quantity += row.transaction_line_items.quantity;
    current.revenue += row.transaction_line_items.quantity * money(row.transaction_line_items.unitPrice);
    bestProducts.set(row.transaction_line_items.productId, current);
  }
  const weeklySales = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now); date.setDate(now.getDate() - (6 - index));
    const key = dateOnly(date);
    return { label: date.toLocaleDateString("en-IN", { weekday: "short" }), date: key, value: sales(transactionRows.filter(t => dateOnly(t.occurredAt) === key)) };
  });
  const monthlyRevenue = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const next = new Date(date.getFullYear(), date.getMonth() + 1, 1);
    return { label: date.toLocaleDateString("en-IN", { month: "short" }), value: sales(transactionRows.filter(t => t.occurredAt >= date && t.occurredAt < next)) };
  });
  return {
    shop,
    customers: receivables,
    products: productRows,
    transactions: transactionRows.slice(0, 18),
    metrics: {
      todaySales: sales(today), todayExpenses: expenses(today), weekSales: sales(week), weekExpenses: expenses(week), monthSales: sales(month), monthExpenses: expenses(month),
      outstandingCredit: receivables.reduce((sum, customer) => sum + customer.outstanding, 0),
      customerCount: customerRows.length, productCount: productRows.length,
      lowStockCount: productRows.filter(product => product.stock <= product.lowStockThreshold).length,
    },
    weeklySales,
    monthlyRevenue,
    bestProducts: Array.from(bestProducts.values()).sort((a, b) => b.quantity - a.quantity).slice(0, 5),
    topExpenses: transactionRows.filter(t => t.type === "expense" || t.type === "supplier_payment").sort((a, b) => money(b.amount) - money(a.amount)).slice(0, 5),
  };
}

export async function getCustomer(customerId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const shop = await seedDemoData();
  const customer = (await db.select().from(customers).where(and(eq(customers.id, customerId), eq(customers.shopId, shop.id))).limit(1))[0];
  if (!customer) return null;
  const history = await db.select().from(transactions).where(and(eq(transactions.customerId, customerId), eq(transactions.shopId, shop.id))).orderBy(desc(transactions.occurredAt));
  const outstanding = history.reduce((sum, t) => sum + (t.type === "credit" ? money(t.amount) : t.type === "repayment" ? -money(t.amount) : money(t.amount)), 0);
  return { ...customer, outstanding, history };
}

export async function createCustomer(name: string, phone?: string) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const shop = await seedDemoData();
  const result = await db.insert(customers).values({ shopId: shop.id, name: name.trim(), phone: phone?.trim() || null });
  return getCustomer(Number(result[0].insertId));
}

export async function createProduct(input: { name: string; sellingPrice: number; purchaseCost: number; stock: number; lowStockThreshold: number }) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const shop = await seedDemoData();
  const result = await db.insert(products).values({ shopId: shop.id, name: input.name.trim(), sellingPrice: input.sellingPrice.toFixed(2), purchaseCost: input.purchaseCost.toFixed(2), stock: input.stock, lowStockThreshold: input.lowStockThreshold });
  return Number(result[0].insertId);
}

export async function restockProduct(productId: number, quantity: number) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const shop = await seedDemoData();
  if (!Number.isInteger(quantity) || quantity <= 0) throw new Error("Restock quantity must be a positive whole number");
  return db.transaction(async tx => {
    const product = (await tx.select().from(products).where(and(eq(products.id, productId), eq(products.shopId, shop.id))).limit(1))[0];
    if (!product) throw new Error("Product not found");
    await tx.update(products).set({ stock: product.stock + quantity }).where(eq(products.id, product.id));
    await tx.insert(inventoryMovements).values({ shopId: shop.id, productId: product.id, type: "restock", quantity, note: "Manual restock" });
    return product.stock + quantity;
  });
}

export async function recordTransaction(input: { type: "sale" | "expense" | "supplier_payment" | "credit" | "repayment" | "adjustment"; amount: number; customerId?: number; category?: string; note?: string; source?: "manual" | "assistant" | "demo_seed"; referenceKey?: string; productId?: number; quantity?: number }) {
  const db = await getDb(); if (!db) throw new Error("Database is not available");
  const shop = await seedDemoData();
  if (!Number.isFinite(input.amount) || input.amount <= 0) throw new Error("Amount must be greater than zero");
  if ((input.type === "credit" || input.type === "repayment") && !input.customerId) throw new Error("A customer is required for credit activity");
  if (input.customerId) {
    const customer = (await db.select().from(customers).where(and(eq(customers.id, input.customerId), eq(customers.shopId, shop.id))).limit(1))[0];
    if (!customer) throw new Error("Customer not found in this shop");
  }
  if (input.referenceKey) {
    const existing = await db.select().from(transactions).where(eq(transactions.referenceKey, input.referenceKey)).limit(1);
    if (existing[0]) return existing[0].id;
  }
  const result = await db.transaction(async tx => {
    const inserted = await tx.insert(transactions).values({ shopId: shop.id, type: input.type, amount: input.amount.toFixed(2), customerId: input.customerId, category: input.category, note: input.note, source: input.source ?? "manual", referenceKey: input.referenceKey });
    const transactionId = Number(inserted[0].insertId);
    if (input.type === "sale" && input.productId && input.quantity) {
      const product = (await tx.select().from(products).where(and(eq(products.id, input.productId), eq(products.shopId, shop.id))).limit(1))[0];
      if (!product) throw new Error("Product not found");
      if (product.stock < input.quantity) throw new Error(`Only ${product.stock} units are available for ${product.name}`);
      await tx.update(products).set({ stock: product.stock - input.quantity }).where(eq(products.id, product.id));
      await tx.insert(transactionLineItems).values({ transactionId, productId: product.id, quantity: input.quantity, unitPrice: product.sellingPrice, unitCost: product.purchaseCost });
      await tx.insert(inventoryMovements).values({ shopId: shop.id, productId: product.id, transactionId, type: "sale", quantity: -input.quantity, note: input.note });
    }
    return transactionId;
  });
  return Number(result);
}

export async function addAssistantMessage(role: "user" | "assistant" | "system", content: string, actionType?: string) {
  const db = await getDb(); if (!db) return;
  const shop = await seedDemoData();
  await db.insert(aiConversations).values({ shopId: shop.id, role, content, actionType });
}

export { dateOnly, money };
