import { getDb } from "../../utils/db";
import { requireManager } from "../../utils/managerContext";
import {
  getActiveTemplateId,
  loadJourneyForTemplate,
  countItemsInTemplate,
} from "../../core/journeyService";

export default defineEventHandler(async (event) => {
  const m = await requireManager(event);
  const db = getDb();
  const templateId = await getActiveTemplateId(db, m.companyId);
  if (!templateId) {
    return {
      template: null,
      steps: [] as unknown[],
      itemsByStep: {},
      itemCount: 0,
    };
  }
  const data = await loadJourneyForTemplate(db, templateId);
  if (!data) {
    return { template: null, steps: [], itemsByStep: {}, itemCount: 0 };
  }
  const itemCount = await countItemsInTemplate(db, templateId);
  return {
    template: data.template,
    steps: data.steps,
    itemsByStep: data.itemsByStep,
    itemCount,
  };
});
