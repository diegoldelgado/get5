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
  const step = await db
    .selectFrom("journey_steps")
    .select("id")
    .where("id", "=", id)
    .where("template_id", "=", templateId)
    .executeTakeFirst();
  if (!step) {
    throw createError({ statusCode: 404, statusMessage: "Not found" });
  }
  await db.deleteFrom("journey_steps").where("id", "=", id).execute();
  return { ok: true };
});
