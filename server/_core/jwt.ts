import { jwtVerify, SignJWT } from "jose";
import { ENV } from "./env";

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

function getSecret() {
  return new TextEncoder().encode(ENV.cookieSecret);
}

export async function createJwtToken(payload: { userId: number; openId: string; name?: string }): Promise<string> {
  const secretKey = getSecret();
  const expiresInMs = ONE_YEAR_MS;
  const expirationSeconds = Math.floor((Date.now() + expiresInMs) / 1000);
  return new SignJWT({
    openId: payload.openId,
    appId: ENV.appId,
    name: payload.name || "user",
    userId: payload.userId,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setExpirationTime(expirationSeconds)
    .sign(secretKey);
}

export async function verifyJwtToken(token: string) {
  try {
    const secretKey = getSecret();
    const { payload } = await jwtVerify(token, secretKey, { algorithms: ["HS256"] });
    return payload as { openId: string; appId: string; userId: number };
  } catch {
    return null;
  }
}
