import Link from "next/link";
import { Sunburst } from "@/components/Illustrations";

const unePath = "https://wedocs.unep.org/handle/20.500.11822/45230";
const faoPath = "https://www.fao.org/platform-food-loss-waste/food-loss/food-loss-measurement/en";
const usdaPath = "https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/food-product-dating";

export function SourcesPage() {
  return <>
    <section className="sources-intro page-wrap">
      <div className="sources-topline"><span className="eyebrow"><span className="eyebrow-mark" /> TRANSPARENT BY DESIGN</span><span className="section-index">STILL GOOD / 05</span></div>
      <div className="sources-title-row"><div><h1>Sources &amp;<br /><em>methods.</em></h1><p>Clear numbers need clear boundaries. Here’s what the sources cover—and what we do not claim.</p></div><div className="source-stamp"><Sunburst /><span>READ<br />THE FINE<br />PRINT</span></div></div>
      <div className="sources-intro-foot"><span>3 PRIMARY SOURCES</span><span>PUBLIC ESTIMATES · PRIVATE NOTES · DIFFERENT THINGS</span></div>
    </section>

    <section className="sources-facts section-padding" aria-labelledby="figures-heading">
      <div className="section-label-row"><span className="eyebrow"><span className="eyebrow-mark" /> THE NUMBERS IN CONTEXT</span><span className="section-index">01 / FACTS</span></div>
      <h2 id="figures-heading">A dated baseline.<br /><em>Not a live forecast.</em></h2>
      <div className="facts-grid">
        <article className="fact-card fact-card-main"><span className="fact-marker">01 / GLOBAL ESTIMATE</span><strong>1.05 billion<br /><em>tonnes</em></strong><p>Food wasted in 2022 across retail, food service and households, including edible and inedible parts.</p><span className="fact-foot">UNEP FOOD WASTE INDEX REPORT 2024</span></article>
        <article className="fact-card fact-card-green"><span className="fact-marker">02 / AVAILABLE TO CONSUMERS</span><strong>19<span>%</span></strong><p>The share of food available to consumers that UNEP estimates was wasted at these stages.</p><span className="fact-foot">2022 · GLOBAL ESTIMATE</span></article>
        <article className="fact-card fact-card-lilac"><span className="fact-marker">03 / ROUNDED SHARE SPLIT</span><div className="fact-split"><span>60% <b>Households</b></span><span>28% <b>Food service</b></span><span>12% <b>Retail</b></span></div><p>Rounded sector shares of the 2022 estimate. The UNEP report published in 2024 gives the underlying tonnage figures.</p><span className="fact-foot">THE SHARES TOTAL 100% BY DESIGN</span></article>
      </div>
      <p className="facts-method-note">The 1.05 billion tonne estimate and 19% share describe a global baseline for 2022. They are not current live estimates, and they do not estimate what one household discards.</p>
    </section>

    <section className="source-list-section section-padding" aria-labelledby="source-list-heading">
      <div className="source-list-heading"><span className="eyebrow"><span className="eyebrow-mark" /> THE SOURCE SHELF</span><h2 id="source-list-heading">Open the original<br /><em>reading.</em></h2></div>
      <div className="source-list">
        <article className="source-entry" id="unep-food-waste-index-report-2024">
          <div className="source-entry-number">SOURCE<br />01</div><div className="source-entry-body"><span className="category-pill">GLOBAL · 2022 DATA · 2024 REPORT</span><h3>Food Waste Index Report 2024</h3><p className="source-organization">United Nations Environment Programme (UNEP), with WRAP</p><p><b>Covers:</b> Global estimates of food waste at household, food service and retail levels; methods for improving measurement; and reduction approaches.</p><p><b>Excludes:</b> The report separates food loss before retail from consumer-level food waste. Inedible parts are included in the headline estimate.</p><a className="source-url" href={unePath} target="_blank" rel="noreferrer"><span>FULL URL</span>{unePath} <b aria-hidden="true">↗</b></a></div>
        </article>
        <article className="source-entry" id="fao-food-loss-measurement">
          <div className="source-entry-number">SOURCE<br />02</div><div className="source-entry-body"><span className="category-pill">FOOD LOSS · MEASUREMENT FRAMEWORK</span><h3>Food loss measurement</h3><p className="source-organization">Food and Agriculture Organization of the United Nations (FAO)</p><p><b>Covers:</b> The FAO Food Loss Index approach for tracking changes in losses along the supply chain from harvest up to, but excluding, retail.</p><p><b>Excludes:</b> Retail and consumption-level food waste, which are covered by UNEP’s Food Waste Index. The FAO notes the two indicators have separate mandates.</p><a className="source-url" href={faoPath} target="_blank" rel="noreferrer"><span>FULL URL</span>{faoPath} <b aria-hidden="true">↗</b></a></div>
        </article>
        <article className="source-entry" id="food-date-labels">
          <div className="source-entry-number">SOURCE<br />03</div><div className="source-entry-body"><span className="category-pill">UNITED STATES · DATE LABELS</span><h3>Food Product Dating</h3><p className="source-organization">U.S. Department of Agriculture, Food Safety and Inspection Service (USDA FSIS)</p><p><b>Covers:</b> U.S.-specific product-date label information. FSIS explains that most product dates are about quality, with exceptions including infant formula.</p><p><b>Excludes:</b> This is not international guidance and does not assess a specific food. Still Good does not decide if food is safe to eat.</p><a className="source-url" href={usdaPath} target="_blank" rel="noreferrer"><span>FULL URL</span>{usdaPath} <b aria-hidden="true">↗</b></a></div>
        </article>
      </div>
    </section>

    <section className="method-note-section" id="measuring-two-different-things" aria-labelledby="method-heading">
      <div className="method-note-title"><span className="eyebrow"><span className="eyebrow-mark" /> THE IMPORTANT DISTINCTION</span><h2 id="method-heading">Measuring two<br /><em>different things.</em></h2></div>
      <div className="method-note-copy"><p><b>Global estimates</b> combine evidence about food waste across large populations and sectors. They help describe a broad baseline, with methods and uncertainty explained in the original sources.</p><p><b>My Kitchen records</b> are notes one person chooses to keep in one browser. They only describe the entries in that browser. They are not a sample, not a population estimate and not comparable to a UNEP or FAO figure.</p><div className="method-compare"><span>GLOBAL / BASELINE</span><b>≠</b><span>PRIVATE / SELF-REPORTED</span></div><p>We show the difference alongside the figures, and keep quantities in the kitchen tracker separate when they use different units.</p></div>
    </section>

    <section className="scenario-method section-padding" aria-labelledby="scenario-method-title">
      <div className="section-label-row"><span className="eyebrow"><span className="eyebrow-mark" /> HOW THE EXAMPLE WORKS</span><span className="section-index">02 / FICTION</span></div>
      <div className="scenario-method-grid"><div><h2 id="scenario-method-title">One dinner.<br /><em>Three ways.</em></h2><p>The peppers, spinach and dinner plans in the scenario are fictional. No personal or global food records are attached to them.</p></div><div className="scenario-method-card"><span>STARTING AMOUNTS</span><div><b>2</b><span>pepper portions</span></div><div><b>1</b><span>spinach portion</span></div><div><b>3</b><span>portions planned</span></div><p>The selected option records amounts used in code; remaining portions are calculated by subtraction. Results stay visible and choices remain available after selection.</p><p>“Unused in this scenario” is not a prediction of future waste or a food-safety decision.</p><Link className="text-link" href="/#scenario-heading">Try the scenario <span aria-hidden="true">↗</span></Link></div></div>
    </section>

    <section className="plan-lab-method-section section-padding" id="plan-lab-method" aria-labelledby="plan-lab-method-title">
      <div className="section-label-row"><span className="eyebrow"><span className="eyebrow-mark" /> PLAN LAB · MODEL BOUNDARIES</span><span className="section-index">03 / SIMULATION</span></div>
      <div className="plan-lab-method-grid"><div><h2 id="plan-lab-method-title">A comparison.<br /><em>Not a forecast.</em></h2><p>Plan Lab runs two explicit policies against the same invented pantry, menu, calendar and disruption. The result is a consequence of those inputs, not evidence that households will waste less.</p><Link className="button button-dark" href="/lab">Open Plan Lab <span aria-hidden="true">↗</span></Link></div><div className="plan-lab-method-copy">
        <p><b>What it can do:</b> show daily recipe choices, portions used, planned-deadline removals, remaining portions and dinner coverage for a fixed scenario.</p>
        <p><b>What it cannot do:</b> predict real household behavior, judge whether food is safe, measure waste or carbon, or identify a universally best meal plan.</p>
        <p><b>Evidence boundary:</b> scenarios are deterministic software fixtures, not a representative sample or user research. A tie, difference or reversal only applies to the inputs shown.</p>
        <p>Reproduce the committed fixture matrix locally with <code>npm run benchmark</code>. Read the policies and limitations in the <Link href="/lab">Plan Lab model card</Link>.</p>
      </div></div>
    </section>

    <section className="methods-footer page-wrap">
      <div><span className="eyebrow"><span className="eyebrow-mark" /> STILL GOOD / METHODS</span><h2>Good questions<br />start with <em>good sources.</em></h2></div>
      <div><p>If a link moves, start with the organization’s name and report title. For food-date labels, use local guidance; the link above is U.S.-specific.</p><div className="button-row"><Link className="button button-dark" href="/explore">Back to the story <span aria-hidden="true">↗</span></Link><Link className="button button-outline" href="/kitchen">Back to My Kitchen</Link></div></div>
    </section>
  </>;
}
