import { describe, expect, it } from "vitest";

describe("Resend Integration", () => {
  it("should have RESEND_API_KEY configured", () => {
    const apiKey = process.env.RESEND_API_KEY;
    expect(apiKey).toBeDefined();
    expect(apiKey).toBeTruthy();
    expect(apiKey).toMatch(/^re_/); // Resend keys start with re_
  });

  it("should be able to import email helper", async () => {
    const { sendPasswordResetEmail } = await import("./_core/email");
    expect(sendPasswordResetEmail).toBeDefined();
    expect(typeof sendPasswordResetEmail).toBe("function");
  });
});
