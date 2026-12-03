import Link from "next/link";

export default function NotFound() {
  return <section className="not-found page-wrap"><span className="eyebrow">404 · Not on the menu</span><h1>Well, that page<br /><em>has gone.</em></h1><p>The link may have moved. The rest of the kitchen is still here.</p><div className="button-row"><Link className="button button-dark" href="/">Back home <span aria-hidden="true">↗</span></Link><Link className="button button-outline" href="/explore">Explore the story</Link></div></section>;
}
