export type IngredientId = "peppers" | "spinach" | "rice";

export type RescueIngredient = {
  id: IngredientId;
  name: string;
  portions: number;
  unit: string;
  tint: string;
};

export const rescueInventory: readonly RescueIngredient[] = [
  { id: "peppers", name: "Bell peppers", portions: 2, unit: "whole", tint: "#df9a52" },
  { id: "spinach", name: "Spinach", portions: 1, unit: "bunch", tint: "#698b59" },
  { id: "rice", name: "Rice bowl", portions: 1, unit: "planned meal", tint: "#e5d6b6" },
];

export function startingInventoryCounts(): Record<IngredientId, number> {
  const counts: Record<IngredientId, number> = { peppers: 0, spinach: 0, rice: 0 };
  for (const ingredient of rescueInventory) counts[ingredient.id] = ingredient.portions;
  return counts;
}

export type RescueChoice = {
  id: "keep-plan" | "move-bowl" | "use-it-up";
  letter: "A" | "B" | "C";
  title: string;
  action: string;
  meal: string;
  description: string;
  use: Partial<Record<IngredientId, number>>;
  adaptsPlan: boolean;
};

export const rescueChoices: readonly RescueChoice[] = [
  {
    id: "keep-plan",
    letter: "A",
    title: "Keep Thursday’s plan",
    action: "Leave the planned bowl where it is.",
    meal: "Plain rice bowl · Thursday",
    description: "Tuesday stays open. The peppers and spinach remain in this fictional fridge.",
    use: { rice: 1 },
    adaptsPlan: false,
  },
  {
    id: "move-bowl",
    letter: "B",
    title: "Move and adjust the bowl",
    action: "Bring the bowl forward and add both peppers.",
    meal: "Pepper rice bowl · Tuesday",
    description: "Dinner moves to Tuesday; both peppers join the rice. Spinach remains.",
    use: { rice: 1, peppers: 2 },
    adaptsPlan: true,
  },
  {
    id: "use-it-up",
    letter: "C",
    title: "Make a use-it-up bowl",
    action: "Bring the bowl forward and add both peppers and spinach.",
    meal: "Pepper & spinach rice bowl · Tuesday",
    description: "The moved bowl includes all three available produce portions.",
    use: { rice: 1, peppers: 2, spinach: 1 },
    adaptsPlan: true,
  },
];

export type RescueOutcome = {
  choice: RescueChoice;
  used: RescueIngredient[];
  remaining: RescueIngredient[];
  usedPortions: number;
  completedMeals: number;
  score: number;
  scoreReasons: { label: string; points: number }[];
};

export function calculateRescueOutcome(choiceId: RescueChoice["id"]): RescueOutcome {
  const choice = rescueChoices.find((item) => item.id === choiceId);
  if (!choice) throw new RangeError(`Unknown Fridge Rescue choice: ${choiceId}`);

  const used = rescueInventory.flatMap((ingredient) => {
    const portions = choice.use[ingredient.id] ?? 0;
    if (!Number.isInteger(portions) || portions < 0 || portions > ingredient.portions) {
      throw new RangeError(`Invalid use amount for ${ingredient.name}.`);
    }
    return portions > 0 ? [{ ...ingredient, portions }] : [];
  });
  const remaining = rescueInventory.flatMap((ingredient) => {
    const portions = ingredient.portions - (choice.use[ingredient.id] ?? 0);
    return portions > 0 ? [{ ...ingredient, portions }] : [];
  });
  const usedPortions = used.reduce((sum, item) => sum + item.portions, 0);
  const scoreReasons = [
    { label: "Fictional dinner prepared", points: 50 },
    ...(choice.adaptsPlan ? [{ label: "Adjusted after plans changed", points: 20 }] : []),
    { label: `Scenario portions included (${usedPortions} × 5)`, points: usedPortions * 5 },
  ];

  return {
    choice,
    used,
    remaining,
    usedPortions,
    completedMeals: 1,
    score: scoreReasons.reduce((sum, item) => sum + item.points, 0),
    scoreReasons,
  };
}

export type RescuePhase = "intro" | "fridge" | "decision" | "preparation" | "results";

export type RescueGameState = {
  phase: RescuePhase;
  fridgeOpen: boolean;
  selectedIngredient: IngredientId | null;
  choiceId: RescueChoice["id"] | null;
  paused: boolean;
  settingsOpen: boolean;
  reducedMotion: boolean;
};

export type RescueGameAction =
  | { type: "start" }
  | { type: "toggle-fridge" }
  | { type: "select-ingredient"; ingredient: IngredientId }
  | { type: "continue-to-decision" }
  | { type: "choose"; choiceId: RescueChoice["id"] }
  | { type: "finish-preparation" }
  | { type: "pause" }
  | { type: "resume" }
  | { type: "toggle-settings" }
  | { type: "set-reduced-motion"; value: boolean }
  | { type: "replay" };

export function initialRescueState(reducedMotion = false): RescueGameState {
  return {
    phase: "intro",
    fridgeOpen: false,
    selectedIngredient: null,
    choiceId: null,
    paused: false,
    settingsOpen: false,
    reducedMotion,
  };
}

export function rescueGameReducer(state: RescueGameState, action: RescueGameAction): RescueGameState {
  switch (action.type) {
    case "start":
      return state.phase === "intro" ? { ...state, phase: "fridge" } : state;
    case "toggle-fridge":
      return state.phase === "fridge" ? { ...state, fridgeOpen: !state.fridgeOpen } : state;
    case "select-ingredient":
      return state.phase === "fridge" ? { ...state, selectedIngredient: action.ingredient } : state;
    case "continue-to-decision":
      return state.phase === "fridge" && state.fridgeOpen ? { ...state, phase: "decision" } : state;
    case "choose":
      return state.phase === "decision" ? { ...state, phase: "preparation", choiceId: action.choiceId } : state;
    case "finish-preparation":
      return state.phase === "preparation" ? { ...state, phase: "results" } : state;
    case "pause":
      return state.phase !== "intro" && state.phase !== "results" ? { ...state, paused: true } : state;
    case "resume":
      return { ...state, paused: false, settingsOpen: false };
    case "toggle-settings":
      return { ...state, settingsOpen: !state.settingsOpen };
    case "set-reduced-motion":
      return { ...state, reducedMotion: action.value };
    case "replay":
      return initialRescueState(state.reducedMotion);
  }
}
