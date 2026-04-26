import { z } from "zod";
import { getDb } from "../../utils/db";
import { requireManager } from "../../utils/managerContext";
import { getActiveTemplateId } from "../../core/journeyService";

const bodySchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  icon: z.string().optional().nullable(),
  weightPercent: z.number().int().min(0).max(100).optional().default(0),
  skippable: z.boolean().optional().default(false),
});

export default defineEventHandler(async (event) => {
  const m = await requireManager(event);
  const body = bodySchema.parse(await readBody(event));
  const db = getDb();
  const templateId = await getActiveTemplateId(db, m.companyId);
  if (!templateId) {
    throw createError({ statusCode: 400, statusMessage: "No active template" });
  }
  const last = await db
    .selectFrom("journey_steps")
    .select("position")
    .where("template_id", "=", templateId)
    .orderBy("position", "desc")
    .limit(1)
    .executeTakeFirst();
  const nextPos = last ? last.position + 1 : 1;
  const row = await db
    .insertInto("journey_steps")
    .values({
      template_id: templateId,
      title: body.title,
      description: body.description ?? null,
      icon: body.icon ?? null,
      position: nextPos,
      weight_percent: body.weightPercent,
      skippable: body.skippable,
    })
    .returningAll()
    .executeTakeFirstOrThrow();
  return { step: row };
});
