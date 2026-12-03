"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useReducer, useState, type CSSProperties } from "react";
import {
  calculateRescueOutcome,
  initialRescueState,
  rescueChoices,
  rescueGameReducer,
  rescueInventory,
  startingInventoryCounts,
  type IngredientId,
} from "@/lib/fridgeRescue";
import styles from "@/components/fridge-rescue/FridgeRescue.module.css";
import { KitchenIllustration } from "@/components/fridge-rescue/KitchenIllustration";

const RescueRoom = dynamic(() => import("@/components/fridge-rescue/RescueRoom"), {
  ssr: false,
  loading: () => null,
});

const ingredientGlyph: Record<IngredientId, string> = {
  peppers: "◉",
  spinach: "✿",
  rice: "◌",
};

const stageProgress = {
  intro: 0,
  fridge: 25,
  decision: 50,
  preparation: 75,
  results: 100,
} as const;

function ingredientWord(portions: number, ingredient: string) {
  return `${portions} ${ingredient}${portions === 1 ? "" : "s"}`;
}

export function FridgeRescuePage() {
  const [game, dispatch] = useReducer(rescueGameReducer, initialRescueState());
  const [webglReady, setWebglReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const outcome = useMemo(
    () => game.choiceId ? calculateRescueOutcome(game.choiceId) : null,
    [game.choiceId],
  );
  const visibleCounts = useMemo(() => {
    const counts = startingInventoryCounts();
    if (outcome) {
      for (const ingredient of rescueInventory) {
        counts[ingredient.id] = outcome.remaining.find((item) => item.id === ingredient.id)?.portions ?? 0;
      }
    }
    return counts;
  }, [outcome]);
  const mealIngredients = useMemo<IngredientId[]>(
    () => outcome?.used.map((item) => item.id) ?? [],
    [outcome],
  );

  const markReady = useCallback(() => setWebglReady(true), []);
  const markFailed = useCallback(() => {
    setWebglReady(false);
    setWebglFailed(true);
  }, []);
  const selectIngredient = useCallback((ingredient: IngredientId) => {
    dispatch({ type: "select-ingredient", ingredient });
  }, []);
  const choose = useCallback((choiceId: (typeof rescueChoices)[number]["id"]) => {
    dispatch({ type: "choose", choiceId });
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dispatch({ type: "set-reduced-motion", value: reduced });
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (game.settingsOpen) dispatch({ type: "toggle-settings" });
        else if (game.paused) dispatch({ type: "resume" });
        else dispatch({ type: "pause" });
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target?.closest("button, input, textarea, select, [contenteditable='true']")) return;
      if ((event.key === "e" || event.key === "E") && game.phase === "fridge" && !game.paused) {
        dispatch({ type: "toggle-fridge" });
        return;
      }
      if (game.phase === "decision" && !game.paused) {
        const index = Number(event.key) - 1;
        if (index >= 0 && index < rescueChoices.length) {
          event.preventDefault();
          choose(rescueChoices[index].id);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [choose, game.paused, game.phase, game.settingsOpen]);

  const selectedIngredient = rescueInventory.find((item) => item.id === game.selectedIngredient);
  const title = game.phase === "fridge"
    ? "Take a look inside."
    : game.phase === "decision"
      ? "Plans changed. What now?"
      : game.phase === "preparation"
        ? "Dinner takes shape."
        : "Mission debrief.";

  return (
    <div className={styles.page} data-reduced-motion={game.reducedMotion}>
      <div className={styles.frame}>
        <div className={styles.topbar}>
          <div className={styles.missionMark}>
            <span className={styles.missionMarkIcon} aria-hidden="true">✳</span>
            <span className={styles.missionMarkCopy}>
              <strong>STILL GOOD / FIELD NOTES</strong>
              <span>Fridge Rescue · Mission 01</span>
            </span>
          </div>
          {game.phase !== "intro" && (
            <div className={styles.missionState} aria-label={`Mission progress ${stageProgress[game.phase]} percent`}>
              <span>Progress</span>
              <span className={styles.progressTrack} aria-hidden="true">
                <span className={styles.progressFill} style={{ width: `${stageProgress[game.phase]}%` }} />
              </span>
              <span>{stageProgress[game.phase]}%</span>
            </div>
          )}
          <div className={styles.topActions}>
            {game.phase !== "intro" && game.phase !== "results" && (
              <button
                type="button"
                className={styles.topAction}
                aria-label={game.paused ? "Resume mission" : "Pause mission"}
                onClick={() => dispatch({ type: game.paused ? "resume" : "pause" })}
              >
                <span aria-hidden="true">{game.paused ? "▶" : "Ⅱ"}</span>
                {game.paused ? "Resume" : "Pause"}
              </button>
            )}
          </div>
        </div>

        {game.phase === "intro" ? (
          <section className={styles.intro} aria-labelledby="mission-title">
            <div className={styles.introCopy}>
              <span className={styles.eyebrow}>MISSION 01 · A FICTIONAL KITCHEN</span>
              <h1 id="mission-title">Dinner plans <em>changed.</em></h1>
              <p>Tuesday’s taco dinner was canceled. Thursday’s plain rice bowl is still on the calendar. Take a look in the fridge and decide what happens next.</p>
              <div className={styles.objective}>
                <span>OBJECTIVE</span>
                <p><strong>Choose a dinner plan</strong> for this made-up week. Your choice changes the meal and what remains in the scenario.</p>
              </div>
              <div className={styles.controlHint} aria-label="Game controls">
                <span><b className={styles.key}>E</b> open / close fridge</span>
                <span><b className={styles.key}>1–3</b> choose a plan</span>
                <span><b className={styles.key}>Esc</b> pause</span>
                <span>Touch and keyboard supported</span>
              </div>
              <button type="button" className={styles.primaryButton} onClick={() => dispatch({ type: "start" })}>
                Start mission <span aria-hidden="true">↗</span>
              </button>
            </div>
            <div className={styles.introAside}>
              <p className={styles.introAsideTitle}>THE SETUP · ONE SMALL CHANGE</p>
              <div className={styles.timeline}>
                <div className={styles.timelineItem}><span>TUE</span><div><b>Taco night is canceled</b><small>Plans change. No dinner is cooked.</small></div></div>
                <div className={styles.timelineItem}><span>FRI</span><div><b>Two peppers in the fridge</b><small>Still here in this fictional scenario.</small></div></div>
                <div className={styles.timelineItem}><span>FRI</span><div><b>One bunch of spinach</b><small>Also part of the starting inventory.</small></div></div>
                <div className={styles.timelineItem}><span>THU</span><div><b>Plain rice bowl is planned</b><small>Keep it, move it, or build on it.</small></div></div>
              </div>
            </div>
          </section>
        ) : (
          <section className={styles.mission} aria-label="Fridge Rescue mission">
            <div className={styles.missionHeader}>
              <div className={styles.missionHeading}>
                <span>MISSION 01 / {String(Math.ceil(stageProgress[game.phase] / 25)).padStart(2, "0")}</span>
                <h2>{title}</h2>
              </div>
              <button
                type="button"
                className={styles.settingsButton}
                aria-expanded={game.settingsOpen}
                onClick={() => dispatch({ type: "toggle-settings" })}
              >
                <span aria-hidden="true">⚙</span> Settings
              </button>
            </div>

            <div className={styles.playGrid}>
              <div className={styles.stage} aria-label="Illustrated kitchen scene">
                <div className={`${styles.stageFallback}${webglReady && !webglFailed ? ` ${styles.ready}` : ""}`} aria-hidden="true">
                  <KitchenIllustration
                    fridgeOpen={game.fridgeOpen}
                    visibleCounts={visibleCounts}
                    mealIngredients={mealIngredients}
                  />
                </div>
                {!webglFailed && (
                  <RescueRoom
                    fridgeOpen={game.fridgeOpen}
                    selectedIngredient={game.selectedIngredient}
                    visibleCounts={visibleCounts}
                    mealIngredients={mealIngredients}
                    paused={game.paused}
                    reducedMotion={game.reducedMotion}
                    onSelectIngredient={selectIngredient}
                    onReady={markReady}
                    onFailure={markFailed}
                  />
                )}
                  <span className={styles.sceneHint} aria-hidden="true">
                    {webglFailed
                      ? "WebGL unavailable · illustrated kitchen active"
                      : game.phase === "fridge"
                        ? game.fridgeOpen ? "Fridge open · select an ingredient" : "The refrigerator is closed"
                        : "The kitchen, as the scenario changes"}
                </span>
              </div>

              <div className={styles.panel} aria-live="polite">
                {game.phase === "fridge" && (
                  <>
                    <span className={styles.panelEyebrow}>01 / Inspect the starting ingredients</span>
                    <h3>{game.fridgeOpen ? "A quick fridge check." : "Open the refrigerator."}</h3>
                    <p className={styles.panelLead}>
                      {game.fridgeOpen
                        ? "These are the fictional portions available before dinner. Select an item to inspect it in the scene."
                        : "The cancellation didn't change what was bought. Open the door to see the scenario’s starting inventory."}
                    </p>
                    <ul className={styles.inventoryList} aria-label="Fictional starting inventory">
                      {rescueInventory.map((ingredient) => (
                        <li key={ingredient.id}>
                          <button
                            type="button"
                            className={`${styles.ingredientButton}${game.selectedIngredient === ingredient.id ? ` ${styles.selected}` : ""}`}
                            style={{ "--ingredient-color": ingredient.tint } as CSSProperties}
                            aria-pressed={game.selectedIngredient === ingredient.id}
                            aria-label={`Select ${ingredient.portions} ${ingredient.name}, ${ingredient.unit}${game.selectedIngredient === ingredient.id ? ", selected" : ""}`}
                            disabled={!game.fridgeOpen}
                            onClick={() => selectIngredient(ingredient.id)}
                          >
                            <span className={styles.ingredientGlyph} aria-hidden="true">{ingredientGlyph[ingredient.id]}</span>
                            <span className={styles.ingredientName}>
                              <b>{ingredient.name}</b>
                              <small>{ingredient.unit === "planned meal" ? "Planned for Thursday" : `${ingredient.unit} · scenario inventory`}</small>
                            </span>
                            <span className={styles.quantity}>×{ingredient.portions}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <p className={styles.plannedNote}><strong>Calendar note.</strong> Tuesday tacos were canceled; Thursday’s plain rice bowl remains planned.</p>
                    <div className={styles.panelActions}>
                      <button
                        type="button"
                        className={styles.primaryButton}
                        onClick={() => dispatch({ type: "toggle-fridge" })}
                        aria-expanded={game.fridgeOpen}
                      >
                        {game.fridgeOpen ? "Close fridge" : "Open fridge"} <span aria-hidden="true">{game.fridgeOpen ? "↻" : "↗"}</span>
                      </button>
                      <button
                        type="button"
                        className={styles.secondaryButton}
                        disabled={!game.fridgeOpen}
                        onClick={() => dispatch({ type: "continue-to-decision" })}
                      >
                        Choose a plan <span aria-hidden="true">→</span>
                      </button>
                    </div>
                    <p className={styles.selectionNote}>
                      {selectedIngredient ? `${selectedIngredient.name} selected. Its quantity stays fictional and unchanged until a plan is chosen.` : "Select with a tap, click, or keyboard focus; choosing an ingredient never changes inventory."}
                    </p>
                  </>
                )}

                {game.phase === "decision" && (
                  <>
                    <span className={styles.panelEyebrow}>02 / Make the dinner call</span>
                    <h3>Plans changed.</h3>
                    <div className={styles.storyBanner}>
                      <span aria-hidden="true">↺</span>
                      <div><b>Tuesday tacos were canceled.</b> Thursday’s plain rice bowl is still planned. Choose what to do with this scenario’s ingredients.</div>
                    </div>
                    <div className={styles.choiceList} role="group" aria-label="Choose one of three dinner plans">
                      {rescueChoices.map((choice, index) => (
                        <button key={choice.id} type="button" className={styles.choiceCard} onClick={() => choose(choice.id)}>
                          <span className={styles.choiceLetter}>{choice.letter}</span>
                          <span className={styles.choiceBody}>
                            <b><span className="visually-hidden">Choice {index + 1}: </span>{choice.title}</b>
                            <span>{choice.action}</span>
                            <small>{choice.description}</small>
                          </span>
                        </button>
                      ))}
                    </div>
                    <p className={styles.scenarioCaveat}>All three choices are outcomes in a fictional example, not instructions about real food or a prediction of what a household should do.</p>
                  </>
                )}

                {game.phase === "preparation" && outcome && (
                  <div className={styles.preparationPanel}>
                    <span className={styles.panelEyebrow}>03 / A fictional meal, plated</span>
                    <h3>{outcome.choice.meal}</h3>
                    <p className={styles.panelLead}>{outcome.choice.description}</p>
                    <div className={styles.plateStage} aria-label={`Illustration of ${outcome.choice.meal}`}>
                      <span className={styles.steam} aria-hidden="true" />
                      <span className={styles.steam} aria-hidden="true" />
                      <div className={`${styles.plate}${mealIngredients.includes("peppers") ? ` ${styles.peppers}` : ""}${mealIngredients.includes("spinach") ? ` ${styles.spinach}` : ""}`} />
                    </div>
                    <div className={styles.prepIngredientList} aria-label="Ingredients included in this meal">
                      {outcome.used.map((ingredient) => (
                        <span className={styles.prepIngredient} key={ingredient.id}>
                          <b>×{ingredient.portions}</b> {ingredient.name}
                        </span>
                      ))}
                    </div>
                    <div className={styles.prepSteps} aria-label="Fictional meal presentation">
                      <span><b>01</b>RICE BOWL</span>
                      <span><b>02</b>ADD CHOSEN INGREDIENTS</span>
                      <span><b>03</b>SERVE IN SCENARIO</span>
                    </div>
                    <button type="button" className={styles.primaryButton} onClick={() => dispatch({ type: "finish-preparation" })}>
                      See mission results <span aria-hidden="true">→</span>
                    </button>
                  </div>
                )}

                {game.phase === "results" && outcome && (
                  <>
                    <div className={styles.resultHeader}>
                      <div>
                        <span className={styles.panelEyebrow}>04 / Mission complete</span>
                        <h3>{outcome.choice.title}</h3>
                      </div>
                      <span className={styles.scoreBadge}><strong>{outcome.score}</strong><small>POINTS</small></span>
                    </div>
                    <p className={styles.panelLead}>{outcome.choice.meal} · {outcome.completedMeals} fictional dinner prepared.</p>
                    <div className={styles.resultGrid}>
                      <div className={styles.resultMetric}><strong>{outcome.usedPortions}</strong><span>scenario portions used</span></div>
                      <div className={styles.resultMetric}><strong>{outcome.remaining.reduce((sum, item) => sum + item.portions, 0)}</strong><span>scenario portions left</span></div>
                    </div>
                    <div className={styles.resultList}>
                      <span className={styles.resultListTitle}>Included in the meal</span>
                      {outcome.used.length
                        ? outcome.used.map((item) => <div className={styles.resultLine} key={item.id}><span>{item.name}</span><b>×{item.portions}</b></div>)
                        : <p className={styles.resultEmpty}>No scenario ingredients used.</p>}
                    </div>
                    <div className={styles.resultList}>
                      <span className={styles.resultListTitle}>Remaining in the fictional inventory</span>
                      {outcome.remaining.length
                        ? outcome.remaining.map((item) => <div className={styles.resultLine} key={item.id}><span>{item.name}</span><b>{ingredientWord(item.portions, item.unit)}</b></div>)
                        : <p className={styles.resultEmpty}>Nothing remaining from the starting inventory.</p>}
                    </div>
                    <div className={styles.scoreReasons} aria-label="Score breakdown">
                      {outcome.scoreReasons.map((reason) => <div className={styles.scoreReason} key={reason.label}><span>{reason.label}</span><b>+{reason.points}</b></div>)}
                    </div>
                    <p className={styles.education}><strong>Why it matters:</strong> when a plan changes, an intentional adjustment can create another use for ingredients already in the scenario. Here, that’s only a way to explore choices—not a measured real-world result.</p>
                    <p className={styles.fictionalDisclaimer}>Fictional scenario only. This score rewards game actions, not food safety, real food saved, or the “right” household choice. The game never reads or changes My Kitchen.</p>
                    <div className={styles.panelActions}>
                      <button type="button" className={styles.primaryButton} onClick={() => dispatch({ type: "replay" })}>
                        Replay mission <span aria-hidden="true">↺</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
            <div className={styles.belowNote}>
              <p><strong>Controls:</strong> E opens the fridge · 1–3 selects a plan · Esc pauses. Buttons work with keyboard, touch, or pointer.</p>
              <p>Scenario inventory stays separate from your private kitchen log.</p>
            </div>

            {game.paused && (
              <div className={styles.pauseOverlay} role="dialog" aria-modal="true" aria-labelledby="pause-title">
                <div className={styles.pauseCard}>
                  <span className={styles.panelEyebrow}>MISSION PAUSED</span>
                  <h3 id="pause-title">Take a breather.</h3>
                  <p>Your current choice is held here. Resume when you’re ready, or adjust motion in settings.</p>
                  <div className={styles.settingsFooter}>
                    <button type="button" className={styles.secondaryButton} onClick={() => dispatch({ type: "toggle-settings" })}>Settings</button>
                    <button type="button" className={styles.primaryButton} onClick={() => dispatch({ type: "resume" })}>Resume mission</button>
                  </div>
                </div>
              </div>
            )}

            {game.settingsOpen && (
              <div className={styles.settingsOverlay} role="dialog" aria-modal="true" aria-labelledby="settings-title">
                <div className={styles.settingsCard}>
                  <span className={styles.panelEyebrow}>PERSONALIZE THIS VISIT</span>
                  <h3 id="settings-title">Settings</h3>
                  <p>These controls affect presentation only. The room uses the browser’s available graphics capability.</p>
                  <label className={styles.settingsOption}>
                    <input
                      type="checkbox"
                      checked={game.reducedMotion}
                      onChange={(event) => dispatch({ type: "set-reduced-motion", value: event.currentTarget.checked })}
                    />
                    <span><b>Reduce motion</b><small>Reduce scene movement and stop the meal steam animation.</small></span>
                  </label>
                  <p className={styles.motionNote}>Graphics quality is selected by the browser and device; there is no unsupported quality toggle. No audio plays in this mission.</p>
                  <div className={styles.settingsFooter}>
                    <button type="button" className={styles.primaryButton} onClick={() => dispatch({ type: "toggle-settings" })}>Done</button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
