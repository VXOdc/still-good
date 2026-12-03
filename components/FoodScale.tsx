"use client";

import Link from "next/link";
import { KeyboardEvent, useRef, useState } from "react";

const sectors = [
  { id: "households", label: "Households", value: 60, description: "The food we bring home, store, cook and may not get to eat.", color: "var(--pear)" },
  { id: "food-service", label: "Food service", value: 28, description: "Food waste from restaurants, canteens and other places that serve meals.", color: "var(--persimmon)" },
  { id: "retail", label: "Retail", value: 12, description: "Food discarded by shops and other food retailers.", color: "var(--lilac)" },
];

export function FoodScale() {
  const [active, setActive] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const keyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? sectors.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + sectors.length) % sectors.length;
    setActive(next);
    tabs.current[next]?.focus();
  };
  return <div className="scale-layout">
    <div className="scale-copy">
      <span className="eyebrow"><span className="eyebrow-mark" /> THE SCALE · 2022 GLOBAL ESTIMATE</span>
      <h2><span>1.05 billion</span><br /><em>tonnes.</em></h2>
      <p className="scale-lead">The world wasted this much food in 2022. That is about <strong>19%</strong> of food available to consumers, across households, food service and retail.</p>
      <p className="scale-source-note"><b>2022 global estimate · UNEP Food Waste Index 2024.</b> The 1.05 billion tonnes includes associated inedible parts; the 19% denominator is food available to consumers.</p>
      <p className="small-note">This global baseline cannot be scaled from one person’s private kitchen log.</p>
      <Link className="text-link" href="/sources#unep-food-waste-index-report-2024">Read the source <span aria-hidden="true">↗</span></Link>
    </div>
    <div className="scale-card" aria-label="Estimated share of global consumer-level food waste by sector">
      <div className="scale-chart-header"><span>GLOBAL CONSUMER-LEVEL FOOD WASTE</span><span>2022 DATA · 2024 REPORT</span></div>
      <svg className="sector-ring" viewBox="0 0 280 280" role="img" aria-labelledby="sector-title sector-desc">
        <title id="sector-title">Food waste by sector</title><desc id="sector-desc">Households 60 percent, food service 28 percent, retail 12 percent.</desc>
        <circle cx="140" cy="140" r="102" fill="none" stroke="#41374A" strokeWidth="28"/>
        <circle cx="140" cy="140" r="102" fill="none" stroke="var(--pear)" strokeWidth="28" strokeDasharray="384 641" transform="rotate(-90 140 140)" strokeLinecap="butt"/>
        <circle cx="140" cy="140" r="102" fill="none" stroke="var(--persimmon)" strokeWidth="28" strokeDasharray="179 641" strokeDashoffset="-384" transform="rotate(-90 140 140)" strokeLinecap="butt"/>
        <circle cx="140" cy="140" r="102" fill="none" stroke="var(--lilac)" strokeWidth="28" strokeDasharray="77 641" strokeDashoffset="-563" transform="rotate(-90 140 140)" strokeLinecap="butt"/>
        <text x="140" y="132" textAnchor="middle" className="ring-number">{sectors[active].value}%</text>
        <text x="140" y="157" textAnchor="middle" className="ring-caption">{sectors[active].label}</text>
      </svg>
      <div className="sector-tabs" role="tablist" aria-label="Food waste sector">
        {sectors.map((sector, index) => <button key={sector.id} ref={(element) => { tabs.current[index] = element; }} type="button" role="tab" aria-selected={active === index} aria-controls="sector-explanation" id={`tab-${sector.id}`} tabIndex={active === index ? 0 : -1} className={active === index ? "active" : ""} onClick={() => setActive(index)} onKeyDown={(event) => keyDown(event, index)}><i style={{ background: sector.color }} />{sector.label}<b>{sector.value}%</b></button>)}
      </div>
      <p className="sector-description" id="sector-explanation" role="tabpanel" aria-labelledby={`tab-${sectors[active].id}`}>{sectors[active].description}</p>
      <p className="chart-footnote">Rounded shares: households 60% · food service 28% · retail 12%.</p>
    </div>
  </div>;
}
