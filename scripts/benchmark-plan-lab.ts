import { comparePlans, planLabScenarios } from "../lib/planLab";

const runs = planLabScenarios.map((scenario) => {
  const { fixed, flexible } = comparePlans(scenario);
  const startingStock = new Map(scenario.pantry.map((ingredient) => [ingredient.id, ingredient.portions]));
  const initiallyFeasible = scenario.recipes.filter((recipe) =>
    recipe.requirements.every((requirement) => (startingStock.get(requirement.ingredientId) || 0) >= requirement.portions),
  ).length;
  const assignedRecipeIds = [...new Set(scenario.days.flatMap((day) => day.recipeId ? [day.recipeId] : []))];
  const assignedInitiallyFeasible = assignedRecipeIds.filter((id) => {
    const recipe = scenario.recipes.find((item) => item.id === id);
    return !!recipe && recipe.requirements.every((requirement) => (startingStock.get(requirement.ingredientId) || 0) >= requirement.portions);
  }).length;
  const sameOutcome = ["usedPortions", "deadlineRemovals", "remainingPortions", "completedDinners"]
    .every((key) => fixed.totals[key as keyof typeof fixed.totals] === flexible.totals[key as keyof typeof flexible.totals]);
  return {
    fixture: scenario.id,
    title: scenario.title,
    fixed: fixed.totals,
    flexible: flexible.totals,
    tie: sameOutcome,
    recipeAvailability: {
      feasibleSharedRecipesAtStart: initiallyFeasible,
      sharedRecipeCount: scenario.recipes.length,
      assignedRecipesFeasibleAtStart: assignedInitiallyFeasible,
      uniqueAssignedRecipeCount: assignedRecipeIds.length,
    },
    completionDifference: flexible.totals.completedDinners - fixed.totals.completedDinners,
    flexibleUsesMoreButCompletesFewer: flexible.totals.usedPortions > fixed.totals.usedPortions
      && flexible.totals.completedDinners < fixed.totals.completedDinners,
  };
});

console.log(JSON.stringify({
  formatVersion: 1,
  scope: "Committed deterministic fixtures only; not a statistically representative sample.",
  fixtures: runs,
  summary: {
    ties: runs.filter((run) => run.tie).map((run) => run.fixture),
    reversals: runs.filter((run) => run.completionDifference !== 0).map((run) => ({
      fixture: run.fixture,
      fewerDinners: run.completionDifference < 0 ? "flexible" : "fixed",
      difference: Math.abs(run.completionDifference),
    })),
    flexibleCompletesFewer: runs.filter((run) => run.completionDifference < 0).map((run) => run.fixture),
    fixedCompletesFewer: runs.filter((run) => run.completionDifference > 0).map((run) => run.fixture),
    flexibleUsesMoreButCompletesFewer: runs.filter((run) => run.flexibleUsesMoreButCompletesFewer).map((run) => run.fixture),
  },
}, null, 2));
