import assert from "node:assert/strict";
import test from "node:test";
import { isValidLocalDate, localDateString, Outcome, validAmount, weekRange } from "../lib/kitchen";
import { calculateDinner, dinnerChoices } from "../lib/scenario";
import { summarizeWeek, topDiscardReasons } from "../lib/weekSummary";

test("dinner choices subtract used portions from the fictional starting amounts", () => {
  const keep = calculateDinner();
  assert.deepEqual(keep, { total: 3, usedCount: 0, peppersLeft: 2, spinachLeft: 1 });

  const moveChoice = dinnerChoices.find((choice) => choice.id === "move");
  assert.ok(moveChoice);
  assert.deepEqual(calculateDinner(moveChoice.used), { total: 3, usedCount: 2, peppersLeft: 0, spinachLeft: 1 });

  const useChoice = dinnerChoices.find((choice) => choice.id === "use");
  assert.ok(useChoice);
  assert.deepEqual(calculateDinner(useChoice.used), { total: 3, usedCount: 3, peppersLeft: 0, spinachLeft: 0 });
});

test("dinner scenario rejects fractional or out-of-range used amounts", () => {
  assert.throws(() => calculateDinner({ peppers: 1.5, spinach: 0 }), RangeError);
  assert.throws(() => calculateDinner({ peppers: 3, spinach: 0 }), RangeError);
});

test("amounts need a positive finite value and a compatible unit", () => {
  assert.equal(validAmount(), true);
  assert.equal(validAmount(undefined, "g"), false);
  assert.equal(validAmount(0, "kg"), false);
  assert.equal(validAmount(Number.POSITIVE_INFINITY, "g"), false);
  assert.equal(validAmount(250, "g"), true);
  assert.equal(validAmount(1.5, "kg"), true);
  assert.equal(validAmount(2, "count"), true);
  assert.equal(validAmount(2.5, "count"), false);
});

test("dates are calendar-validated and use local date parts", () => {
  assert.equal(isValidLocalDate("2024-02-29"), true);
  assert.equal(isValidLocalDate("2025-02-29"), false);
  assert.equal(isValidLocalDate("2026-13-01"), false);
  assert.equal(localDateString(new Date(2026, 1, 9, 23, 30)), "2026-02-09");
});

test("this week starts Monday and ends Sunday using local dates", () => {
  const range = weekRange(new Date(2026, 10, 29, 12)); // Sunday in the device's local calendar.
  assert.equal(range.start, "2026-11-23");
  assert.equal(range.end, "2026-11-29");
});

test("weekly totals normalize grams and kilograms but keep counted units separate", () => {
  const rows: Outcome[] = [
    { id: "a", kind: "discarded", name: "beans", category: "Produce", date: "2026-11-23", quantity: 0.5, unit: "kg", reason: "Forgotten" },
    { id: "b", kind: "discarded", name: "spinach", category: "Produce", date: "2026-11-25", quantity: 250, unit: "g", reason: "Changed plans" },
    { id: "c", kind: "discarded", name: "apples", category: "Produce", date: "2026-11-28", quantity: 3, unit: "count", reason: "Other" },
    { id: "d", kind: "discarded", name: "soup", category: "Prepared", date: "2026-11-28", reason: "Prepared too much" },
    { id: "e", kind: "used", name: "rice", category: "Grains", date: "2026-11-29" },
    { id: "f", kind: "used", name: "yogurt", category: "Dairy", date: "2026-11-22" },
    { id: "g", kind: "discarded", name: "bread", category: "Grains", date: "2026-11-30", quantity: 200, unit: "g", reason: "Other" },
  ];
  assert.deepEqual(summarizeWeek(rows, "2026-11-23", "2026-11-29"), {
    discardedCount: 4,
    massGrams: 750,
    countedUnits: 3,
    withoutAmount: 1,
    usedEvents: 1,
  });
});

test("weekly reflection returns tied top discard reasons with matching action IDs", () => {
  const rows: Outcome[] = [
    { id: "a", kind: "discarded", name: "greens", category: "Produce", date: "2026-11-24", reason: "Forgotten" },
    { id: "b", kind: "discarded", name: "bread", category: "Grains", date: "2026-11-25", reason: "Forgotten" },
    { id: "c", kind: "discarded", name: "beans", category: "Produce", date: "2026-11-26", reason: "Changed plans" },
    { id: "d", kind: "discarded", name: "soup", category: "Prepared", date: "2026-11-27", reason: "Changed plans" },
    { id: "e", kind: "used", name: "rice", category: "Grains", date: "2026-11-26" },
  ];
  assert.deepEqual(topDiscardReasons(rows), [
    { reason: "Changed plans", count: 2, actionId: "plan-a-backup-dinner" },
    { reason: "Forgotten", count: 2, actionId: "use-first-spot" },
  ]);
  assert.deepEqual(topDiscardReasons([]), []);
});
