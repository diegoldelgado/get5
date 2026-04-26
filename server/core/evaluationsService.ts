import type { Kysely } from "kysely";
import type { Database, AnswerValue } from "../db/types";
import { valueToNumeric, averageHealth } from "./scoring";
import type { StepItemType } from "../db/types";

export async function getItemTypeMap(
  db: Kysely<Database>,
  itemIds: string[],
): Promise<Map<string, { type: StepItemType }>> {
  if (itemIds.length === 0) {
    return new Map();
  }
  const rows = await db
    .selectFrom("step_items")
    .select(["id", "type"])
    .where("id", "in", itemIds)
    .execute();
  const m = new Map<string, { type: StepItemType }>();
  for (const r of rows) {
    m.set(r.id, { type: r.type });
  }
  return m;
}

export async function upsertAnswers(
  db: Kysely<Database>,
  evaluationId: string,
  answers: { itemId: string; value: AnswerValue | null; skipped: boolean }[],
): Promise<void> {
  if (answers.length === 0) {
    return;
  }
  const itemIds = answers.map((a) => a.itemId);
  const types = await getItemTypeMap(db, itemIds);
  for (const a of answers) {
    const t = types.get(a.itemId)?.type;
    if (!t) {
      throw new Error("Unknown item");
    }
    const num = valueToNumeric(t, a.value, a.skipped);
    const existing = await db
      .selectFrom("evaluation_answers")
      .select("id")
      .where("evaluation_id", "=", evaluationId)
      .where("item_id", "=", a.itemId)
      .executeTakeFirst();
    if (existing) {
      await db
        .updateTable("evaluation_answers")
        .set({
          skipped: a.skipped,
          value: a.value,
          numeric_value: num === null ? null : String(num),
        })
        .where("id", "=", existing.id)
        .execute();
    } else {
      await db
        .insertInto("evaluation_answers")
        .values({
          evaluation_id: evaluationId,
          item_id: a.itemId,
          skipped: a.skipped,
          value: a.value,
          numeric_value: num === null ? null : String(num),
        })
        .execute();
    }
  }
}

export async function completeEvaluation(
  db: Kysely<Database>,
  evaluationId: string,
): Promise<{ health: number | null }> {
  const rows = await db
    .selectFrom("evaluation_answers")
    .select("numeric_value")
    .where("evaluation_id", "=", evaluationId)
    .where("skipped", "=", false)
    .execute();
  const nums = rows
    .map((r) => (r.numeric_value ? Number(r.numeric_value) : null))
    .filter((n): n is number => n !== null && Number.isFinite(n));
  const health = averageHealth(nums);
  const healthStr = health === null ? null : String(health);
  await db
    .updateTable("evaluations")
    .set({
      status: "completed",
      completed_at: new Date(),
      health_score: healthStr,
    })
    .where("id", "=", evaluationId)
    .execute();
  return { health };
}
