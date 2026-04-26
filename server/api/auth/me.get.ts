import { getDb } from "../../utils/db";
import { requireManager } from "../../utils/managerContext";

export default defineEventHandler(async (event) => {
  try {
    const m = await requireManager(event);
    const db = getDb();
    const company = await db
      .selectFrom("companies")
      .selectAll()
      .where("id", "=", m.companyId)
      .executeTakeFirst();
    if (!company) {
      return { user: null };
    }
    return {
      user: { name: m.name, email: m.email, companyId: m.companyId, company },
    };
  } catch {
    return { user: null };
  }
});
