import { z } from "zod";
import { getDb } from "../../utils/db";
import { requireManager } from "../../utils/managerContext";
import { getActiveTemplateId } from "../../core/journeyService";
const itemType = z.enum([
  "stars_5",
  "boolean",
  "nps_0_10",
  "text",
  "photo",
  "timer_seconds",
  "single_select",
  "multi_select",
]);

const bodySchema = z.object({
  stepId: z.string().uuid(),
  label: z.string().min(1),
  type: itemType,
  isRequired: z.boolean().optional().default(true),
  isActive: z.boolean().optional().default(true),
  config: z.record(z.unknown()).optional().default({}),
});

export default defineEventHandler(async (event) => {
  const m = await requireManager(event);
  const body = bodySchema.parse(await readBody(event));
  const db = getDb();
  const templateId = await getActiveTemplateId(db, m.companyId);
  if (!templateId) {
    throw createError({ statusCode: 400, statusMessage: "No active template" });
  }
  const step = await db
    .selectFrom("journey_steps")
    .select("id")
    .where("id", "=", body.stepId)
    .where("template_id", "=", templateId)
    .executeTakeFirst();
  if (!step) {
    throw createError({ statusCode: 404, statusMessage: "Step not found" });
  }
  const last = await db
    .selectFrom("step_items")
    .select("position")
    .where("step_id", "=", body.stepId)
    .orderBy("position", "desc")
    .limit(1)
    .executeTakeFirst();
  const nextPos = last ? last.position + 1 : 1;
  const row = await db
    .insertInto("step_items")
    .values({
      step_id: body.stepId,
      label: body.label,
      type: body.type,
      is_required: body.isRequired,
      is_active: body.isActive,
      position: nextPos,
      config: body.config,
    })
    .returningAll()
    .executeTakeFirstOrThrow();
  return { item: row };
});
