export type LabIngredient = {
  id: string;
  name: string;
  portions: number;
  planningDeadline?: string;
};

export type RecipeRequirement = { ingredientId: string; portions: number };

export type LabRecipe = {
  id: string;
  name: string;
  requirements: readonly RecipeRequirement[];
};

export type LabDay = {
  date: string;
  label: string;
  recipeId: string | null;
  disruption?: { kind: "canceled"; label: string };
};

export type LabScenario = {
  id: string;
  title: string;
  description: string;
  weaknessNote?: string;
  pantry: readonly LabIngredient[];
  recipes: readonly LabRecipe[];
  recipePreference: readonly string[];
  days: readonly LabDay[];
};

export type LabQuantity = { ingredientId: string; name: string; portions: number };
export type DayStatus = "not-a-dinner-slot" | "canceled" | "cooked" | "skipped";

export type LabDayResult = {
  date: string;
  label: string;
  status: DayStatus;
  disruption?: string;
  assignedRecipe?: string;
  selectedRecipe?: string;
  used: LabQuantity[];
  deadlineRemovals: LabQuantity[];
  remaining: LabQuantity[];
  reason: string;
};

export type PlanTotals = {
  startingPortions: number;
  usedPortions: number;
  deadlineRemovals: number;
  remainingPortions: number;
  completedDinners: number;
  eligibleDinnerSlots: number;
};

export type PlanResult = {
  scenarioId: string;
  policy: "fixed" | "flexible";
  days: LabDayResult[];
  totals: PlanTotals;
};

export type PlanComparison = {
  fixed: PlanResult;
  flexible: PlanResult;
  difference: Omit<PlanTotals, "startingPortions">;
};

function localDate(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RangeError(`Invalid local date: ${value}`);
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new RangeError(`Invalid local date: ${value}`);
  }
  return date;
}

function nextLocalDate(value: string): string {
  const date = localDate(value);
  date.setUTCDate(date.getUTCDate() + 1);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function validateScenario(scenario: LabScenario) {
  if (scenario.days.length < 3 || scenario.days.length > 5) throw new RangeError("A Plan Lab week must contain 3 to 5 dated days.");
  const pantryIds = new Set<string>();
  for (const ingredient of scenario.pantry) {
    if (!ingredient.id || pantryIds.has(ingredient.id)) throw new RangeError(`Duplicate or empty ingredient ID: ${ingredient.id}`);
    pantryIds.add(ingredient.id);
    if (!Number.isInteger(ingredient.portions) || ingredient.portions < 0) throw new RangeError(`Invalid starting portions for ${ingredient.name}.`);
    if (ingredient.planningDeadline) localDate(ingredient.planningDeadline);
  }

  const recipeIds = new Set<string>();
  for (const recipe of scenario.recipes) {
    if (!recipe.id || recipeIds.has(recipe.id)) throw new RangeError(`Duplicate or empty recipe ID: ${recipe.id}`);
    recipeIds.add(recipe.id);
    const usedIds = new Set<string>();
    for (const requirement of recipe.requirements) {
      if (!pantryIds.has(requirement.ingredientId) || usedIds.has(requirement.ingredientId)) {
        throw new RangeError(`Recipe ${recipe.id} has an unknown or duplicate ingredient.`);
      }
      if (!Number.isInteger(requirement.portions) || requirement.portions <= 0) {
        throw new RangeError(`Recipe ${recipe.id} has an invalid portion requirement.`);
      }
      usedIds.add(requirement.ingredientId);
    }
  }

  const preferenceIds = new Set(scenario.recipePreference);
  if (preferenceIds.size !== scenario.recipePreference.length || scenario.recipePreference.some((id) => !recipeIds.has(id))) {
    throw new RangeError("Recipe preferences must contain unique IDs from the shared recipe list.");
  }

  for (let index = 0; index < scenario.days.length; index += 1) {
    const day = scenario.days[index];
    localDate(day.date);
    if (index && nextLocalDate(scenario.days[index - 1].date) !== day.date) {
      throw new RangeError("Plan Lab days must be consecutive local calendar dates.");
    }
    if (day.recipeId !== null && !recipeIds.has(day.recipeId)) throw new RangeError(`Unknown assigned recipe: ${day.recipeId}`);
    if (day.disruption && (!day.recipeId || day.disruption.kind !== "canceled")) {
      throw new RangeError("A cancellation must apply to a scheduled dinner slot.");
    }
    for (const ingredient of scenario.pantry) {
      if (ingredient.planningDeadline && ingredient.planningDeadline < day.date && index === 0) {
        throw new RangeError(`Planning deadline for ${ingredient.name} is before the modeled week.`);
      }
    }
  }
}

function feasible(recipe: LabRecipe, stock: ReadonlyMap<string, number>) {
  return recipe.requirements.every((requirement) => (stock.get(requirement.ingredientId) || 0) >= requirement.portions);
}

export function rankFeasibleRecipes(
  scenario: LabScenario,
  recipes: readonly LabRecipe[],
  stock: ReadonlyMap<string, number>,
  date: string,
): LabRecipe[] {
  const tomorrow = nextLocalDate(date);
  const pantry = new Map(scenario.pantry.map((ingredient) => [ingredient.id, ingredient]));
  const preference = new Map(scenario.recipePreference.map((id, index) => [id, index]));

  return recipes.filter((recipe) => feasible(recipe, stock)).slice().sort((a, b) => {
    const score = (recipe: LabRecipe) => recipe.requirements.reduce((sum, requirement) => {
      const ingredient = pantry.get(requirement.ingredientId);
      return sum + (ingredient?.planningDeadline && ingredient.planningDeadline >= date && ingredient.planningDeadline <= tomorrow ? requirement.portions : 0);
    }, 0);
    const portions = (recipe: LabRecipe) => recipe.requirements.reduce((sum, requirement) => sum + requirement.portions, 0);
    return score(b) - score(a)
      || portions(b) - portions(a)
      || (preference.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (preference.get(b.id) ?? Number.MAX_SAFE_INTEGER)
      || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  });
}

export function simulatePlan(scenario: LabScenario, policy: PlanResult["policy"]): PlanResult {
  validateScenario(scenario);
  const pantry = new Map(scenario.pantry.map((ingredient) => [ingredient.id, ingredient]));
  const recipes = new Map(scenario.recipes.map((recipe) => [recipe.id, recipe]));
  const stock = new Map(scenario.pantry.map((ingredient) => [ingredient.id, ingredient.portions]));
  const startingPortions = scenario.pantry.reduce((sum, ingredient) => sum + ingredient.portions, 0);
  let flexibleReplanning = false;
  let usedPortions = 0;
  let deadlineRemovals = 0;
  let completedDinners = 0;
  let eligibleDinnerSlots = 0;

  const days = scenario.days.map((day): LabDayResult => {
    const assigned = day.recipeId ? recipes.get(day.recipeId) : undefined;
    const used: LabQuantity[] = [];
    let status: DayStatus = "not-a-dinner-slot";
    let selected: LabRecipe | undefined;
    let reason = "No dinner was scheduled.";

    if (day.recipeId) {
      if (day.disruption?.kind === "canceled") {
        status = "canceled";
        reason = "The planned dinner was canceled; neither plan uses ingredients or substitutes a dinner.";
        if (policy === "flexible") flexibleReplanning = true;
      } else {
        eligibleDinnerSlots += 1;
        const assignedIsFeasible = !!assigned && feasible(assigned, stock);
        const shouldReplan = policy === "flexible" && (flexibleReplanning || !assignedIsFeasible);
        if (assignedIsFeasible && !shouldReplan) {
          selected = assigned;
          reason = "The assigned recipe was feasible with the portions available at the start of dinner.";
        } else if (shouldReplan) {
          if (!assignedIsFeasible) flexibleReplanning = true;
          selected = rankFeasibleRecipes(scenario, scenario.recipes, stock, day.date)[0];
          reason = selected
            ? `The flexible policy selected ${selected.name} using only today's available portions and the published ranking rule.`
            : "No shared recipe was feasible with the portions available at the start of dinner.";
        } else {
          reason = "The assigned recipe was not feasible with the portions available; the fixed policy skipped this dinner.";
        }

        if (selected) {
          status = "cooked";
          completedDinners += 1;
          for (const requirement of selected.requirements) {
            stock.set(requirement.ingredientId, (stock.get(requirement.ingredientId) || 0) - requirement.portions);
            usedPortions += requirement.portions;
            const ingredient = pantry.get(requirement.ingredientId)!;
            used.push({ ingredientId: ingredient.id, name: ingredient.name, portions: requirement.portions });
          }
        } else {
          status = "skipped";
        }
      }
    }

    const removed: LabQuantity[] = [];
    for (const ingredient of scenario.pantry) {
      if (ingredient.planningDeadline === day.date) {
        const portions = stock.get(ingredient.id) || 0;
        if (portions > 0) {
          stock.set(ingredient.id, 0);
          deadlineRemovals += portions;
          removed.push({ ingredientId: ingredient.id, name: ingredient.name, portions });
        }
      }
    }
    const remaining = scenario.pantry.flatMap((ingredient) => {
      const portions = stock.get(ingredient.id) || 0;
      return portions > 0 ? [{ ingredientId: ingredient.id, name: ingredient.name, portions }] : [];
    });

    return {
      date: day.date,
      label: day.label,
      status,
      ...(day.disruption ? { disruption: day.disruption.label } : {}),
      ...(assigned ? { assignedRecipe: assigned.name } : {}),
      ...(selected ? { selectedRecipe: selected.name } : {}),
      used,
      deadlineRemovals: removed,
      remaining,
      reason,
    };
  });

  const remainingPortions = [...stock.values()].reduce((sum, portions) => sum + portions, 0);
  if (startingPortions !== usedPortions + deadlineRemovals + remainingPortions) {
    throw new Error("Plan Lab portion conservation check failed.");
  }

  return {
    scenarioId: scenario.id,
    policy,
    days,
    totals: { startingPortions, usedPortions, deadlineRemovals, remainingPortions, completedDinners, eligibleDinnerSlots },
  };
}

export function comparePlans(scenario: LabScenario): PlanComparison {
  const fixed = simulatePlan(scenario, "fixed");
  const flexible = simulatePlan(scenario, "flexible");
  return {
    fixed,
    flexible,
    difference: {
      usedPortions: flexible.totals.usedPortions - fixed.totals.usedPortions,
      deadlineRemovals: flexible.totals.deadlineRemovals - fixed.totals.deadlineRemovals,
      remainingPortions: flexible.totals.remainingPortions - fixed.totals.remainingPortions,
      completedDinners: flexible.totals.completedDinners - fixed.totals.completedDinners,
      eligibleDinnerSlots: flexible.totals.eligibleDinnerSlots - fixed.totals.eligibleDinnerSlots,
    },
  };
}

export const planLabScenarios: readonly LabScenario[] = [
  {
    id: "steady-week",
    title: "A steady week",
    description: "Every assigned dinner is feasible. This is a built-in tie: neither policy needs to change the menu.",
    pantry: [
      { id: "rice", name: "Rice", portions: 4 },
      { id: "beans", name: "Beans", portions: 2 },
      { id: "tomatoes", name: "Tomatoes", portions: 1 },
      { id: "greens", name: "Greens", portions: 1 },
    ],
    recipes: [
      { id: "beans-and-rice", name: "Beans and rice", requirements: [{ ingredientId: "beans", portions: 1 }, { ingredientId: "rice", portions: 1 }] },
      { id: "greens-bowl", name: "Greens bowl", requirements: [{ ingredientId: "greens", portions: 1 }, { ingredientId: "rice", portions: 1 }] },
      { id: "rice-bowl", name: "Rice bowl", requirements: [{ ingredientId: "rice", portions: 1 }] },
      { id: "tomato-rice", name: "Tomato rice", requirements: [{ ingredientId: "tomatoes", portions: 1 }, { ingredientId: "rice", portions: 1 }] },
    ],
    recipePreference: ["beans-and-rice", "rice-bowl", "tomato-rice", "greens-bowl"],
    days: [
      { date: "2026-03-02", label: "Mon · Mar 2", recipeId: "rice-bowl" },
      { date: "2026-03-03", label: "Tue · Mar 3", recipeId: "beans-and-rice" },
      { date: "2026-03-04", label: "Wed · Mar 4", recipeId: "tomato-rice" },
      { date: "2026-03-05", label: "Thu · Mar 5", recipeId: "greens-bowl" },
    ],
  },
  {
    id: "canceled-meal",
    title: "One dinner canceled",
    description: "A canceled Tuesday prompts the flexible plan to reconsider Wednesday's dinner. The fixed plan keeps its original menu.",
    pantry: [
      { id: "rice", name: "Rice", portions: 5 },
      { id: "peppers", name: "Peppers", portions: 2, planningDeadline: "2026-04-09" },
      { id: "spinach", name: "Spinach", portions: 1, planningDeadline: "2026-04-08" },
      { id: "beans", name: "Beans", portions: 1 },
    ],
    recipes: [
      { id: "pepper-spinach-bowl", name: "Pepper and spinach bowl", requirements: [{ ingredientId: "rice", portions: 1 }, { ingredientId: "peppers", portions: 2 }, { ingredientId: "spinach", portions: 1 }] },
      { id: "rice-bean-soup", name: "Rice and bean soup", requirements: [{ ingredientId: "rice", portions: 1 }, { ingredientId: "beans", portions: 1 }] },
      { id: "rice-bowl", name: "Rice bowl", requirements: [{ ingredientId: "rice", portions: 1 }] },
    ],
    recipePreference: ["rice-bowl", "rice-bean-soup", "pepper-spinach-bowl"],
    days: [
      { date: "2026-04-06", label: "Mon · Apr 6", recipeId: "rice-bowl" },
      { date: "2026-04-07", label: "Tue · Apr 7", recipeId: "rice-bowl", disruption: { kind: "canceled", label: "Dinner canceled" } },
      { date: "2026-04-08", label: "Wed · Apr 8", recipeId: "rice-bowl" },
      { date: "2026-04-09", label: "Thu · Apr 9", recipeId: "rice-bowl" },
      { date: "2026-04-10", label: "Fri · Apr 10", recipeId: "rice-bowl" },
    ],
  },
  {
    id: "tight-tradeoff",
    title: "A tight trade-off",
    description: "The ranking rule uses near-deadline ingredients as soon as it sees a cancellation. That early choice removes a later option.",
    weaknessNote: "This fixture is deliberately designed to expose a weakness in the simple ranking rule. It is not representative of household planning.",
    pantry: [
      { id: "rice", name: "Rice", portions: 1, planningDeadline: "2026-05-05" },
      { id: "beans", name: "Beans", portions: 1, planningDeadline: "2026-05-06" },
      { id: "carrots", name: "Carrots", portions: 1 },
    ],
    recipes: [
      { id: "bean-carrot-soup", name: "Bean and carrot soup", requirements: [{ ingredientId: "beans", portions: 1 }, { ingredientId: "carrots", portions: 1 }] },
      { id: "rice-bean-bowl", name: "Rice and bean bowl", requirements: [{ ingredientId: "rice", portions: 1 }, { ingredientId: "beans", portions: 1 }] },
      { id: "rice-bowl", name: "Rice bowl", requirements: [{ ingredientId: "rice", portions: 1 }] },
    ],
    recipePreference: ["rice-bean-bowl", "rice-bowl", "bean-carrot-soup"],
    days: [
      { date: "2026-05-04", label: "Mon · May 4", recipeId: "rice-bowl", disruption: { kind: "canceled", label: "Dinner canceled" } },
      { date: "2026-05-05", label: "Tue · May 5", recipeId: "rice-bowl" },
      { date: "2026-05-06", label: "Wed · May 6", recipeId: "bean-carrot-soup" },
    ],
  },
  {
    id: "narrow-menu-overlap",
    title: "A short list of options",
    description: "Only two of the four shared recipes are feasible from the starting pantry. After a cancellation, the deadline rule narrows the choices further.",
    pantry: [
      { id: "rice", name: "Rice", portions: 3 },
      { id: "beans", name: "Beans", portions: 0 },
      { id: "greens", name: "Greens", portions: 1, planningDeadline: "2026-07-08" },
      { id: "tomatoes", name: "Tomatoes", portions: 0 },
    ],
    recipes: [
      { id: "rice-bowl", name: "Rice bowl", requirements: [{ ingredientId: "rice", portions: 1 }] },
      { id: "greens-rice", name: "Greens and rice", requirements: [{ ingredientId: "greens", portions: 1 }, { ingredientId: "rice", portions: 1 }] },
      { id: "bean-stew", name: "Bean stew", requirements: [{ ingredientId: "beans", portions: 1 }] },
      { id: "tomato-rice", name: "Tomato rice", requirements: [{ ingredientId: "tomatoes", portions: 1 }, { ingredientId: "rice", portions: 1 }] },
    ],
    recipePreference: ["rice-bowl", "greens-rice", "bean-stew", "tomato-rice"],
    days: [
      { date: "2026-07-06", label: "Mon · Jul 6", recipeId: "rice-bowl" },
      { date: "2026-07-07", label: "Tue · Jul 7", recipeId: "tomato-rice", disruption: { kind: "canceled", label: "Dinner canceled" } },
      { date: "2026-07-08", label: "Wed · Jul 8", recipeId: "rice-bowl" },
      { date: "2026-07-09", label: "Thu · Jul 9", recipeId: "tomato-rice" },
    ],
  },
  {
    id: "multiple-changes",
    title: "More than one change",
    description: "Two dinners are canceled on different days. The plans compare what happens when the same week shifts more than once.",
    pantry: [
      { id: "rice", name: "Rice", portions: 4 },
      { id: "beans", name: "Beans", portions: 2, planningDeadline: "2026-08-13" },
      { id: "tomatoes", name: "Tomatoes", portions: 2 },
      { id: "spinach", name: "Spinach", portions: 1, planningDeadline: "2026-08-11" },
    ],
    recipes: [
      { id: "rice-bowl", name: "Rice bowl", requirements: [{ ingredientId: "rice", portions: 1 }] },
      { id: "bean-rice", name: "Bean and rice bowl", requirements: [{ ingredientId: "beans", portions: 1 }, { ingredientId: "rice", portions: 1 }] },
      { id: "tomato-rice", name: "Tomato rice", requirements: [{ ingredientId: "tomatoes", portions: 1 }, { ingredientId: "rice", portions: 1 }] },
      { id: "bean-tomato-stew", name: "Bean and tomato stew", requirements: [{ ingredientId: "beans", portions: 1 }, { ingredientId: "tomatoes", portions: 1 }] },
      { id: "spinach-rice", name: "Spinach and rice", requirements: [{ ingredientId: "spinach", portions: 1 }, { ingredientId: "rice", portions: 1 }] },
    ],
    recipePreference: ["bean-tomato-stew", "bean-rice", "spinach-rice", "tomato-rice", "rice-bowl"],
    days: [
      { date: "2026-08-10", label: "Mon · Aug 10", recipeId: "rice-bowl" },
      { date: "2026-08-11", label: "Tue · Aug 11", recipeId: "tomato-rice", disruption: { kind: "canceled", label: "Schedule change · dinner canceled" } },
      { date: "2026-08-12", label: "Wed · Aug 12", recipeId: "rice-bowl" },
      { date: "2026-08-13", label: "Thu · Aug 13", recipeId: "bean-rice", disruption: { kind: "canceled", label: "Plans changed again · dinner canceled" } },
      { date: "2026-08-14", label: "Fri · Aug 14", recipeId: "tomato-rice" },
    ],
  },
];
