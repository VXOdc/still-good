"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChapterArt, Sunburst } from "@/components/Illustrations";
import { ProduceModel, type ProduceModelKind } from "@/components/ProduceModel";

const chapterModels: Record<string, ProduceModelKind> = {
  harvest: "pear",
  "storage-transport": "tomato",
  processing: "carrot",
  retail: "apple",
  "food-service": "pepper",
  home: "onion",
};

const chapters = [
  {
    id: "harvest", number: "01", label: "Harvest", title: "A good crop has a lot to carry.",
    body: "Damage, uneven ripening, harvest timing and strict appearance requirements can leave edible crops unpicked.",
    example: "Illustrative: a crop is ready, but some produce falls outside a buyer’s size or appearance range.",
    actor: "Growers and buyers",
    lever: "Growers and buyers can coordinate harvest timing, broaden grades, and find nearby buyers for suitable surplus.",
    link: "buy-what-youll-use", action: "Plan amounts before shopping", actionRole: "A household-side action",
  },
  {
    id: "storage-transport", number: "02", label: "Storage & transport", title: "The journey needs the right conditions.",
    body: "Rough handling, temperature changes and delays can shorten the time available to store or sell perishable food.",
    example: "Illustrative: a delayed trip or cooling interruption changes the condition of produce before it reaches a shop.",
    actor: "Transport and storage operators",
    lever: "Operators can coordinate handoffs, maintain appropriate storage conditions and monitor delays.",
    source: "See how pre-retail loss is measured",
  },
  {
    id: "processing", number: "03", label: "Processing", title: "The way food is made shapes what remains.",
    body: "Trimming, sorting requirements and production forecasts can leave edible material unused or create output a buyer cannot take.",
    example: "Illustrative: a production run finishes with more product than the next order can use.",
    actor: "Processors",
    lever: "Processors can improve forecasting, coordinate specifications with buyers, and identify suitable uses for by-products.",
    source: "Read the global measurement source",
  },
  {
    id: "retail", number: "04", label: "Retail", title: "Shelves and forecasts meet in real time.",
    body: "Retail ordering and display choices meet changing demand, delivery schedules and the time products remain in good condition.",
    example: "Illustrative: a display is stocked for choice while demand for one product changes during the day.",
    actor: "Retailers",
    lever: "Retail teams can adjust orders, use flexible display plans and coordinate safe surplus routes.",
    link: "buy-what-youll-use", action: "Plan the amount you expect to use", actionRole: "A household-side action",
  },
  {
    id: "food-service", number: "05", label: "Food service", title: "A good meal starts before the rush.",
    body: "Food-service teams plan preparation and portions around forecasts that can shift before a service begins.",
    example: "Illustrative: more servings are prepared than the number of guests who arrive.",
    actor: "Food-service teams",
    lever: "Teams can refine forecasts, offer flexible portions and adapt preparation to the service.",
    link: "ask-about-portions", action: "Ask about portion options", actionRole: "A guest-side action",
  },
  {
    id: "home", number: "06", label: "Home", title: "Plans change. The fridge changes too.",
    body: "Changed schedules and items stored out of sight can make household meal plans harder to follow.",
    example: "Illustrative: Tuesday’s dinner changes after ingredients were set aside for it.",
    actor: "Households",
    lever: "Households can keep a visible Use First spot or choose a flexible meal when plans shift.",
    link: "use-first-spot", action: "Make a Use First spot",
  },
];

export function ExplorePage() {
  const [active, setActive] = useState(chapters[0].id);
  const storyRefs = useRef<Array<HTMLElement | null>>([]);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive((visible.target as HTMLElement).dataset.chapter || chapters[0].id);
    }, { rootMargin: "-25% 0px -54% 0px", threshold: [0, .25, .5, .75, 1] });
    storyRefs.current.forEach((ref) => ref && observer.observe(ref));
    return () => observer.disconnect();
  }, []);

  return <>
    <section className="explore-intro page-wrap">
      <div className="explore-intro-kicker"><span className="eyebrow"><span className="eyebrow-mark" /> A FIELD-TO-FRIDGE STORY</span><span className="section-index">STILL GOOD / 02</span></div>
      <div className="explore-title-grid"><h1>It doesn’t start<br />in the <em>kitchen.</em></h1><div className="explore-title-side"><p>Food travels a long way. See the people, places and decisions in its path—and where a small change can help. The chapter examples are illustrative, not estimates of how often these situations happen.</p><a href="#journey-start" className="text-link">Follow the journey <span aria-hidden="true">↓</span></a></div></div>
      <div className="explore-hero-art"><ChapterArt chapter={active} /><div className="explore-art-caption"><span>THE PATH IS MADE OF PEOPLE.</span><span>{String(chapters.findIndex((chapter) => chapter.id === active) + 1).padStart(2, "0")} / 06</span></div><div className="explore-art-note">A VISUAL GUIDE<br />NOT A SCALE</div></div>
      <div className="explore-chapter-index"><span>IN THIS STORY</span><div>{chapters.map((chapter) => <a key={chapter.id} href={`#${chapter.id}`} onClick={() => setActive(chapter.id)}><b>{chapter.number}</b> {chapter.label}</a>)}</div></div>
    </section>

    <section className="loss-waste-boundary" id="journey-start" aria-labelledby="boundary-title">
      <div className="boundary-heading"><span className="eyebrow"><span className="eyebrow-mark" /> TWO RELATED IDEAS</span><h2 id="boundary-title">One clear <em>line.</em></h2></div>
      <div className="boundary-panels">
        <div className="boundary-panel boundary-loss"><span className="boundary-number">A / BEFORE RETAIL</span><h3>Food loss</h3><p>Measured across the supply chain from harvest up to, but not including, retail.</p><Link href="/sources#fao-food-loss-measurement">FAO measurement notes <span aria-hidden="true">↗</span></Link></div>
        <div className="boundary-divider" aria-hidden="true"><span /><span>THE LINE</span><span /></div>
        <div className="boundary-panel boundary-waste"><span className="boundary-number">B / RETAIL + CONSUMER</span><h3>Food waste</h3><p>Measured at retail and consumption levels, including homes and food service.</p><Link href="/sources#unep-food-waste-index-report-2024">UNEP Food Waste Index <span aria-hidden="true">↗</span></Link></div>
      </div>
      <p className="boundary-note">These stages connect, but their measurements are separate. Do not add the percentages together.</p>
    </section>

    <section className="story-chapters" aria-label="Six chapters from field to fridge">
      <div className="story-sticky" aria-hidden="true"><ProduceModel kind={chapterModels[active]} deferDesktopOnly fallback={<ChapterArt chapter={active} />} /><div className="story-sticky-label"><span>NOW IN VIEW</span><b>{chapters.find((chapter) => chapter.id === active)?.label}</b></div><div className="story-sticky-orbit"><Sunburst /></div></div>
      <div className="story-chapter-list">
        {chapters.map((chapter, index) => <article key={chapter.id} id={chapter.id} data-chapter={chapter.id} data-cursor-zone="EXPLORE" className="story-chapter" ref={(element) => { storyRefs.current[index] = element; }}>
          <div className="story-chapter-top"><span className="chapter-number">{chapter.number}</span><span className="category-pill">{chapter.label}</span></div>
          <div className="story-chapter-mobile-art"><ChapterArt chapter={chapter.id} /></div>
          <h3>{chapter.title}</h3><p>{chapter.body}</p>
          <div className="chapter-example"><span>ILLUSTRATIVE EXAMPLE</span><p>{chapter.example}</p></div>
          <div className="chapter-lever"><span>WHO CAN ACT · {chapter.actor}</span><p>{chapter.lever}</p></div>
          {chapter.link ? <div className="chapter-action-link"><span>{chapter.actionRole || "A household action"}</span><Link href={`/act#${chapter.link}`} data-cursor-label="EXPLORE" className="text-link">{chapter.action} <span aria-hidden="true">↗</span></Link></div> : <Link href={`/sources#${index < 3 ? "fao-food-loss-measurement" : "unep-food-waste-index-report-2024"}`} className="text-link">{chapter.source} <span aria-hidden="true">↗</span></Link>}
          {index < chapters.length - 1 && <div className="chapter-connector"><span /><b>THEN IT MOVES ON</b><span /></div>}
        </article>)}
      </div>
    </section>

    <section className="resources-band" aria-labelledby="resources-title">
      <div className="resources-band-mark"><Sunburst /></div>
      <span className="eyebrow"><span className="eyebrow-mark" /> WHAT GOES INTO A PLATE</span>
      <h2 id="resources-title">There’s more than<br /><em>food in food.</em></h2>
      <p>When food is lost or wasted, the labor, land, water and energy used along the way matter too. Those are connected resources—not personal footprint numbers we can calculate from the choices here.</p>
      <div className="button-row"><Link className="button button-dark" href="/sources#measuring-two-different-things">See the methods <span aria-hidden="true">↗</span></Link><Link className="button button-outline" href="/act">Pick a practical action <span aria-hidden="true">↗</span></Link></div>
    </section>

    <section className="explore-end page-wrap">
      <div><span className="eyebrow"><span className="eyebrow-mark" /> YOUR TURN</span><h2>Make the next step<br />a little <em>closer.</em></h2></div>
      <div className="explore-end-right"><p>The global picture can open a question. Your own kitchen is a good place to choose one answer.</p><div className="button-row"><Link className="button button-pear" href="/act">Pick an action <span aria-hidden="true">↗</span></Link><Link className="button button-outline" href="/kitchen">Open My Kitchen</Link></div></div>
    </section>
  </>;
}
