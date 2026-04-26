import type { StepItemType } from "../db/types";
import type { AnswerValue } from "../db/types";

export function valueToNumeric(
  type: StepItemType,
  value: AnswerValue | null,
  skipped: boolean,
): number | null {
  if (skipped) {
    return null;
  }
  if (!value) {
    return null;
  }
  switch (type) {
    case "stars_5": {
      const s = value.stars;
      if (typeof s !== "number" || s < 1 || s > 5) {
        return null;
      }
      return (s / 5) * 100;
    }
    case "boolean": {
      if (typeof value.bool !== "boolean") {
        return null;
      }
      return value.bool ? 100 : 0;
    }
    case "nps_0_10": {
      const n = value.nps;
      if (typeof n !== "number" || n < 0 || n > 10) {
        return null;
      }
      return (n / 10) * 100;
    }
    case "text":
    case "photo":
    case "timer_seconds":
    case "single_select":
    case "multi_select":
      return null;
  }
}

export function averageHealth(scores: number[]): number | null {
  if (scores.length === 0) {
    return null;
  }
  const sum = scores.reduce((a, b) => a + b, 0);
  return Math.round((sum / scores.length) * 100) / 100;
}
