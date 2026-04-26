import { z } from "zod";
import { getDb } from "../../../../utils/db";
import { EVAL_COOKIE, verifyEvalToken } from "../../../../utils/jwt";
import { upsertAnswers } from "../../../../core/evaluationsService";
import type { AnswerValue } from "../../../../db/types";

const bodySchema = z.object({
  answers: z.array(
    z.object({
      itemId: z.string().uuid(),
      skipped: z.boolean(),
      value: z.any().optional().nullable(),
    }),
  ),
});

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
  const body = bodySchema.parse(await readBody(event));
  const db = getDb();
  await upsertAnswers(
    db,
    id,
    body.answers.map((a) => ({
      itemId: a.itemId,
      skipped: a.skipped,
      value: a.value as AnswerValue | null,
    })),
  );
  return { ok: true };
});
