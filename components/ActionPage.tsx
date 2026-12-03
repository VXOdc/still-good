"use client";

import { useState } from "react";
import Link from "next/link";
import { actions, ActionCategory } from "@/lib/actions";
import { ActionCard, StorageNotice } from "@/components/ActionCard";
import { Sunburst } from "@/components/Illustrations";

const filters: Array<"All" | ActionCategory> = ["All", "Shopping", "At home", "Eating out", "Community"];

export function ActionPage() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const shown = filter === "All" ? actions : actions.filter((action) => action.category === filter);
  return <>
    <section className="action-intro page-wrap">
      <div className="action-intro-top"><span className="eyebrow"><span className="eyebrow-mark" /> SMALL IS STILL A START</span><span className="section-index">STILL GOOD / 03</span></div>
      <div className="action-intro-grid"><div><h1>One useful<br /><em>thing at a time.</em></h1><p>Choose a step that fits the moment. There is no score, streak or perfect way to do it.</p><div className="button-row"><a className="button button-dark" href="#action-list">See the ideas <span aria-hidden="true">↓</span></a><Link className="button button-outline" href="/kitchen">Open My Kitchen <span aria-hidden="true">↗</span></Link></div></div><div className="action-intro-aside"><Sunburst /><span>TRY ONE.<br />ADAPT IT.<br /><b>MAKE IT YOURS.</b></span></div></div>
      <div className="action-intro-bottom"><span>06 SMALL ACTIONS</span><span>01 / SHOPPING · 02 / HOME · 03 / OUT · 04 / COMMUNITY</span></div>
    </section>
    <section className="action-list-section section-padding" id="action-list">
      <StorageNotice />
      <p className="action-purpose-note"><b>Two different moments:</b> the first five ideas focus on planning or prevention. <a href="#check-local-scraps">Local scraps guidance is for handling leftovers after the fact.</a> Choose the part that fits your situation.</p>
      <div className="action-list-heading"><div><span className="eyebrow"><span className="eyebrow-mark" /> PICK A STARTING POINT</span><h2>Useful ideas for<br /><em>real-life days.</em></h2></div><p>Each card has a few steps and one reason to save it. Find a moment that feels doable.</p></div>
      <div className="filter-tabs" role="group" aria-label="Filter actions by place">
        {filters.map((item) => <button type="button" key={item} onClick={() => setFilter(item)} aria-pressed={filter === item}>{item}<span>{item === "All" ? String(actions.length).padStart(2, "0") : String(actions.filter((action) => action.category === item).length).padStart(2, "0")}</span></button>)}
      </div>
      <div className="action-grid action-grid-full" aria-live="polite">{shown.map((action) => <ActionCard key={action.id} action={action} />)}</div>
      <div className="action-footer-callout"><div className="callout-line"><span>GOOD FOOD, GOOD NOTES, NO GUILT.</span><span aria-hidden="true">↘</span></div><div className="action-footer-body"><div><h3>Start with what you<br /><em>already have.</em></h3><p>Save an idea, then keep a private note in My Kitchen if that helps.</p></div><Link className="button button-pear" href="/kitchen">Go to My Kitchen <span aria-hidden="true">↗</span></Link></div></div>
    </section>
  </>;
}
