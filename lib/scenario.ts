export const plannedDinner = { peppers: 2, spinach: 1 } as const;

export const dinnerChoices = [
  { id: "keep", title: "Keep the plan", detail: "Make the plain rice bowl on Thursday.", used: { peppers: 0, spinach: 0 }, mark: "A" },
  { id: "move", title: "Move and adjust the bowl", detail: "Move the bowl up and add the peppers planned for tacos.", used: { peppers: 2, spinach: 0 }, mark: "B" },
  { id: "use", title: "Make a use-it-up bowl", detail: "Add both the peppers and spinach to the bowl.", used: { peppers: 2, spinach: 1 }, mark: "C" },
] as const;

export type DinnerChoiceId = (typeof dinnerChoices)[number]["id"];

export function calculateDinner(used: { peppers: number; spinach: number } = { peppers: 0, spinach: 0 }) {
  if (!Number.isInteger(used.peppers) || used.peppers < 0 || used.peppers > plannedDinner.peppers || !Number.isInteger(used.spinach) || used.spinach < 0 || used.spinach > plannedDinner.spinach) {
    throw new RangeError("Used portions must be whole numbers within the planned amounts.");
  }
  return {
    total: plannedDinner.peppers + plannedDinner.spinach,
    usedCount: used.peppers + used.spinach,
    peppersLeft: plannedDinner.peppers - used.peppers,
    spinachLeft: plannedDinner.spinach - used.spinach,
  };
}
