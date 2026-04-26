import { z } from "zod";
import { getDb } from "../../../utils/db";
import { requireManager } from "../../../utils/managerContext";
import { getActiveTemplateId } from "../../../core/journeyService";

const bodySchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  icon: z.string().optional().nullable(),
  weightPercent: z.number().int().min(0).max(100).optional(),
  skippable: z.boolean().optional(),
  position: z.number().int().min(1).optional(),
});

export default defineEventHandler(async (event) => {
  const m = await requireManager(event);
  const id = event.context.params?.id;
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: "Missing id" });
  }
  const body = bodySchema.parse(await readBody(event));
  const db = getDb();
  const templateId = await getActiveTemplateId(db, m.companyId);
  if (!templateId) {
    throw createError({ statusCode: 400, statusMessage: "No active template" });
  }
  const step = await db
    .selectFrom("journey_steps")
    .selectAll()
    .where("id", "=", id)
    .where("template_id", "=", templateId)
    .executeTakeFirst();
  if (!step) {
    throw createError({ statusCode: 404, statusMessage: "Not found" });
  }
  const next: Record<string, unknown> = {};
  if (body.title !== undefined) {
    next.title = body.title;
  }
  if (body.description !== undefined) {
    next.description = body.description;
  }
  if (body.icon !== undefined) {
    next.icon = body.icon;
  }
  if (body.weightPercent !== undefined) {
    next.weight_percent = body.weightPercent;
  }
  if (body.skippable !== undefined) {
    next.skippable = body.skippable;
  }
  if (body.position !== undefined) {
    next.position = body.position;
  }
  if (Object.keys(next).length === 0) {
    return { step };
  }
  const row = await db
    .updateTable("journey_steps")
    .set(next as never)
    .where("id", "=", id)
    .returningAll()
    .executeTakeFirstOrThrow();
  return { step: row };
});
