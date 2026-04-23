import { and, desc, eq, gte, isNull, lte, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  Category,
  InsertCategory,
  InsertTransaction,
  InsertUser,
  Transaction,
  categories,
  passwordResetTokens,
  transactions,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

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

// ─── Users ────────────────────────────────────────────────────────────────────

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod", "passwordHash"] as const;
  type TextField = (typeof textFields)[number];
  const assignNullable = (field: TextField) => {
    const value = user[field];
    if (value === undefined) return;
    const normalized = value ?? null;
    values[field] = normalized;
    updateSet[field] = normalized;
  };
  textFields.forEach(assignNullable);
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
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createUser(data: {
  name: string;
  email: string;
  passwordHash: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  const openId = `local_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  await db.insert(users).values({
    openId,
    name: data.name,
    email: data.email,
    passwordHash: data.passwordHash,
    loginMethod: "email",
    lastSignedIn: new Date(),
  });
  return getUserByEmail(data.email);
}

export async function updateUserPassword(userId: number, passwordHash: string) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.update(users).set({ passwordHash }).where(eq(users.id, userId));
}

// ─── Password Reset Tokens ────────────────────────────────────────────────────

export async function createPasswordResetToken(userId: number, token: string, expiresAt: Date) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.insert(passwordResetTokens).values({ userId, token, expiresAt });
}

export async function getPasswordResetToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(passwordResetTokens)
    .where(eq(passwordResetTokens.token, token))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function markTokenUsed(tokenId: number) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(passwordResetTokens)
    .set({ used: true })
    .where(eq(passwordResetTokens.id, tokenId));
}

// ─── Categories ───────────────────────────────────────────────────────────────

export async function getCategoriesForUser(userId: number): Promise<Category[]> {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(categories)
    .where(or(isNull(categories.userId), eq(categories.userId, userId)))
    .orderBy(categories.isDefault, categories.name);
}

export async function createCategory(data: InsertCategory): Promise<Category | undefined> {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.insert(categories).values(data);
  const result = await db
    .select()
    .from(categories)
    .where(and(eq(categories.userId, data.userId!), eq(categories.name, data.name!)))
    .limit(1);
  return result[0];
}

export async function deleteCategory(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db
    .delete(categories)
    .where(and(eq(categories.id, id), eq(categories.userId, userId)));
}

// ─── Transactions ─────────────────────────────────────────────────────────────

export async function getTransactions(
  userId: number,
  filters: { month?: number; year?: number; categoryId?: number; type?: "income" | "expense" }
): Promise<(Transaction & { categoryName?: string; categoryColor?: string })[]> {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(transactions.userId, userId)];

  if (filters.type) conditions.push(eq(transactions.type, filters.type));
  if (filters.categoryId) conditions.push(eq(transactions.categoryId, filters.categoryId));
  if (filters.year) {
    const startDate = new Date(filters.year, (filters.month ?? 1) - 1, 1);
    const endDate = filters.month
      ? new Date(filters.year, filters.month, 0, 23, 59, 59)
      : new Date(filters.year, 11, 31, 23, 59, 59);
    conditions.push(gte(transactions.date, startDate));
    conditions.push(lte(transactions.date, endDate));
  }

  const rows = await db
    .select({
      id: transactions.id,
      userId: transactions.userId,
      type: transactions.type,
      amount: transactions.amount,
      date: transactions.date,
      categoryId: transactions.categoryId,
      description: transactions.description,
      expenseType: transactions.expenseType,
      createdAt: transactions.createdAt,
      updatedAt: transactions.updatedAt,
      categoryName: categories.name,
      categoryColor: categories.color,
    })
    .from(transactions)
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(and(...conditions))
    .orderBy(desc(transactions.date));

  return rows.map((r) => ({
    ...r,
    categoryName: r.categoryName ?? undefined,
    categoryColor: r.categoryColor ?? undefined,
  }));
}

export async function createTransaction(data: InsertTransaction): Promise<Transaction | undefined> {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db.insert(transactions).values(data);
  const result = await db
    .select()
    .from(transactions)
    .where(eq(transactions.userId, data.userId))
    .orderBy(desc(transactions.createdAt))
    .limit(1);
  return result[0];
}

export async function updateTransaction(id: number, userId: number, data: Partial<InsertTransaction>): Promise<Transaction | undefined> {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db
    .update(transactions)
    .set(data)
    .where(and(eq(transactions.id, id), eq(transactions.userId, userId)));
  const result = await db
    .select()
    .from(transactions)
    .where(eq(transactions.id, id))
    .limit(1);
  return result[0];
}

export async function deleteTransaction(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB unavailable");
  await db
    .delete(transactions)
    .where(and(eq(transactions.id, id), eq(transactions.userId, userId)));
}

// ─── Dashboard / Analytics ────────────────────────────────────────────────────

export async function getMonthlyKPIs(userId: number, month: number, year: number) {
  const db = await getDb();
  if (!db) return { income: 0, expense: 0, profit: 0 };

  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  const rows = await db
    .select({
      type: transactions.type,
      total: sql<string>`SUM(amount)`,
    })
    .from(transactions)
    .where(
      and(
        eq(transactions.userId, userId),
        gte(transactions.date, startDate),
        lte(transactions.date, endDate)
      )
    )
    .groupBy(transactions.type);

  let income = 0;
  let expense = 0;
  for (const row of rows) {
    if (row.type === "income") income = parseFloat(row.total ?? "0");
    if (row.type === "expense") expense = parseFloat(row.total ?? "0");
  }
  return { income, expense, profit: income - expense };
}

export async function getMonthlyEvolution(userId: number, year: number) {
  const db = await getDb();
  if (!db) return [];

  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31, 23, 59, 59);

  const rows = await db
    .select({
      month: sql<number>`MONTH(date)`,
      type: transactions.type,
      total: sql<string>`SUM(amount)`,
    })
    .from(transactions)
    .where(
      and(
        eq(transactions.userId, userId),
        gte(transactions.date, startDate),
        lte(transactions.date, endDate)
      )
    )
    .groupBy(sql`MONTH(date)`, transactions.type);

  const months: Record<number, { income: number; expense: number }> = {};
  for (let m = 1; m <= 12; m++) months[m] = { income: 0, expense: 0 };
  for (const row of rows) {
    const m = Number(row.month);
    if (row.type === "income") months[m].income = parseFloat(row.total ?? "0");
    if (row.type === "expense") months[m].expense = parseFloat(row.total ?? "0");
  }

  const monthNames = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
  return Object.entries(months).map(([m, v]) => ({
    month: monthNames[Number(m) - 1],
    income: v.income,
    expense: v.expense,
    profit: v.income - v.expense,
  }));
}

export async function getCategoryDistribution(userId: number, month: number, year: number) {
  const db = await getDb();
  if (!db) return [];

  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  const rows = await db
    .select({
      categoryId: transactions.categoryId,
      categoryName: categories.name,
      categoryColor: categories.color,
      total: sql<string>`SUM(amount)`,
    })
    .from(transactions)
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(
      and(
        eq(transactions.userId, userId),
        eq(transactions.type, "expense"),
        gte(transactions.date, startDate),
        lte(transactions.date, endDate)
      )
    )
    .groupBy(transactions.categoryId, categories.name, categories.color);

  return rows.map((r) => ({
    name: r.categoryName ?? "Sem categoria",
    value: parseFloat(r.total ?? "0"),
    color: r.categoryColor ?? "#A8A8A8",
  }));
}

export async function getInsights(userId: number, month: number, year: number) {
  const db = await getDb();
  if (!db) return [];

  // Current month data
  const current = await getMonthlyKPIs(userId, month, year);

  // Previous month data
  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  const previous = await getMonthlyKPIs(userId, prevMonth, prevYear);

  const insights: { type: string; message: string; severity: "warning" | "info" | "danger" }[] = [];

  // Profit drop
  if (previous.profit > 0 && current.profit < previous.profit) {
    const drop = ((previous.profit - current.profit) / previous.profit) * 100;
    insights.push({
      type: "profit_drop",
      message: `Seu lucro caiu ${drop.toFixed(1)}% em relação ao mês anterior.`,
      severity: drop > 30 ? "danger" : "warning",
    });
  }

  // Category expense increase >20%
  const startCurr = new Date(year, month - 1, 1);
  const endCurr = new Date(year, month, 0, 23, 59, 59);
  const startPrev = new Date(prevYear, prevMonth - 1, 1);
  const endPrev = new Date(prevYear, prevMonth, 0, 23, 59, 59);

  const currCats = await db
    .select({
      categoryName: categories.name,
      total: sql<string>`SUM(amount)`,
    })
    .from(transactions)
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(
      and(
        eq(transactions.userId, userId),
        eq(transactions.type, "expense"),
        gte(transactions.date, startCurr),
        lte(transactions.date, endCurr)
      )
    )
    .groupBy(transactions.categoryId, categories.name);

  const prevCats = await db
    .select({
      categoryName: categories.name,
      total: sql<string>`SUM(amount)`,
    })
    .from(transactions)
    .leftJoin(categories, eq(transactions.categoryId, categories.id))
    .where(
      and(
        eq(transactions.userId, userId),
        eq(transactions.type, "expense"),
        gte(transactions.date, startPrev),
        lte(transactions.date, endPrev)
      )
    )
    .groupBy(transactions.categoryId, categories.name);

  const prevMap = new Map(prevCats.map((c) => [c.categoryName, parseFloat(c.total ?? "0")]));

  let maxExpense = { name: "", value: 0 };
  for (const cat of currCats) {
    const curr = parseFloat(cat.total ?? "0");
    const prev = prevMap.get(cat.categoryName) ?? 0;
    if (curr > maxExpense.value) maxExpense = { name: cat.categoryName ?? "Sem categoria", value: curr };
    if (prev > 0 && curr > prev) {
      const increase = ((curr - prev) / prev) * 100;
      if (increase > 20) {
        insights.push({
          type: "category_increase",
          message: `Gasto com "${cat.categoryName}" aumentou ${increase.toFixed(1)}% em relação ao mês anterior.`,
          severity: "warning",
        });
      }
    }
  }

  if (maxExpense.name) {
    insights.push({
      type: "top_expense",
      message: `Maior despesa do período: ${maxExpense.name} (R$ ${maxExpense.value.toFixed(2)}).`,
      severity: "info",
    });
  }

  return insights;
}
