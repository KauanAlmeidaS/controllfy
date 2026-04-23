import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// ─── Helpers ──────────────────────────────────────────────────────────────────

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createMockContext(user?: AuthenticatedUser): TrpcContext {
  const clearedCookies: unknown[] = [];
  const setCookies: unknown[] = [];

  return {
    user: user ?? null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: unknown) => {
        clearedCookies.push({ name, options });
      },
      cookie: (name: string, value: string, options: unknown) => {
        setCookies.push({ name, value, options });
      },
    } as unknown as TrpcContext["res"],
  };
}

function createAuthUser(): AuthenticatedUser {
  return {
    id: 999,
    openId: "test-openid-999",
    email: "test@controllfy.com",
    name: "Test User",
    loginMethod: "local",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
}

// ─── Auth Tests ───────────────────────────────────────────────────────────────

describe("auth.me", () => {
  it("returns null when not authenticated", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("returns user when authenticated", async () => {
    const user = createAuthUser();
    const ctx = createMockContext(user);
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.me();
    expect(result).toMatchObject({ id: 999, email: "test@controllfy.com" });
  });
});

describe("auth.logout", () => {
  it("returns success and clears cookie", async () => {
    const user = createAuthUser();
    const clearedCookies: Array<{ name: string; options: Record<string, unknown> }> = [];
    const ctx: TrpcContext = {
      user,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: {
        clearCookie: (name: string, options: Record<string, unknown>) => {
          clearedCookies.push({ name, options });
        },
      } as unknown as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe("app_session_id");
  });
});

// ─── Categories Tests (protected) ────────────────────────────────────────────

describe("categories.list", () => {
  it("throws UNAUTHORIZED when not authenticated", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.categories.list()).rejects.toThrow();
  });
});

// ─── Transactions Tests (protected) ──────────────────────────────────────────

describe("transactions.list", () => {
  it("throws UNAUTHORIZED when not authenticated", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.transactions.list({})).rejects.toThrow();
  });
});

// ─── Dashboard Tests (protected) ─────────────────────────────────────────────

describe("dashboard.kpis", () => {
  it("throws UNAUTHORIZED when not authenticated", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.dashboard.kpis({ month: 4, year: 2026 })).rejects.toThrow();
  });
});

describe("dashboard.insights", () => {
  it("throws UNAUTHORIZED when not authenticated", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.dashboard.insights({ month: 4, year: 2026 })).rejects.toThrow();
  });
});

// ─── Reports Tests (protected) ───────────────────────────────────────────────

describe("reports.monthlySummary", () => {
  it("throws UNAUTHORIZED when not authenticated", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.reports.monthlySummary({ month: 4, year: 2026 })).rejects.toThrow();
  });
});
