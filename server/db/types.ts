import type { Generated, JSONColumnType } from "kysely";

export type StepItemType =
  | "stars_5"
  | "boolean"
  | "nps_0_10"
  | "text"
  | "photo"
  | "timer_seconds"
  | "single_select"
  | "multi_select";

export interface CompaniesTable {
  id: Generated<string>;
  name: string;
  slug: string;
  created_at: Date;
}

export interface UsersTable {
  id: Generated<string>;
  company_id: string;
  email: string;
  password_hash: string;
  name: string;
  role: "admin" | "manager";
  created_at: Date;
}

export interface EvaluationTemplatesTable {
  id: Generated<string>;
  company_id: string;
  name: string;
  status: "draft" | "published";
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface JourneyStepsTable {
  id: Generated<string>;
  template_id: string;
  title: string;
  description: string | null;
  icon: string | null;
  position: number;
  weight_percent: number;
  skippable: boolean;
  created_at: Date;
}

export type StepItemConfig = Record<string, unknown> & {
  options?: string[];
  chips?: string[];
};

export interface StepItemsTable {
  id: Generated<string>;
  step_id: string;
  label: string;
  type: StepItemType;
  config: JSONColumnType<StepItemConfig>;
  is_required: boolean;
  is_active: boolean;
  position: number;
  created_at: Date;
}

export interface EvaluationsTable {
  id: Generated<string>;
  company_id: string;
  template_id: string;
  channel: "presencial" | "digital";
  status: "in_progress" | "completed" | "abandoned";
  health_score: string | null;
  started_at: Date;
  completed_at: Date | null;
  session_token: string | null;
  meta: JSONColumnType<Record<string, unknown>>;
}

export type AnswerValue = Record<string, unknown> & {
  stars?: number;
  bool?: boolean;
  nps?: number;
  text?: string;
  photoUrls?: string[];
  seconds?: number;
  selected?: string;
  selectedMulti?: string[];
  chips?: string[];
};

export interface EvaluationAnswersTable {
  id: Generated<string>;
  evaluation_id: string;
  item_id: string;
  skipped: boolean;
  value: JSONColumnType<AnswerValue | null>;
  numeric_value: string | null;
  created_at: Date;
}

export interface Database {
  companies: CompaniesTable;
  users: UsersTable;
  evaluation_templates: EvaluationTemplatesTable;
  journey_steps: JourneyStepsTable;
  step_items: StepItemsTable;
  evaluations: EvaluationsTable;
  evaluation_answers: EvaluationAnswersTable;
}
