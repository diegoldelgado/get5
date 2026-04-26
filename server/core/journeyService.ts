import type { Kysely } from "kysely";
import type { Database } from "../db/types";

export async function getActiveTemplateId(
  db: Kysely<Database>,
  companyId: string,
): Promise<string | null> {
  const row = await db
    .selectFrom("evaluation_templates")
    .select("id")
    .where("company_id", "=", companyId)
    .where("is_active", "=", true)
    .executeTakeFirst();
  return row?.id ?? null;
}

export async function loadJourneyForTemplate(
  db: Kysely<Database>,
  templateId: string,
) {
  const template = await db
    .selectFrom("evaluation_templates")
    .selectAll()
    .where("id", "=", templateId)
    .executeTakeFirst();
  if (!template) {
    return null;
  }
  const steps = await db
    .selectFrom("journey_steps")
    .selectAll()
    .where("template_id", "=", templateId)
    .orderBy("position", "asc")
    .execute();
  const stepIds = steps.map((s) => s.id);
  if (stepIds.length === 0) {
    return {
      template,
      steps: [],
      itemsByStep: {} as Record<string, unknown[]>,
    };
  }
  const items = await db
    .selectFrom("step_items")
    .selectAll()
    .where("step_id", "in", stepIds)
    .orderBy("position", "asc")
    .execute();
  const itemsByStep: Record<string, typeof items> = {};
  for (const s of steps) {
    itemsByStep[s.id] = [];
  }
  for (const it of items) {
    if (!itemsByStep[it.step_id]) {
      itemsByStep[it.step_id] = [];
    }
    itemsByStep[it.step_id].push(it);
  }
  return { template, steps, itemsByStep };
}

export async function countItemsInTemplate(
  db: Kysely<Database>,
  templateId: string,
): Promise<number> {
  const rows = await db
    .selectFrom("step_items")
    .innerJoin("journey_steps", "journey_steps.id", "step_items.step_id")
    .select("step_items.id")
    .where("journey_steps.template_id", "=", templateId)
    .execute();
  return rows.length;
}
