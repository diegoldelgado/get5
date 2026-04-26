import { getDb } from "../../utils/db";
import { getManagerDashboardData } from "../../core/dashboardService";
import { requireManager } from "../../utils/managerContext";

export default defineEventHandler(async (event) => {
  const m = await requireManager(event);
  const db = getDb();
  return getManagerDashboardData(db, m.companyId);
});
