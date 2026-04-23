import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";
import { nanoid } from "nanoid";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { createJwtToken, verifyJwtToken } from "./_core/jwt";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import {
  createCategory,
  createPasswordResetToken,
  createTransaction,
  createUser,
  deleteCategory,
  deleteTransaction,
  getCategoriesForUser,
  getCategoryDistribution,
  getInsights,
  getMonthlyEvolution,
  getMonthlyKPIs,
  getPasswordResetToken,
  getTransactions,
  getUserByEmail,
  getUserById,
  markTokenUsed,
  updateTransaction,
  updateUserPassword,
} from "./db";

// ─── Auth Router ──────────────────────────────────────────────────────────────

const authRouter = router({
  me: publicProcedure.query((opts) => opts.ctx.user),

  register: publicProcedure
    .input(
      z.object({
        name: z.string().min(2),
        email: z.string().email(),
        password: z.string().min(6),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const existing = await getUserByEmail(input.email);
      if (existing) {
        throw new TRPCError({ code: "CONFLICT", message: "E-mail já cadastrado." });
      }
      const passwordHash = await bcrypt.hash(input.password, 12);
      const user = await createUser({ name: input.name, email: input.email, passwordHash });
      if (!user) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const token = await createJwtToken({ userId: user.id, openId: user.openId, name: user.name || input.name });
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, token, cookieOptions);
      return { success: true, user: { id: user.id, name: user.name, email: user.email } };
    }),

  login: publicProcedure
    .input(z.object({ email: z.string().email(), password: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const user = await getUserByEmail(input.email);
      if (!user || !user.passwordHash) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "E-mail não encontrado. Verifique ou crie uma nova conta." });
      }
      const valid = await bcrypt.compare(input.password, user.passwordHash);
      if (!valid) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: "Senha incorreta. Tente novamente." });
      }
      const token = await createJwtToken({ userId: user.id, openId: user.openId, name: user.name || "user" });
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, token, cookieOptions);
      return { success: true, user: { id: user.id, name: user.name, email: user.email } };
    }),

  logout: publicProcedure.mutation(({ ctx }) => {
    const cookieOptions = getSessionCookieOptions(ctx.req);
    ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
    return { success: true } as const;
  }),
  requestPasswordReset: publicProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ input }) => {
      const user = await getUserByEmail(input.email);
      // Always return success to prevent email enumeration
      if (!user) return { success: true };
      const token = nanoid(32);
      const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // 1 hour
      await createPasswordResetToken(user.id, token, expiresAt);
      // Send email with reset link
      const resetLink = `${process.env.VITE_FRONTEND_URL || "http://localhost:5173"}/reset-password?token=${token}`;
      const { sendPasswordResetEmail } = await import("./_core/email");
      await sendPasswordResetEmail(user.email || input.email, resetLink);
      return { success: true };
    }),

  resetPassword: publicProcedure
    .input(z.object({ token: z.string(), newPassword: z.string().min(6) }))
    .mutation(async ({ input }) => {
      const record = await getPasswordResetToken(input.token);
      if (!record || record.used || record.expiresAt < new Date()) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Token inválido ou expirado." });
      }
      const passwordHash = await bcrypt.hash(input.newPassword, 12);
      await updateUserPassword(record.userId, passwordHash);
      await markTokenUsed(record.id);
      return { success: true };
    }),
});

// ─── Categories Router ────────────────────────────────────────────────────────

const categoriesRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    return getCategoriesForUser(ctx.user.id);
  }),

  create: protectedProcedure
    .input(z.object({ name: z.string().min(1).max(100), color: z.string().optional() }))
    .mutation(async ({ input, ctx }) => {
      const category = await createCategory({
        userId: ctx.user.id,
        name: input.name,
        color: input.color ?? "#00C853",
        isDefault: false,
      });
      return category;
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await deleteCategory(input.id, ctx.user.id);
      return { success: true };
    }),
});

// ─── Transactions Router ──────────────────────────────────────────────────────

const transactionsRouter = router({
  list: protectedProcedure
    .input(
      z.object({
        type: z.enum(["income", "expense"]).optional(),
        month: z.number().min(1).max(12).optional(),
        year: z.number().optional(),
        categoryId: z.number().optional(),
      })
    )
    .query(async ({ input, ctx }) => {
      return getTransactions(ctx.user.id, input);
    }),

  createIncome: protectedProcedure
    .input(
      z.object({
        amount: z.number().positive(),
        date: z.number(), // timestamp ms
        categoryId: z.number().optional(),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return createTransaction({
        userId: ctx.user.id,
        type: "income",
        amount: input.amount.toFixed(2),
        date: new Date(input.date),
        categoryId: input.categoryId,
        description: input.description,
      });
    }),

  createExpense: protectedProcedure
    .input(
      z.object({
        amount: z.number().positive(),
        date: z.number(), // timestamp ms
        categoryId: z.number().optional(),
        description: z.string().optional(),
        expenseType: z.enum(["fixed", "variable"]).default("variable"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      return createTransaction({
        userId: ctx.user.id,
        type: "expense",
        amount: input.amount.toFixed(2),
        date: new Date(input.date),
        categoryId: input.categoryId,
        description: input.description,
        expenseType: input.expenseType,
      });
    }),


  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        amount: z.number().positive().optional(),
        date: z.number().optional(),
        categoryId: z.number().optional(),
        description: z.string().optional(),
        expenseType: z.enum(["fixed", "variable"]).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { id, ...updateData } = input;
      const data: Record<string, unknown> = {};
      if (updateData.amount !== undefined) data.amount = updateData.amount.toFixed(2);
      if (updateData.date !== undefined) data.date = new Date(updateData.date);
      if (updateData.categoryId !== undefined) data.categoryId = updateData.categoryId;
      if (updateData.description !== undefined) data.description = updateData.description;
      if (updateData.expenseType !== undefined) data.expenseType = updateData.expenseType;
      return updateTransaction(id, ctx.user.id, data);
    }),
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      await deleteTransaction(input.id, ctx.user.id);
      return { success: true };
    }),
});

// ─── Dashboard Router ─────────────────────────────────────────────────────────

const dashboardRouter = router({
  kpis: protectedProcedure
    .input(z.object({ month: z.number().min(1).max(12), year: z.number() }))
    .query(async ({ input, ctx }) => {
      return getMonthlyKPIs(ctx.user.id, input.month, input.year);
    }),

  evolution: protectedProcedure
    .input(z.object({ year: z.number() }))
    .query(async ({ input, ctx }) => {
      return getMonthlyEvolution(ctx.user.id, input.year);
    }),

  categoryDistribution: protectedProcedure
    .input(z.object({ month: z.number().min(1).max(12), year: z.number() }))
    .query(async ({ input, ctx }) => {
      return getCategoryDistribution(ctx.user.id, input.month, input.year);
    }),

    monthComparison: protectedProcedure
    .input(z.object({ month: z.number().min(1).max(12), year: z.number() }))
    .query(async ({ input, ctx }) => {
      const currentMonth = await getMonthlyKPIs(ctx.user.id, input.month, input.year);
      let previousMonthNum = input.month - 1;
      let previousYear = input.year;
      if (previousMonthNum < 1) {
        previousMonthNum = 12;
        previousYear = input.year - 1;
      }
      const previousMonth = await getMonthlyKPIs(ctx.user.id, previousMonthNum, previousYear);
      return {
        current: { month: input.month, year: input.year, ...currentMonth },
        previous: { month: previousMonthNum, year: previousYear, ...previousMonth },
      };
    }),
insights: protectedProcedure
    .input(z.object({ month: z.number().min(1).max(12), year: z.number() }))
    .query(async ({ input, ctx }) => {
      return getInsights(ctx.user.id, input.month, input.year);
    }),
});

// ─── Reports Router ───────────────────────────────────────────────────────────

const reportsRouter = router({
  monthlySummary: protectedProcedure
    .input(z.object({ month: z.number().min(1).max(12), year: z.number() }))
    .query(async ({ input, ctx }) => {
      const [kpis, txs] = await Promise.all([
        getMonthlyKPIs(ctx.user.id, input.month, input.year),
        getTransactions(ctx.user.id, { month: input.month, year: input.year }),
      ]);
      return { kpis, transactions: txs };
    }),
});

// ─── App Router ───────────────────────────────────────────────────────────────

export const appRouter = router({
  system: systemRouter,
  auth: authRouter,
  categories: categoriesRouter,
  transactions: transactionsRouter,
  dashboard: dashboardRouter,
  reports: reportsRouter,
});

export type AppRouter = typeof appRouter;
