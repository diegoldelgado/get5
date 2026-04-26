import pg from "pg";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}
const email = (
  process.env.SEED_ADMIN_EMAIL || "diego@padariareal.com.br"
).toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD || "12345678";
const name = "Diego";
const companyName = "Padaria Real";
const slug = "padaria-real";

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  const companyId = randomUUID();
  const userId = randomUUID();
  const templateId = randomUUID();
  const hash = await bcrypt.hash(password, 10);
  await client.query("BEGIN");
  await client.query(
    `INSERT INTO companies (id, name, slug) VALUES ($1, $2, $3)`,
    [companyId, companyName, slug],
  );
  await client.query(
    `INSERT INTO users (id, company_id, email, password_hash, name, role) VALUES ($1, $2, $3, $4, $5, 'admin')`,
    [userId, companyId, email, hash, name],
  );
  await client.query(
    `INSERT INTO evaluation_templates (id, company_id, name, status, is_active) VALUES ($1, $2, $3, 'published', true)`,
    [templateId, companyId, "Padaria — Jornada completa"],
  );
  const steps = [
    { t: "Chegada", ic: "🚪", p: 1, w: 10 },
    { t: "Espera", ic: "⏱", p: 2, w: 10 },
    { t: "Atendimento", ic: "👥", p: 3, w: 25 },
    { t: "Consumo", ic: "🥖", p: 4, w: 20 },
    { t: "Pagamento", ic: "💳", p: 5, w: 15 },
    { t: "Saída", ic: "👋", p: 6, w: 20 },
  ];
  const stepIds = [];
  for (const s of steps) {
    const sid = randomUUID();
    stepIds.push(sid);
    await client.query(
      `INSERT INTO journey_steps (id, template_id, title, description, icon, position, weight_percent, skippable) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [sid, templateId, s.t, "Etapa da jornada", s.ic, s.p, s.w, false],
    );
  }
  const firstStep = stepIds[0];
  const third = stepIds[2];
  const itemA = randomUUID();
  const itemB = randomUUID();
  await client.query(
    `INSERT INTO step_items (id, step_id, label, type, config, is_required, is_active, position) VALUES ($1, $2, 'Condições do espaço (limpeza)', 'stars_5', '{}', true, true, 1)`,
    [itemA, firstStep],
  );
  await client.query(
    `INSERT INTO step_items (id, step_id, label, type, config, is_required, is_active, position) VALUES ($1, $2, 'Equipe & atendimento — cordialidade', 'stars_5', '{}', true, true, 1)`,
    [itemB, third],
  );
  await client.query("COMMIT");
  console.log("Seed OK:", {
    company: slug,
    email,
    password: "(env SEED_ADMIN_PASSWORD or default)",
  });
} catch (e) {
  await client.query("ROLLBACK");
  console.error(e);
  process.exit(1);
} finally {
  await client.end();
}
