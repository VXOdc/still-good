"use client";

import Link from "next/link";
import { PointerEvent as ReactPointerEvent, useRef, useState } from "react";
import { actions } from "@/lib/actions";
import { ActionCard, StorageNotice } from "@/components/ActionCard";
import { DinnerScenario } from "@/components/DinnerScenario";
import { FoodScale } from "@/components/FoodScale";
import { ChapterArt, PearArt, Sunburst } from "@/components/Illustrations";
import { ProduceModel } from "@/components/ProduceModel";

export function HomePage() {
  const [reveal, setReveal] = useState(38);
  const drag = useRef<{ pointerId: number; startX: number; startValue: number; width: number } | null>(null);
  const featured = [actions[0], actions[2], actions[4]];
  const beginPearDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || event.target !== event.currentTarget && (event.target as HTMLElement).closest("button, input, a")) return;
    drag.current = { pointerId: event.pointerId, startX: event.clientX, startValue: reveal, width: event.currentTarget.getBoundingClientRect().width };
    event.currentTarget.dataset.dragging = "true";
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const movePearDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const delta = ((event.clientX - current.startX) / current.width) * 100;
    setReveal(Math.max(0, Math.min(100, Math.round(current.startValue + delta))));
  };
  const endPearDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId === event.pointerId) { drag.current = null; event.currentTarget.dataset.dragging = "false"; }
  };
  return <>
    <section className="hero-section page-wrap" aria-labelledby="hero-title">
      <div className="hero-panel">
        <div className="hero-topline"><span>THE FOOD STORY, IN A DIFFERENT LIGHT</span><span className="hero-issue">FIELD NOTES · 01</span></div>
        <div className="hero-body">
          <div className="hero-copy">
            <span className="hero-kicker"><span className="kicker-dot" /> Small changes start close to home</span>
            <h1 id="hero-title">Good food.<br /><em>Gone too soon.</em></h1>
            <p>See where food gets lost and wasted. Try a fictional week, then choose one useful next step.</p>
            <div className="hero-actions"><Link className="button button-pear" href="/explore">Explore food waste <span aria-hidden="true">↗</span></Link><Link className="button button-light-outline" href="/lab">Try Plan Lab <span aria-hidden="true">↗</span></Link></div>
            <div className="hero-footnote"><span className="crosshair">✳</span><span>ONE GOOD NEXT STEP<br /><b>IS A GOOD PLACE TO START.</b></span></div>
          </div>
          <div className="hero-art-column">
            <div className="hero-art-stage" data-cursor-zone="DRAG" role="group" aria-label="Drag horizontally to reveal the pear cutaway. The range slider below also controls the reveal." onPointerDown={beginPearDrag} onPointerMove={movePearDrag} onPointerUp={endPearDrag} onPointerCancel={endPearDrag}>
              <div className="art-grid" aria-hidden="true" />
              <span className="art-index">STUDY NO. 01 <i>↗</i></span>
              <ProduceModel kind="pear" reveal={reveal} fallback={<PearArt value={reveal} />} />
              <div className="pear-caption"><span>THE WHOLE THING<br /><b>MATTERS.</b></span><span>PLATE 01<br />STILL GOOD</span></div>
              <div className="stage-stamp">GOOD<br />FOOD<br /><span>↘</span></div>
            </div>
            <div className="pear-controls" data-no-cursor>
              <div className="pear-control-label"><span>Explore the inside</span><span>{reveal > 50 ? "CUTAWAY" : "WHOLE"}</span></div>
              <label className="visually-hidden" htmlFor="pear-reveal">Reveal the pear cutaway</label>
              <input id="pear-reveal" type="range" min="0" max="100" value={reveal} onChange={(event) => setReveal(Number(event.target.value))} aria-valuetext={`${reveal}% cutaway revealed`} />
              <div className="range-labels"><button type="button" aria-pressed={reveal === 0} onClick={() => setReveal(0)}>Show whole</button><button type="button" aria-pressed={reveal === 100} onClick={() => setReveal(100)}>Show cutaway</button></div>
            </div>
          </div>
        </div>
        <div className="hero-bottomline"><span>SEE WHAT GETS WASTED.</span><span>USE WHAT YOU HAVE.</span><span>MAKE ROOM FOR THE NEXT GOOD THING. <b>↘</b></span></div>
      </div>
      <div className="hero-note-row"><span>SCROLL TO FOLLOW THE STORY <b>↓</b></span><span>01 / A SMALL STEP, A WIDER VIEW</span></div>
    </section>

    <section className="scale-section section-padding" id="scale" aria-labelledby="scale-title">
      <div className="section-label-row"><span className="eyebrow"><span className="eyebrow-mark" /> THE BIG PICTURE</span><span className="section-index">01 — 04</span></div>
      <FoodScale />
      <div className="scale-separation"><div className="separation-symbol"><span /><span /><span /></div><p><b>Two different views.</b> This global estimate counts food discarded by whole sectors. Your private kitchen log only reflects what you choose to record. One cannot be scaled up from the other.</p><Link href="/sources#measuring-two-different-things" className="text-link">How to read these numbers <span aria-hidden="true">↗</span></Link></div>
    </section>

    <section className="journey-tease section-padding" aria-labelledby="journey-heading">
      <div className="journey-tease-copy">
        <span className="eyebrow"><span className="eyebrow-mark" /> FROM FIELD TO FRIDGE</span>
        <h2 id="journey-heading">The story doesn’t<br />start in <em>the kitchen.</em></h2>
        <p>Food travels through many hands before it reaches a plate. Different moments call for different kinds of care.</p>
        <Link className="button button-dark" href="/explore">Explore the journey <span aria-hidden="true">↗</span></Link>
        <nav className="journey-stage-list" aria-label="Explore the six stages">
          <Link href="/explore#harvest"><span>01</span> Harvest</Link>
          <Link href="/explore#storage-transport"><span>02</span> Storage &amp; transport</Link>
          <Link href="/explore#processing"><span>03</span> Processing</Link>
          <Link href="/explore#retail"><span>04</span> Retail</Link>
          <Link href="/explore#food-service"><span>05</span> Food service</Link>
          <Link href="/explore#home"><span>06</span> Home</Link>
        </nav>
        <span className="journey-aside">Six stops · one connected story</span>
      </div>
      <div className="journey-tease-art"><div className="produce-stage produce-stage-light" data-cursor-zone="SLICE"><ProduceModel kind="carrot" reveal={0} clickToSlice deferDesktopOnly fallback={<ChapterArt chapter="storage" />} /></div><div className="journey-art-caption"><span>THE PATH IS NOT A STRAIGHT LINE.</span><span>02 — 06</span></div><span className="journey-vertical-note">FIELD NOTES / EVERY STEP COUNTS</span></div>
      <div className="journey-stamp" aria-hidden="true"><Sunburst /><span>FOLLOW<br />THE FOOD</span></div>
    </section>

    <section className="scenario-section section-padding" aria-labelledby="scenario-heading">
      <div className="section-label-row"><span className="eyebrow"><span className="eyebrow-mark" /> A PLAN CHANGES</span><span className="section-index">02 — 04</span></div>
      <p className="section-intro">A small dinner scenario can make a big idea easier to see.</p>
      <DinnerScenario />
      <div className="section-tail"><span>IMAGINE A DIFFERENT THURSDAY.</span><Link className="text-link" href="/lab">Compare a whole week in Plan Lab <span aria-hidden="true">↗</span></Link></div>
    </section>

    <section className="home-lab-tease section-padding" aria-labelledby="home-lab-title">
      <div className="home-lab-art" aria-hidden="true"><div className="lab-week-mark"><span>MON</span><i /><span>TUE</span><i /><span>WED</span><i /><span>THU</span></div><b>A / B</b></div>
      <div className="home-lab-copy"><span className="eyebrow"><span className="eyebrow-mark" /> A TRANSPARENT PLAN LAB</span><h2 id="home-lab-title">Change one thing.<br /><em>Compare the week.</em></h2><p>Try a steady week, a canceled dinner, or a deliberately difficult trade-off. The pantry and rules stay visible.</p><div className="home-lab-steps"><span>Same groceries</span><span>One change</span><span>Two plans</span></div><Link className="button button-dark" href="/lab">Try Plan Lab <span aria-hidden="true">↗</span></Link></div>
    </section>

    <section className="home-actions-section section-padding" aria-labelledby="actions-heading">
      <div className="section-label-row"><span className="eyebrow"><span className="eyebrow-mark" /> SMALL, PRACTICAL MOVES</span><span className="section-index">04 — 05</span></div>
      <div className="actions-heading-row"><div><h2 id="actions-heading">Start with what<br /><em>you already have.</em></h2><p>Pick one step that fits your day. Save it to your kitchen if you want to find it again.</p></div><Link className="text-link" href="/act">All six actions <span aria-hidden="true">↗</span></Link></div>
      <StorageNotice />
      <div className="action-grid action-grid-home">{featured.map((action) => <ActionCard key={action.id} action={action} compact />)}</div>
      <div className="action-bottom-note"><span className="note-mark">↳</span><p>No perfect plan needed. Try one small thing, then make it your own.</p><Link href="/kitchen" className="button button-outline">Open My Kitchen <span aria-hidden="true">↗</span></Link></div>
    </section>

    <section className="home-close" aria-labelledby="home-close-title">
      <div className="close-art"><div className="produce-stage produce-stage-dark" data-cursor-zone="SLICE"><ProduceModel kind="apple" reveal={0} clickToSlice deferDesktopOnly fallback={<ChapterArt chapter="home" />} /></div><span className="close-art-label">PLATE 06 · A PLACE TO BEGIN</span></div>
      <div className="close-copy"><span className="eyebrow"><span className="eyebrow-mark" /> YOUR SPACE, YOUR NOTES</span><h2 id="home-close-title">Make a little<br />room for <em>good.</em></h2><p>Keep a simple list, note what was used or discarded, and learn from your own week. Your data stays in this browser.</p><Link className="button button-pear" href="/kitchen">Open My Kitchen <span aria-hidden="true">↗</span></Link><span className="close-private">NO ACCOUNT · NO UPLOAD · JUST YOUR BROWSER</span></div>
    </section>
  </>;
}
