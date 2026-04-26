import { z } from "zod";
import { getDb } from "../../utils/db";
import {
  getActiveTemplateId,
  loadJourneyForTemplate,
} from "../../core/journeyService";

const qSchema = z.object({
  slug: z.string().min(1),
});

export default defineEventHandler(async (event) => {
  const q = qSchema.parse(getQuery(event));
  const db = getDb();
  const company = await db
    .selectFrom("companies")
    .selectAll()
    .where("slug", "=", q.slug)
    .executeTakeFirst();
  if (!company) {
    throw createError({ statusCode: 404, statusMessage: "Not found" });
  }
  const templateId = await getActiveTemplateId(db, company.id);
  if (!templateId) {
    return { company, template: null, steps: [] as unknown[], itemsByStep: {} };
  }
  const data = await loadJourneyForTemplate(db, templateId);
  if (!data) {
    return { company, template: null, steps: [], itemsByStep: {} };
  }
  return {
    company,
    template: data.template,
    steps: data.steps,
    itemsByStep: data.itemsByStep,
  };
});
