import type { H3Event } from "h3";
import { getCookie } from "h3";
import { MANAGER_COOKIE, verifyManagerToken } from "./jwt";

export type ManagerContext = {
  userId: string;
  companyId: string;
  email: string;
  name: string;
};

export async function requireManager(event: H3Event): Promise<ManagerContext> {
  const token = getCookie(event, MANAGER_COOKIE);
  if (!token) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }
  try {
    const p = await verifyManagerToken(token);
    return {
      userId: p.sub,
      companyId: p.companyId,
      email: p.email,
      name: p.name,
    };
  } catch {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }
}
