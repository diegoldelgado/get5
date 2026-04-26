import { z } from "zod";
import { randomUUID } from "node:crypto";
import { getDb } from "../../utils/db";
import { getActiveTemplateId } from "../../core/journeyService";
import { signEvalToken, setEvalCookie } from "../../utils/jwt";

const bodySchema = z.object({
  companySlug: z.string().min(1),
  channel: z.enum(["presencial", "digital"]).optional().default("presencial"),
});

export default defineEventHandler(async (event) => {
  const body = bodySchema.parse(await readBody(event));
  const db = getDb();
  const company = await db
    .selectFrom("companies")
    .selectAll()
    .where("slug", "=", body.companySlug)
    .executeTakeFirst();
  if (!company) {
    throw createError({ statusCode: 404, statusMessage: "Not found" });
  }
  const templateId = await getActiveTemplateId(db, company.id);
  if (!templateId) {
    throw createError({ statusCode: 400, statusMessage: "No active journey" });
  }
  const sessionToken = randomUUID();
  const row = await db
    .insertInto("evaluations")
    .values({
      company_id: company.id,
      template_id: templateId,
      channel: body.channel,
      status: "in_progress",
      session_token: sessionToken,
      meta: {},
    })
    .returning("id")
    .executeTakeFirstOrThrow();
  const token = await signEvalToken({
    evaluationId: row.id,
    companyId: company.id,
  });
  setEvalCookie(event, token);
  return { evaluationId: row.id };
});
