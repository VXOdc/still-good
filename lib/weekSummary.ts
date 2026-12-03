import type { Outcome } from "./kitchen";

export function summarizeWeek(outcomes: Outcome[], start: string, end: string) {
  const entries = outcomes.filter((outcome) => outcome.date >= start && outcome.date <= end);
  const discarded = entries.filter((outcome) => outcome.kind === "discarded");
  return {
    discardedCount: discarded.length,
    massGrams: discarded.reduce((total, outcome) => total + (outcome.quantity && outcome.unit === "g" ? outcome.quantity : outcome.quantity && outcome.unit === "kg" ? outcome.quantity * 1000 : 0), 0),
    countedUnits: discarded.reduce((total, outcome) => total + (outcome.quantity && outcome.unit === "count" ? outcome.quantity : 0), 0),
    withoutAmount: discarded.filter((outcome) => outcome.quantity === undefined).length,
    usedEvents: entries.filter((outcome) => outcome.kind === "used").length,
  };
}

const reasonActions: Record<string, string> = {
  "Changed plans": "plan-a-backup-dinner",
  Forgotten: "use-first-spot",
  "Bought too much": "buy-what-youll-use",
  "Prepared too much": "plan-a-backup-dinner",
  Storage: "use-first-spot",
  Other: "shop-the-fridge",
};

export function topDiscardReasons(outcomes: Outcome[]) {
  const counts = new Map<string, number>();
  for (const outcome of outcomes) {
    if (outcome.kind === "discarded" && outcome.reason) {
      counts.set(outcome.reason, (counts.get(outcome.reason) || 0) + 1);
    }
  }
  const topCount = Math.max(0, ...counts.values());
  return [...counts.entries()]
    .filter(([, count]) => count === topCount && count > 0)
    .map(([reason, count]) => ({ reason, count, actionId: reasonActions[reason] }))
    .sort((a, b) => a.reason.localeCompare(b.reason));
}
