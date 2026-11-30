import {
  decimal,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const shops = mysqlTable("shops", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  ownerName: varchar("ownerName", { length: 120 }).notNull(),
  currency: varchar("currency", { length: 8 }).default("INR").notNull(),
  isDemo: int("isDemo").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({ nameIdx: uniqueIndex("shops_name_idx").on(table.name) }));

export const customers = mysqlTable("customers", {
  id: int("id").autoincrement().primaryKey(),
  shopId: int("shopId").notNull().references(() => shops.id),
  name: varchar("name", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({ shopIdx: index("customers_shop_idx").on(table.shopId) }));

export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  shopId: int("shopId").notNull().references(() => shops.id),
  name: varchar("name", { length: 160 }).notNull(),
  sku: varchar("sku", { length: 48 }),
  sellingPrice: decimal("sellingPrice", { precision: 10, scale: 2 }).notNull(),
  purchaseCost: decimal("purchaseCost", { precision: 10, scale: 2 }).notNull(),
  stock: int("stock").default(0).notNull(),
  lowStockThreshold: int("lowStockThreshold").default(5).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => ({ shopIdx: index("products_shop_idx").on(table.shopId) }));

export const expenseCategories = mysqlTable("expense_categories", {
  id: int("id").autoincrement().primaryKey(),
  shopId: int("shopId").notNull().references(() => shops.id),
  name: varchar("name", { length: 100 }).notNull(),
}, table => ({ categoryIdx: uniqueIndex("expense_category_shop_name_idx").on(table.shopId, table.name) }));

export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  shopId: int("shopId").notNull().references(() => shops.id),
  customerId: int("customerId").references(() => customers.id),
  type: mysqlEnum("type", ["sale", "expense", "supplier_payment", "credit", "repayment", "adjustment"]).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  category: varchar("category", { length: 100 }),
  note: text("note"),
  source: mysqlEnum("source", ["manual", "assistant", "demo_seed"]).default("manual").notNull(),
  referenceKey: varchar("referenceKey", { length: 120 }),
  occurredAt: timestamp("occurredAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({ shopDateIdx: index("transactions_shop_date_idx").on(table.shopId, table.occurredAt), referenceIdx: uniqueIndex("transactions_reference_idx").on(table.referenceKey) }));

export const transactionLineItems = mysqlTable("transaction_line_items", {
  id: int("id").autoincrement().primaryKey(),
  transactionId: int("transactionId").notNull().references(() => transactions.id),
  productId: int("productId").notNull().references(() => products.id),
  quantity: int("quantity").notNull(),
  unitPrice: decimal("unitPrice", { precision: 10, scale: 2 }).notNull(),
  unitCost: decimal("unitCost", { precision: 10, scale: 2 }).notNull(),
}, table => ({ transactionIdx: index("line_items_transaction_idx").on(table.transactionId) }));

export const inventoryMovements = mysqlTable("inventory_movements", {
  id: int("id").autoincrement().primaryKey(),
  shopId: int("shopId").notNull().references(() => shops.id),
  productId: int("productId").notNull().references(() => products.id),
  transactionId: int("transactionId").references(() => transactions.id),
  type: mysqlEnum("movement_type", ["sale", "restock", "adjustment"]).notNull(),
  quantity: int("quantity").notNull(),
  note: text("note"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({ inventoryIdx: index("inventory_shop_product_idx").on(table.shopId, table.productId) }));

export const aiConversations = mysqlTable("ai_conversations", {
  id: int("id").autoincrement().primaryKey(),
  shopId: int("shopId").notNull().references(() => shops.id),
  role: mysqlEnum("ai_role", ["user", "assistant", "system"]).notNull(),
  content: text("content").notNull(),
  actionType: varchar("actionType", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => ({ conversationIdx: index("ai_conversations_shop_idx").on(table.shopId, table.createdAt) }));

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Shop = typeof shops.$inferSelect;
export type Customer = typeof customers.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
