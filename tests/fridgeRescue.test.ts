import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateRescueOutcome,
  initialRescueState,
  rescueGameReducer,
} from "../lib/fridgeRescue";

test("keeping the Thursday bowl uses rice and leaves both peppers and spinach", () => {
  const result = calculateRescueOutcome("keep-plan");
  assert.deepEqual(result.used.map(({ id, portions }) => [id, portions]), [["rice", 1]]);
  assert.deepEqual(result.remaining.map(({ id, portions }) => [id, portions]), [["peppers", 2], ["spinach", 1]]);
  assert.equal(result.score, 55);
  assert.equal(result.completedMeals, 1);
});

test("moving and adjusting the bowl uses both peppers and leaves spinach", () => {
  const result = calculateRescueOutcome("move-bowl");
  assert.deepEqual(result.used.map(({ id, portions }) => [id, portions]), [["peppers", 2], ["rice", 1]]);
  assert.deepEqual(result.remaining.map(({ id, portions }) => [id, portions]), [["spinach", 1]]);
  assert.equal(result.score, 85);
});

test("the use-it-up bowl uses peppers and spinach with no inventory remaining", () => {
  const result = calculateRescueOutcome("use-it-up");
  assert.deepEqual(result.used.map(({ id, portions }) => [id, portions]), [["peppers", 2], ["spinach", 1], ["rice", 1]]);
  assert.deepEqual(result.remaining, []);
  assert.equal(result.score, 90);
});

test("mission progression requires opening the fridge and replay resets the scenario", () => {
  let state = initialRescueState(true);
  state = rescueGameReducer(state, { type: "start" });
  assert.equal(state.phase, "fridge");
  state = rescueGameReducer(state, { type: "continue-to-decision" });
  assert.equal(state.phase, "fridge");
  state = rescueGameReducer(state, { type: "toggle-fridge" });
  state = rescueGameReducer(state, { type: "select-ingredient", ingredient: "peppers" });
  state = rescueGameReducer(state, { type: "continue-to-decision" });
  assert.equal(state.phase, "decision");
  state = rescueGameReducer(state, { type: "choose", choiceId: "use-it-up" });
  state = rescueGameReducer(state, { type: "finish-preparation" });
  assert.equal(state.phase, "results");
  state = rescueGameReducer(state, { type: "replay" });
  assert.deepEqual(state, initialRescueState(true));
});

test("score breakdown is derived from the completed scenario action", () => {
  const result = calculateRescueOutcome("move-bowl");
  assert.deepEqual(result.scoreReasons.map(({ label, points }) => [label, points]), [
    ["Fictional dinner prepared", 50],
    ["Adjusted after plans changed", 20],
    ["Scenario portions included (3 × 5)", 15],
  ]);
  assert.equal(result.scoreReasons.reduce((sum, item) => sum + item.points, 0), result.score);
});
