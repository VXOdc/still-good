import assert from "node:assert/strict";
import test from "node:test";
import { comparePlans, LabScenario, planLabScenarios, rankFeasibleRecipes, simulatePlan } from "../lib/planLab";

test("the steady-week fixture is a deterministic tie", () => {
  const scenario = planLabScenarios.find((item) => item.id === "steady-week");
  assert.ok(scenario);
  const first = comparePlans(scenario);
  assert.deepEqual(comparePlans(scenario), first);
  assert.equal(first.difference.usedPortions, 0);
  assert.equal(first.difference.completedDinners, 0);
  assert.equal(first.fixed.totals.completedDinners, first.fixed.totals.eligibleDinnerSlots);
  assert.deepEqual(first.fixed.days.map((day) => day.selectedRecipe), first.flexible.days.map((day) => day.selectedRecipe));
});

test("a cancellation can move a near-deadline recipe without reducing dinner coverage", () => {
  const scenario = planLabScenarios.find((item) => item.id === "canceled-meal");
  assert.ok(scenario);
  const { fixed, flexible, difference } = comparePlans(scenario);
  assert.equal(fixed.days[1].status, "canceled");
  assert.equal(flexible.days[1].status, "canceled");
  assert.deepEqual(fixed.days[1].used, []);
  assert.equal(flexible.days[2].selectedRecipe, "Pepper and spinach bowl");
  assert.equal(flexible.totals.completedDinners, fixed.totals.completedDinners);
  assert.ok(difference.usedPortions > 0);
  assert.equal(fixed.days[2].deadlineRemovals.find((item) => item.ingredientId === "spinach")?.portions, 1);
});

test("the tight trade-off fixture makes the ranking weakness explicit in results", () => {
  const scenario = planLabScenarios.find((item) => item.id === "tight-tradeoff");
  assert.ok(scenario?.weaknessNote);
  const { fixed, flexible } = comparePlans(scenario);
  assert.equal(flexible.days[1].selectedRecipe, "Rice and bean bowl");
  assert.equal(flexible.days[2].status, "skipped");
  assert.equal(fixed.days[2].selectedRecipe, "Bean and carrot soup");
  assert.ok(fixed.totals.completedDinners > flexible.totals.completedDinners);
});

test("the multiple-change fixture models both cancellations without consuming ingredients", () => {
  const scenario = planLabScenarios.find((item) => item.id === "multiple-changes");
  assert.ok(scenario);
  for (const result of [simulatePlan(scenario, "fixed"), simulatePlan(scenario, "flexible")]) {
    const canceled = result.days.filter((day) => day.status === "canceled");
    assert.equal(canceled.length, 2);
    for (const day of canceled) {
      assert.deepEqual(day.used, []);
      assert.equal(day.selectedRecipe, undefined);
    }
  }
});

test("portion conservation holds for every policy and cancellation never cooks a meal", () => {
  for (const scenario of planLabScenarios) {
    for (const policy of ["fixed", "flexible"] as const) {
      const result = simulatePlan(scenario, policy);
      assert.equal(result.totals.startingPortions, result.totals.usedPortions + result.totals.deadlineRemovals + result.totals.remainingPortions);
      const stock = new Map(scenario.pantry.map((ingredient) => [ingredient.id, ingredient.portions]));
      for (const day of result.days) {
        if (day.status === "canceled") {
          assert.equal(day.selectedRecipe, undefined);
          assert.deepEqual(day.used, []);
        }
        if (day.selectedRecipe) {
          const recipe = scenario.recipes.find((item) => item.name === day.selectedRecipe);
          assert.ok(recipe);
          for (const requirement of recipe.requirements) {
            assert.ok((stock.get(requirement.ingredientId) || 0) >= requirement.portions);
            stock.set(requirement.ingredientId, (stock.get(requirement.ingredientId) || 0) - requirement.portions);
          }
        }
        for (const used of day.used) {
          const ingredient = scenario.pantry.find((item) => item.id === used.ingredientId);
          assert.ok(!ingredient?.planningDeadline || day.date <= ingredient.planningDeadline);
        }
        for (const item of day.deadlineRemovals) stock.set(item.ingredientId, (stock.get(item.ingredientId) || 0) - item.portions);
        assert.ok([...stock.values()].every((portions) => portions >= 0));
      }
    }
  }
});

test("feasible recipes rank by near-deadline portions, total portions, preference, then stable ID", () => {
  const base = planLabScenarios[0];
  const scenario: LabScenario = {
    ...base,
    pantry: [
      { id: "urgent", name: "Urgent", portions: 1, planningDeadline: "2026-03-03" },
      { id: "steady", name: "Steady", portions: 1 },
    ],
    recipes: [
      { id: "zeta", name: "Zeta", requirements: [{ ingredientId: "urgent", portions: 1 }] },
      { id: "alpha", name: "Alpha", requirements: [{ ingredientId: "urgent", portions: 1 }] },
      { id: "bigger", name: "Bigger", requirements: [{ ingredientId: "urgent", portions: 1 }, { ingredientId: "steady", portions: 1 }] },
      { id: "stable-z", name: "Stable Z", requirements: [{ ingredientId: "steady", portions: 1 }] },
      { id: "stable-a", name: "Stable A", requirements: [{ ingredientId: "steady", portions: 1 }] },
    ],
    recipePreference: ["zeta", "alpha", "bigger"],
  };
  const ranked = rankFeasibleRecipes(
    scenario,
    scenario.recipes,
    new Map([["urgent", 1], ["steady", 1]]),
    "2026-03-02",
  );
  assert.deepEqual(ranked.map((recipe) => recipe.id), ["bigger", "zeta", "alpha", "stable-a", "stable-z"]);
});

test("invalid non-integer pantry amounts are rejected", () => {
  const scenario = planLabScenarios[0];
  assert.throws(() => simulatePlan({ ...scenario, pantry: [{ ...scenario.pantry[0], portions: 1.5 }] }, "fixed"), RangeError);
});
