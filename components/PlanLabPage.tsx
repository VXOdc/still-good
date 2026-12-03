"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { comparePlans, LabDayResult, LabScenario, PlanResult, planLabScenarios } from "@/lib/planLab";

function subscribeToLocation(listener: () => void) {
  window.addEventListener("popstate", listener);
  window.addEventListener("still-good:locationchange", listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener("still-good:locationchange", listener);
  };
}

function getLocationSearch() {
  return window.location.search;
}

function portions(items: LabDayResult["used"]) {
  return items.length ? items.map((item) => `${item.portions} ${item.name}`).join(" · ") : "No portions used";
}

function remaining(items: LabDayResult["remaining"]) {
  return items.length ? items.map((item) => `${item.portions} ${item.name}`).join(" · ") : "None remaining";
}

function removals(items: LabDayResult["deadlineRemovals"]) {
  return items.length ? items.map((item) => `${item.portions} ${item.name}`).join(" · ") : "None";
}

function statusLabel(day: LabDayResult) {
  if (day.status === "canceled") return "Dinner canceled";
  if (day.status === "not-a-dinner-slot") return "Not a dinner slot";
  if (day.status === "skipped") return "Skipped · no feasible recipe";
  return "Dinner completed";
}

function signed(value: number, singular: string, plural: string) {
  const amount = Math.abs(value);
  const unit = amount === 1 ? singular : plural;
  if (value === 0) return `0 ${plural}`;
  return `${value > 0 ? "+" : "−"}${amount} ${unit}`;
}

function summarizeDifference(scenario: LabScenario, fixed: PlanResult, flexible: PlanResult) {
  const delta = flexible.totals.completedDinners - fixed.totals.completedDinners;
  if (delta === 0 && flexible.totals.usedPortions === fixed.totals.usedPortions) {
    return `Both policies complete ${fixed.totals.completedDinners} dinners and use ${fixed.totals.usedPortions} portions in this fixture.`;
  }
  if (delta < 0) {
    return `Under these inputs, the flexible policy completes ${Math.abs(delta)} fewer dinner${Math.abs(delta) === 1 ? "" : "s"} than the fixed policy.`;
  }
  if (delta > 0) {
    return `Under these inputs, the flexible policy completes ${delta} more dinner${delta === 1 ? "" : "s"} than the fixed policy.`;
  }
  const extraPortions = flexible.totals.usedPortions - fixed.totals.usedPortions;
  return `Both policies complete ${fixed.totals.completedDinners} dinners; the flexible plan uses ${extraPortions} more portion${extraPortions === 1 ? "" : "s"}.`;
}

function PlanTotalsCard({ result, title }: { result: PlanResult; title: string }) {
  const { totals } = result;
  return <article className={`lab-total-card lab-total-${result.policy}`}>
    <div className="lab-total-heading"><span>{title}</span><b>{result.policy === "fixed" ? "A" : "B"}</b></div>
    <strong>{totals.completedDinners}<small> / {totals.eligibleDinnerSlots}</small></strong>
    <span className="lab-total-label">DINNERS COMPLETED</span>
    <dl>
      <div><dt>Portions used</dt><dd>{totals.usedPortions}</dd></div>
      <div><dt>Removed at model deadline</dt><dd>{totals.deadlineRemovals}</dd></div>
      <div><dt>Still available at end</dt><dd>{totals.remainingPortions}</dd></div>
    </dl>
    <p>Starting groceries: {totals.startingPortions} portions</p>
  </article>;
}

function DayPlan({ day, title, policy }: { day: LabDayResult; title: string; policy: PlanResult["policy"] }) {
  return <section className={`lab-day-plan lab-day-${policy}`} aria-label={`${title}: ${day.label}`}>
    <div className="lab-day-plan-heading"><span>{title}</span><b>{statusLabel(day)}</b></div>
    {day.disruption && <p className="lab-disruption">{day.disruption}</p>}
    <p className="lab-recipe-line"><strong>{day.selectedRecipe || (day.status === "skipped" ? "No dinner cooked" : "—")}</strong></p>
    {day.assignedRecipe && day.selectedRecipe !== day.assignedRecipe && <p className="lab-assigned">Originally planned: {day.assignedRecipe}</p>}
    <p className="lab-day-detail"><b>Used:</b> {portions(day.used)}</p>
    <p className="lab-day-detail"><b>Model deadline removals:</b> {removals(day.deadlineRemovals)}</p>
    <p className="lab-day-detail"><b>Available after this day:</b> {remaining(day.remaining)}</p>
    <p className="lab-decision-note">{day.reason}</p>
  </section>;
}

export function PlanLabPage() {
  const search = useSyncExternalStore(subscribeToLocation, getLocationSearch, () => "");
  const requestedScenarioId = new URLSearchParams(search).get("scenario");
  const requestedScenario = planLabScenarios.find((item) => item.id === requestedScenarioId);
  const scenario = requestedScenario || planLabScenarios[0];
  const [shareUrl, setShareUrl] = useState("");
  const [shareStatus, setShareStatus] = useState("");
  const comparison = useMemo(() => comparePlans(scenario), [scenario]);

  const selectScenario = (id: string) => {
    setShareUrl("");
    setShareStatus("");
    const url = new URL(window.location.href);
    if (id === planLabScenarios[0].id) url.searchParams.delete("scenario");
    else url.searchParams.set("scenario", id);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    window.dispatchEvent(new Event("still-good:locationchange"));
  };

  const unknownSharedScenario = !!requestedScenarioId && !requestedScenario;
  const shareScenario = async () => {
    const url = new URL("/lab", window.location.origin);
    url.searchParams.set("scenario", scenario.id);
    setShareUrl(url.toString());
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard access is unavailable.");
      await navigator.clipboard.writeText(url.toString());
      setShareStatus("Fictional scenario link copied. It contains no My Kitchen data.");
    } catch {
      setShareStatus("Couldn’t copy automatically. Select and copy the public scenario link below.");
    }
  };

  return <div className="plan-lab-page page-wrap">
    <header className="lab-intro">
      <div className="lab-topline"><span className="eyebrow"><span className="eyebrow-mark" /> A FICTIONAL WEEK · A TRANSPARENT MODEL</span><span className="section-index">STILL GOOD / 06</span></div>
      <h1>Plans change.<br /><em>What happens to dinner?</em></h1>
      <p>Start both plans with the same groceries, menu and calendar. Change one thing, then compare what each plan does—not what real households will do.</p>
      <div className="lab-steps" aria-label="Three steps in the Plan Lab">
        <div><span>01</span><b>See the same<br />starting groceries</b></div>
        <div><span>02</span><b>Change the<br />week</b></div>
        <div><span>03</span><b>Compare<br />the plans</b></div>
      </div>
    </header>

    <section className="lab-fixture-section" aria-labelledby="fixture-heading">
      <div className="lab-section-label"><span className="eyebrow"><span className="eyebrow-mark" /> CHOOSE A DATED EXAMPLE</span><span>{planLabScenarios.length} FIXED SCENARIOS</span></div>
      <h2 id="fixture-heading">A week to <em>think with.</em></h2>
      <div className="lab-scenario-tabs" role="group" aria-label="Plan Lab fictional weeks">
        {planLabScenarios.map((item, index) => <button key={item.id} type="button" aria-pressed={item.id === scenario.id} onClick={() => selectScenario(item.id)}>
          <span>WEEK {String(index + 1).padStart(2, "0")}</span><b>{item.title}</b><small>{item.days[0].label} – {item.days[item.days.length - 1].label}</small>
        </button>)}
      </div>
    </section>

    <section className="lab-results" id="lab-results" aria-labelledby="fixture-heading">
      <div className="lab-fixture-heading">
        <div><span className="eyebrow"><span className="eyebrow-mark" /> {scenario.days.length} DATED DAYS · SHARED RECIPE LIST</span><h2>{scenario.title}</h2><p>{scenario.description}</p></div>
        <div className="lab-fixture-actions">
          <button type="button" className="button button-outline" onClick={shareScenario}>Share this example <span aria-hidden="true">↗</span></button>
          <button type="button" className="button button-outline" onClick={() => selectScenario(planLabScenarios[0].id)} disabled={scenario.id === planLabScenarios[0].id}>Reset example <span aria-hidden="true">↺</span></button>
        </div>
      </div>
      {(shareStatus || shareUrl || unknownSharedScenario) && <div className="lab-share-fallback"><p role="status">{shareStatus || (unknownSharedScenario ? "This link does not match a published fictional scenario. The default example is shown." : "")}</p>{shareUrl && <><label htmlFor="lab-share-url">Shareable fictional scenario link</label><input id="lab-share-url" type="text" readOnly value={shareUrl} onFocus={(event) => event.currentTarget.select()} /></>}</div>}

      <div className="lab-pantry" aria-label="Shared starting groceries for both plans">
        <div className="lab-pantry-heading"><span>THE SAME STARTING PANTRY</span><span>WHOLE FICTIONAL PORTIONS</span></div>
        <ul>{scenario.pantry.map((item) => <li key={item.id}><b>{item.portions}</b><span>{item.name}</span>{item.planningDeadline && <small>Model deadline · {item.planningDeadline}</small>}</li>)}</ul>
      </div>

      <div className="lab-outcome-heading">
        <div><span className="eyebrow"><span className="eyebrow-mark" /> THE RESULT UNDER THESE INPUTS</span><h2>{summarizeDifference(scenario, comparison.fixed, comparison.flexible)}</h2><p>Positive or negative differences describe only these simulated portions and dinner slots.</p></div>
        {scenario.weaknessNote && <p className="lab-weakness-note"><b>DESIGNED LIMITATION</b>{scenario.weaknessNote}</p>}
      </div>

      <div className="lab-total-grid">
        <PlanTotalsCard result={comparison.fixed} title="Fixed plan" />
        <PlanTotalsCard result={comparison.flexible} title="Flexible plan" />
      </div>
      <p className="lab-signed-differences"><b>Flexible − Fixed:</b> {signed(comparison.difference.completedDinners, "dinner", "dinners")} · {signed(comparison.difference.usedPortions, "portion used", "portions used")} · {signed(comparison.difference.deadlineRemovals, "deadline removal", "deadline removals")} · {signed(comparison.difference.remainingPortions, "portion remaining", "portions remaining")}</p>

      <div className="lab-days-heading"><div><span className="eyebrow"><span className="eyebrow-mark" /> DAY-BY-DAY FIELD NOTES</span><h2>What happened <em>each day.</em></h2></div><span>USED · UNUSED · NOT A DINNER SLOT</span></div>
      <div className="lab-days-list">
        {comparison.fixed.days.map((fixedDay, index) => <article className="lab-day-card" key={fixedDay.date}>
          <header className="lab-day-date"><span>DAY {String(index + 1).padStart(2, "0")}</span><h3>{fixedDay.label}</h3></header>
          <div className="lab-day-pair"><DayPlan day={fixedDay} title="Fixed plan" policy="fixed" /><DayPlan day={comparison.flexible.days[index]} title="Flexible plan" policy="flexible" /></div>
        </article>)}
      </div>

      <div className="lab-method">
        <details>
          <summary>How the model works</summary>
          <div className="lab-method-content">
            <p><b>Fixed plan:</b> cooks the assigned recipe when it is feasible, and skips a non-canceled dinner when it is not. It does not substitute a recipe.</p>
            <p><b>Flexible plan:</b> follows the assigned menu until it sees a cancellation or an infeasible recipe. From then on, it considers feasible recipes from the same shared list on each remaining dinner day.</p>
            <p><b>Ranking:</b> first uses more portions with model deadlines today or tomorrow; then more total portions; then the original recipe preference; then the stable recipe ID. This is a simple heuristic, not an optimal plan.</p>
            <p>Both plans learn about a cancellation only on that date. Neither can shop, refill the pantry or see a future disruption. Canceled slots use nothing and require no dinner. An ingredient&apos;s model deadline is its last planned-use day; unused portions are removed after that day&apos;s decision. It is not a food date label or safety judgment.</p>
            <p>Starting portions = portions used + portions removed at model deadlines + portions still available at the end. Recipe requirements and scenario outcomes are fictional, deterministic inputs—not recipes, predictions or measured food waste.</p>
          </div>
        </details>
        <div className="lab-next-step"><div><span className="eyebrow"><span className="eyebrow-mark" /> ONE PRACTICAL NEXT MOVE</span><h3>Plans can change.<br /><em>Keep one backup.</em></h3><p>This action is a planning idea, not a result promised by the simulation.</p></div><Link className="button button-dark" href="/act#plan-a-backup-dinner">Plan a backup dinner <span aria-hidden="true">↗</span></Link></div>
      </div>
    </section>

    <section className="lab-model-card" aria-labelledby="lab-model-heading">
      <div className="lab-model-card-heading"><span className="eyebrow"><span className="eyebrow-mark" /> MODEL CARD</span><h2 id="lab-model-heading">A small model.<br /><em>Clear limits.</em></h2></div>
      <dl>
        <div><dt>Purpose</dt><dd>Compare two explicit meal-planning policies on the same fictional pantry, menu, calendar and disruptions.</dd></div>
        <div><dt>Assumptions</dt><dd>Integer portions; fixed recipe requirements; no shopping or refills; same eligible dinner slots; locally dated model deadlines.</dd></div>
        <div><dt>Unsupported uses</dt><dd>Real food-safety decisions, nutrition advice, real household predictions, waste measurement, emissions estimates or claims that a strategy is generally better.</dd></div>
        <div><dt>Failure cases</dt><dd>The ranking is greedy and can use ingredients early that make a later assigned meal infeasible. The “tight trade-off” fixture is intentionally designed to show this weakness.</dd></div>
        <div><dt>Comparison policies</dt><dd>Fixed follows feasible assigned meals. Flexible follows them until a disruption or infeasible meal, then replans from feasible shared recipes without future knowledge.</dd></div>
        <div><dt>Reproduce</dt><dd>Run <code>npm test</code> and <code>npm run benchmark</code>. The benchmark reports the committed fixtures only; it is not a representative sample.</dd></div>
      </dl>
      <div className="lab-model-links"><Link href="/sources#plan-lab-method">Methods and evidence limits <span aria-hidden="true">↗</span></Link><Link href="/explore">Explore the food story <span aria-hidden="true">↗</span></Link></div>
    </section>
  </div>;
}
