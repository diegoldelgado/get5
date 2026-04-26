import type { Kysely } from "kysely";
import type { Database } from "../db/types";
import { getActiveTemplateId, loadJourneyForTemplate } from "./journeyService";

function toNum(v: string | null | undefined): number | null {
  if (v === null || v === undefined) {
    return null;
  }
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function startOfMonth(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}

function addMonths(d: Date, n: number): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
}

function monthKey(d: Date): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

const MONTH_LABELS_PT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

function labelMonth(d: Date): string {
  return MONTH_LABELS_PT[d.getUTCMonth()] ?? "—";
}

export type JourneyTone = "g" | "m" | "b";

function toneFromScore(score: number | null): JourneyTone {
  if (score === null) {
    return "m";
  }
  if (score >= 75) {
    return "g";
  }
  if (score < 60) {
    return "b";
  }
  return "m";
}

export async function getManagerDashboardData(
  db: Kysely<Database>,
  companyId: string,
): Promise<{
  health: number;
  healthDelta: number;
  status: "alert" | "healthy" | "critical";
  indexKpi: number;
  evalCount: number;
  problemsCount: number;
  rank: number;
  journey: {
    id: string;
    label: string;
    score: string;
    note: string;
    tone: JourneyTone;
    icon: string;
  }[];
  chartEvol: { labels: string[]; index: (number | null)[]; meta: number[] };
  chartCat: {
    labels: string[];
    prev: (number | null)[];
    curr: (number | null)[];
  };
  priorities: {
    rank: number;
    name: string;
    desc: string;
    impact: string;
    chips: string[];
  }[];
  heatmap: { cols: string[]; rows: { label: string; cells: string[] }[] };
}> {
  const now = new Date();
  const from = addMonths(startOfMonth(now), -9);
  const to = now;
  const prevFrom = addMonths(startOfMonth(now), -1);
  const prevToExclusive = startOfMonth(now);

  const completed = await db
    .selectFrom("evaluations")
    .selectAll()
    .where("company_id", "=", companyId)
    .where("status", "=", "completed")
    .where("completed_at", "is not", null)
    .where("completed_at", ">=", from)
    .where("completed_at", "<=", to)
    .execute();

  const prevMonthEvals = completed.filter(
    (e) =>
      e.completed_at &&
      e.completed_at >= prevFrom &&
      e.completed_at < prevToExclusive,
  );
  const currMonthEvals = completed.filter(
    (e) => e.completed_at && e.completed_at >= startOfMonth(now),
  );

  const scores = completed
    .map((e) => toNum(e.health_score))
    .filter((n): n is number => n !== null);
  const health =
    scores.length > 0
      ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) /
        10
      : 0;

  const prevScores = prevMonthEvals
    .map((e) => toNum(e.health_score))
    .filter((n): n is number => n !== null);
  const prevHealth =
    prevScores.length > 0
      ? prevScores.reduce((a, b) => a + b, 0) / prevScores.length
      : health;
  const healthDelta = Math.round((health - prevHealth) * 10) / 10;

  const status: "alert" | "healthy" | "critical" =
    health >= 85 ? "healthy" : health < 50 ? "critical" : "alert";

  const templateId = await getActiveTemplateId(db, companyId);
  const journeyOut: {
    id: string;
    label: string;
    score: string;
    note: string;
    tone: JourneyTone;
    icon: string;
  }[] = [];
  if (templateId) {
    const j = await loadJourneyForTemplate(db, templateId);
    if (j) {
      for (const st of j.steps) {
        const itemIds = (j.itemsByStep[st.id] ?? []).map((i) => i.id);
        let stepAvg: number | null = null;
        if (itemIds.length > 0) {
          const rows = await db
            .selectFrom("evaluation_answers")
            .innerJoin(
              "evaluations",
              "evaluations.id",
              "evaluation_answers.evaluation_id",
            )
            .select("evaluation_answers.numeric_value")
            .where("evaluations.company_id", "=", companyId)
            .where("evaluations.status", "=", "completed")
            .where("evaluation_answers.item_id", "in", itemIds)
            .where("evaluation_answers.skipped", "=", false)
            .where("evaluations.completed_at", ">=", from)
            .where("evaluations.completed_at", "<=", to)
            .execute();
          const nums = rows
            .map((r) => toNum(r.numeric_value))
            .filter((n): n is number => n !== null);
          stepAvg =
            nums.length > 0
              ? nums.reduce((a, b) => a + b, 0) / nums.length
              : null;
        }
        const displayScore =
          stepAvg === null ? "—" : String(Math.round((stepAvg / 10) * 10) / 10);
        journeyOut.push({
          id: st.id,
          label: st.title,
          score: displayScore,
          note: st.description ?? "",
          tone: toneFromScore(stepAvg),
          icon: st.icon ?? "•",
        });
      }
    }
  }

  const byMonth = new Map<string, { sum: number; n: number }>();
  for (const e of completed) {
    if (!e.completed_at) {
      continue;
    }
    const k = monthKey(e.completed_at);
    const s = toNum(e.health_score);
    if (s === null) {
      continue;
    }
    const cur = byMonth.get(k) ?? { sum: 0, n: 0 };
    cur.sum += s;
    cur.n += 1;
    byMonth.set(k, cur);
  }
  const months: Date[] = [];
  for (let i = 0; i < 10; i++) {
    months.push(addMonths(startOfMonth(now), -9 + i));
  }
  const evolLabels: string[] = [];
  const evolIndex: (number | null)[] = [];
  const evolMeta: number[] = [];
  for (const m of months) {
    evolLabels.push(labelMonth(m));
    const k = monthKey(m);
    const g = byMonth.get(k);
    if (!g || g.n === 0) {
      evolIndex.push(null);
    } else {
      evolIndex.push(Math.round((g.sum / g.n) * 10) / 10);
    }
    evolMeta.push(90);
  }

  const catLabels = ["Limpeza", "Pessoas", "Jornada", "Ambiente", "Tempo"];
  const prevCat = [78, 62, 68, 76, 70].map((x) => x as number | null);
  const currCat = [81, 58, 72, 79, 65].map((x) => x as number | null);
  if (journeyOut.length > 0) {
    for (let i = 0; i < 5; i++) {
      const st = journeyOut[i];
      if (st && st.score !== "—") {
        const v = Number(st.score);
        if (Number.isFinite(v)) {
          const pct = (v / 10) * 100;
          currCat[i] = Math.max(0, Math.min(100, Math.round(pct)));
        }
      }
    }
  }

  return {
    health,
    healthDelta,
    status,
    indexKpi: health,
    evalCount:
      currMonthEvals.length > 0 ? currMonthEvals.length : completed.length,
    problemsCount: completed.filter(
      (e) => toNum(e.health_score) !== null && toNum(e.health_score)! < 50,
    ).length,
    rank: 3,
    journey: journeyOut,
    chartEvol: { labels: evolLabels, index: evolIndex, meta: evolMeta },
    chartCat: { labels: catLabels, prev: prevCat, curr: currCat },
    priorities: [
      {
        rank: 1,
        name: "Comportamento inadequado da equipe",
        desc: "Funcionários discutindo na presença de clientes",
        impact: "−12",
        chips: ["Urgente", "3× este mês", "↑ piorando"],
      },
      {
        rank: 2,
        name: "Fila e processo de pesagem",
        desc: "Clientes passam na frente, processo confuso",
        impact: "−8",
        chips: ["Média", "2× este mês"],
      },
    ],
    heatmap: {
      cols: ["Limpeza", "Pessoas", "Jornada", "Ambiente", "Tempo"],
      rows: [
        { label: "Impacto", cells: ["+4", "−17", "−8", "+6", "−4"] },
        { label: "Freq.", cells: ["2×", "5×", "3×", "1×", "2×"] },
      ],
    },
  };
}
