import { getDb } from "../../../utils/db";
import { requireManager } from "../../../utils/managerContext";
import { getActiveTemplateId } from "../../../core/journeyService";

export default defineEventHandler(async (event) => {
  const m = await requireManager(event);
  const id = event.context.params?.id;
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: "Missing id" });
  }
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
  await db.deleteFrom("step_items").where("id", "=", id).execute();
  return { ok: true };
});
