import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import type { H3Event } from "h3";
import { setCookie } from "h3";

export const MANAGER_COOKIE = "g5_manager";
export const EVAL_COOKIE = "g5_eval";

export type ManagerClaims = {
  sub: string;
  companyId: string;
  email: string;
  name: string;
};

function getSecretBytes(): Uint8Array {
  const s = useRuntimeConfig().jwtSecret;
  if (!s) {
    throw new Error("Missing jwtSecret in runtime config");
  }
  return new TextEncoder().encode(s);
}

export async function signManagerToken(claims: ManagerClaims): Promise<string> {
  const secret = getSecretBytes();
  return new SignJWT({
    companyId: claims.companyId,
    email: claims.email,
    name: claims.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifyManagerToken(
  token: string,
): Promise<ManagerClaims & { sub: string }> {
  const secret = getSecretBytes();
  const { payload } = await jwtVerify(token, secret);
  const p = payload as JWTPayload & {
    companyId?: string;
    email?: string;
    name?: string;
  };
  if (!p.sub || !p.companyId || !p.email || !p.name) {
    throw new Error("Invalid token payload");
  }
  return { sub: p.sub, companyId: p.companyId, email: p.email, name: p.name };
}

export type EvalClaims = { evaluationId: string; companyId: string };

export async function signEvalToken(claims: EvalClaims): Promise<string> {
  const secret = getSecretBytes();
  return new SignJWT({
    evaluationId: claims.evaluationId,
    companyId: claims.companyId,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.evaluationId)
    .setIssuedAt()
    .setExpirationTime("2d")
    .sign(secret);
}

export async function verifyEvalToken(token: string): Promise<EvalClaims> {
  const secret = getSecretBytes();
  const { payload } = await jwtVerify(token, secret);
  const p = payload as JWTPayload & {
    evaluationId?: string;
    companyId?: string;
  };
  if (!p.evaluationId || !p.companyId) {
    throw new Error("Invalid eval token");
  }
  return { evaluationId: p.evaluationId, companyId: p.companyId };
}

export function setManagerCookie(event: H3Event, token: string): void {
  const cfg = useRuntimeConfig();
  setCookie(event, MANAGER_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: Boolean(cfg.cookieSecure),
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function setEvalCookie(event: H3Event, token: string): void {
  const cfg = useRuntimeConfig();
  setCookie(event, EVAL_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: Boolean(cfg.cookieSecure),
    path: "/",
    maxAge: 60 * 60 * 48,
  });
}

export function clearManagerCookie(event: H3Event): void {
  const cfg = useRuntimeConfig();
  setCookie(event, MANAGER_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: Boolean(cfg.cookieSecure),
    path: "/",
    maxAge: 0,
  });
}

export function clearEvalCookie(event: H3Event): void {
  const cfg = useRuntimeConfig();
  setCookie(event, EVAL_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: Boolean(cfg.cookieSecure),
    path: "/",
    maxAge: 0,
  });
}
