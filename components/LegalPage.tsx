import Link from "next/link";
import type { ReactNode } from "react";

type LegalPageKey = "about" | "terms" | "privacy" | "licenses";
type LegalSection = { heading: string; body: ReactNode };

const pages: Record<LegalPageKey, { eyebrow: string; title: ReactNode; intro: string; sections: LegalSection[] }> = {
  about: {
    eyebrow: "ABOUT STILL GOOD",
    title: <>See what gets wasted.<br /><em>Use what you have.</em></>,
    intro: "Still Good is a public, local-first guide to food loss and waste, with practical actions and a private kitchen notebook.",
    sections: [
      {
        heading: "The mission",
        body: <p>Food can be lost or wasted at many points between growing and eating. Still Good makes that connected story easier to explore, then offers small actions for the parts of daily life a visitor can influence.</p>,
      },
      {
        heading: "How the project works",
        body: <p>The public guide uses cited global estimates and clearly labeled examples. Plan Lab compares two explicit planning policies against the same fixed fictional week. My Kitchen is an optional browser-only list and log. It does not feed the simulation or a global estimate.</p>,
      },
      {
        heading: "Who it is for",
        body: <p>Households can use the action ideas and private notes; educators can use the public story and fictional scenarios; researchers can inspect the deterministic model and its committed fixtures. The project is educational, not a food-safety service or a validated behavior-change intervention.</p>,
      },
      {
        heading: "Limitations and open questions",
        body: <><p>The Plan Lab is a small greedy heuristic, not an optimal plan or a prediction of household behavior. Its portions and outcomes are invented, and user kitchen entries are neither measured food waste nor study data.</p><ul><li>Which disruptions are most informative?</li><li>Do the model’s trade-offs match household experience?</li><li>What would be required to test real waste changes over time?</li></ul></>,
      },
      {
        heading: "For researchers & educators",
        body: <><p><b>Assumptions:</b> integer fictional portions, a shared recipe catalog, no shopping or refills, scripted disruptions, and optional planning deadlines that are simulation rules—not safety advice. Fixed follows feasible assigned meals; Flexible may replan after a disruption or infeasible meal using only current inventory.</p><p><b>Reproduce:</b> run <code>npm ci</code>, <code>npm test</code>, and <code>npm run benchmark</code>. Fixtures live in <code>lib/planLab.ts</code>; the benchmark prints JSON for the committed matrix. The scenarios are not a representative sample.</p><p><b>Cite:</b> Still Good, “Plan Lab: deterministic illustrative meal-planning policies,” version 2.1, with the fixture or code version used and the date accessed. Researchers may extend the model and fixtures with attribution; cite the original project and describe any changes.</p><p><b>Extend:</b> Add a validated fixture and focused test, then include its result in the benchmark. Do not present simulated differences as measured waste reduction or evidence of household impact.</p></>,
      },
      {
        heading: "Contribute and credits",
        body: <><p>For a change or correction, open an issue or pull request in the GitHub repository that maintains your copy. If you received a packaged archive, ask its distributor for the source repository.</p><p>Global data credits: UNEP and WRAP, <i>Food Waste Index Report 2024</i>; FAO, Food Loss Index measurement guidance; USDA Food Safety and Inspection Service, U.S.-specific Food Product Dating guidance. The site bundles Fraunces, Manrope, and IBM Plex Mono fonts and includes SVG illustrations and procedural Three.js artwork; license details are on <Link href="/licenses">Licenses</Link>.</p></>,
      },
    ],
  },
  terms: {
    eyebrow: "TERMS OF USE",
    title: <>A clear guide.<br /><em>Clear limits.</em></>,
    intro: "These plain-language terms describe the current educational site. They are not a substitute for jurisdiction-specific legal advice.",
    sections: [
      { heading: "Educational and personal use", body: <p>Still Good is provided for educational and personal use. You may explore the public pages, use the local kitchen tools, and learn from the fictional Plan Lab scenarios.</p> },
      { heading: "No warranties; use at your own discretion", body: <p>The site is provided “as is” and “as available,” without warranties to the extent allowed by applicable law. The project does not guarantee uninterrupted access, accuracy for every purpose, or fitness for a particular use.</p> },
      { heading: "Food decisions remain yours", body: <p>Still Good does not assess food safety, diagnose spoilage, or provide individualized advice. You remain responsible for your food handling and safety decisions and should use current guidance from appropriate local authorities. To the extent permitted by law, the project maintainers are not liable for food decisions you make based on this site.</p> },
      { heading: "Illustrative simulations", body: <p>Plan Lab uses deterministic fictional inputs. Its results describe only the chosen fixture and assumptions; they are not forecasts, measured waste, safety guidance, or proof that a planning strategy works better in real households.</p> },
      { heading: "Data and accounts", body: <p>The core experience requires no account. My Kitchen data is stored in this browser and is not uploaded by the site. Optional accounts, sync, and account deletion are not currently offered, so the project does not currently hold account data.</p> },
      { heading: "Availability and termination", body: <p>The project may change, suspend, or discontinue the site or a feature. You may stop using the site at any time; you can clear your local kitchen records from My Kitchen or your browser settings.</p> },
      { heading: "Governing law", body: <p>No project jurisdiction is selected in this version. The maintainer should add a reviewed governing-law and forum statement before public deployment; mandatory protections under applicable law continue to apply.</p> },
    ],
  },
  privacy: {
    eyebrow: "PRIVACY",
    title: <>Your notes stay<br /><em>in your browser.</em></>,
    intro: "The core Still Good experience is local-first. This page describes what the current version does—and does not—collect.",
    sections: [
      { heading: "No account required", body: <p>You can use all current routes without signing in. There are no optional accounts, cross-device sync, account profiles, or account-deletion flow in this version.</p> },
      { heading: "Browser storage and deletion", body: <p>My Kitchen records are stored in this browser’s local storage and are not sent to a Still Good server. They remain until you clear them in My Kitchen, remove site data in your browser, or otherwise remove this browser’s app data; the project keeps no server copy. The app does not add its own encryption at rest; storage protections depend on your browser and device. You can export the records as JSON. The separate motion preference is not removed when kitchen data is cleared.</p> },
      { heading: "Links and shareable examples", body: <p>Plan Lab share links contain only the identifier of a published fictional fixture. They do not include kitchen records or custom private inputs. Source links open third-party sites whose privacy practices are controlled by those sites.</p> },
      { heading: "No tracking or sale", body: <p>The project does not sell personal data, serve advertising, use third-party analytics or trackers, collect location data, or call model providers. It does not collect names, kitchen records, or contact details for research. No research aggregates are currently collected; any future anonymized aggregate contribution would require explicit opt-in and an easy way to turn it off.</p> },
      { heading: "Future account features", body: <p>Accounts and sync are not implemented. If they are introduced, the project must update this policy before launch to identify the data stored, encryption posture, retention periods, and how to export and delete account data. No such account data is currently collected or retained.</p> },
    ],
  },
  licenses: {
    eyebrow: "CREDITS & REUSE",
    title: <>Open work.<br /><em>Clear credit.</em></>,
    intro: "The project, its simulation model, and its fictional fixtures are available for educational and research reuse under the terms below.",
    sections: [
      { heading: "Still Good project license", body: <p>The project is licensed under the MIT License. The complete license text is included in the repository’s <code>LICENSE</code> file. The Plan Lab model and committed fixtures may be reused for educational and research purposes with attribution to Still Good and a description of material changes.</p> },
      { heading: "Fonts", body: <p>Fraunces, Manrope, and IBM Plex Mono are bundled from Fontsource packages and are distributed under the SIL Open Font License 1.1. See the relevant package and font files for their copyright and license notices.</p> },
      { heading: "Direct production dependencies", body: <p>Next.js, React, React DOM, and Three.js are distributed under the MIT License. The complete dependency tree may include additional licenses; consult the package metadata and notices for each dependency before redistribution.</p> },
      { heading: "Data sources and citations", body: <ul><li>UNEP and WRAP, <i>Food Waste Index Report 2024</i> (2022 data).</li><li>FAO, Food Loss Index measurement guidance.</li><li>USDA FSIS, <i>Food Product Dating</i> (U.S.-specific guidance).</li></ul> },
      { heading: "Artwork", body: <p>The interface includes SVG illustrations and procedural Three.js produce models in the project source. No remote image or font service is required at runtime. Review individual source files and dependency notices for attribution details when reusing artwork.</p> },
    ],
  },
};

export function LegalPage({ page }: { page: LegalPageKey }) {
  const content = pages[page];
  return <article className="legal-page page-wrap">
    <header className="legal-intro">
      <div className="legal-topline"><span className="eyebrow"><span className="eyebrow-mark" /> {content.eyebrow}</span><span className="section-index">STILL GOOD / PUBLIC</span></div>
      <h1>{content.title}</h1>
      <p>{content.intro}</p>
    </header>
    <div className="legal-content">
      {content.sections.map((section, index) => <section className="legal-section" key={section.heading}>
        <span className="legal-section-number">{String(index + 1).padStart(2, "0")}</span>
        <div><h2>{section.heading}</h2>{section.body}</div>
      </section>)}
      <p className="legal-back-link"><Link className="text-link" href="/sources">Sources and methods <span aria-hidden="true">↗</span></Link></p>
    </div>
  </article>;
}
