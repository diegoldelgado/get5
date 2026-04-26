import { getDb } from "../../../../utils/db";
import {
  EVAL_COOKIE,
  verifyEvalToken,
  clearEvalCookie,
} from "../../../../utils/jwt";
import { completeEvaluation } from "../../../../core/evaluationsService";

export default defineEventHandler(async (event) => {
  const id = event.context.params?.id;
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: "Missing id" });
  }
  const token = getCookie(event, EVAL_COOKIE);
  if (!token) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized" });
  }
  const ev = await verifyEvalToken(token);
  if (ev.evaluationId !== id) {
    throw createError({ statusCode: 403, statusMessage: "Forbidden" });
  }
  const db = getDb();
  const res = await completeEvaluation(db, id);
  clearEvalCookie(event);
  return { ok: true, health: res.health };
});
