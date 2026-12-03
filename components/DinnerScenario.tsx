"use client";

import { useState } from "react";
import { calculateDinner, dinnerChoices, DinnerChoiceId } from "@/lib/scenario";

export function DinnerScenario() {
  const [selectedId, setSelectedId] = useState<DinnerChoiceId | null>(null);
  const selected = dinnerChoices.find((choice) => choice.id === selectedId) || null;
  const result = calculateDinner(selected?.used);
  return <div className="scenario-shell">
    <div className="scenario-context">
      <span className="eyebrow"><span className="eyebrow-mark" /> FICTIONAL EXAMPLE</span>
      <h3 id="scenario-heading">Dinner moved.<br /><em>Now what?</em></h3>
      <p>Two portions of peppers and one portion of spinach were planned for Tuesday’s tacos. Dinner was canceled. Thursday’s plain rice bowl is still on.</p>
      <div className="scenario-pantry" aria-label="Three portions planned">
        <span><i className="pepper-dot" aria-hidden="true" /> Peppers <b>× 2</b></span>
        <span><i className="spinach-dot" aria-hidden="true" /> Spinach <b>× 1</b></span>
      </div>
      <p className="scenario-fine">What could change for Thursday?</p>
    </div>
    <div className="scenario-options">
      <div className="scenario-choice-list" role="group" aria-label="Choose a dinner plan">
        {dinnerChoices.map((choice) => <button className={`scenario-choice${selected?.id === choice.id ? " is-selected" : ""}`} type="button" key={choice.id} onClick={() => setSelectedId(choice.id)} aria-pressed={selected?.id === choice.id}>
          <span className="choice-mark">{choice.mark}</span><span className="choice-text"><b>{choice.title}</b><small>{choice.detail}</small></span><span className="choice-arrow" aria-hidden="true">↗</span>
        </button>)}
      </div>
      <div className="scenario-result" aria-live="polite" aria-atomic="true">
        <div className="result-topline"><span>{selected ? "YOUR SCENARIO" : "THE PANTRY AFTER"}</span><span>{result.usedCount} of {result.total} portions used</span></div>
        <div className="result-items">
          <span><i className="pepper-dot" aria-hidden="true"/><b>{result.peppersLeft}</b> pepper portions unused in this scenario</span>
          <span><i className="spinach-dot" aria-hidden="true"/><b>{result.spinachLeft}</b> spinach portion{result.spinachLeft === 1 ? "" : "s"} unused in this scenario</span>
        </div>
        {selected && <p className="scenario-selected-label">Selected: {selected.title}</p>}
        <p className="scenario-caveat">Unused here does not mean future waste or unsafe food.</p>
      </div>
      <button className="reset-link" type="button" disabled={!selected} onClick={() => setSelectedId(null)}><span aria-hidden="true">↺</span> Reset example</button>
    </div>
  </div>;
}
