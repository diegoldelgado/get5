import { z } from "zod";
import { getDb } from "../../../utils/db";
import { requireManager } from "../../../utils/managerContext";
import { getActiveTemplateId } from "../../../core/journeyService";
import type { StepItemType } from "../../../db/types";

const bodySchema = z.object({
  label: z.string().min(1).optional(),
  type: z.string().optional(),
  isRequired: z.boolean().optional(),
  isActive: z.boolean().optional(),
  position: z.number().int().min(1).optional(),
  config: z.record(z.unknown()).optional(),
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
  const item = await db
    .selectFrom("step_items")
    .innerJoin("journey_steps", "journey_steps.id", "step_items.step_id")
    .select("step_items.id")
    .where("step_items.id", "=", id)
    .where("journey_steps.template_id", "=", templateId)
    .executeTakeFirst();
  if (!item) {
    throw createError({ statusCode: 404, statusMessage: "Not found" });
  }
  const next: Record<string, unknown> = {};
  if (body.label !== undefined) {
    next.label = body.label;
  }
  if (body.type !== undefined) {
    next.type = body.type as StepItemType;
  }
  if (body.isRequired !== undefined) {
    next.is_required = body.isRequired;
  }
  if (body.isActive !== undefined) {
    next.is_active = body.isActive;
  }
  if (body.position !== undefined) {
    next.position = body.position;
  }
  if (body.config !== undefined) {
    next.config = body.config;
  }
  if (Object.keys(next).length === 0) {
    const full = await db
      .selectFrom("step_items")
      .selectAll()
      .where("id", "=", id)
      .executeTakeFirstOrThrow();
    return { item: full };
  }
  const row = await db
    .updateTable("step_items")
    .set(next as never)
    .where("id", "=", id)
    .returningAll()
    .executeTakeFirstOrThrow();
  return { item: row };
});
