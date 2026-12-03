"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { startTransition, useEffect, useState } from "react";
import { SiteCursor, SiteDepthEffects } from "@/components/SiteEffects";

const links = [
  { href: "/explore", label: "Explore" },
  { href: "/play", label: "Play" },
  { href: "/lab", label: "Plan Lab" },
  { href: "/act", label: "Take action" },
  { href: "/sources", label: "Sources" },
];

function LogoMark() {
  return <span className="logo-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none"><path d="M23.8 5.5c.8 5.2-1.1 8.3-5.6 9.2C11.7 16 8 20 8 26.2 8 32.1 12.4 36 19.3 36c7.5 0 12.7-5 12.7-12.6 0-5.6-2.8-9.4-8.4-11.1.5-2.7 1.4-4.5 3.1-6.1" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/><path d="M24.3 5.5c3.7-.9 6.7.1 8.9 2.6-4.2 1.1-7.1.2-8.9-2.6Z" fill="currentColor"/><path d="M15 24c1.3-2.2 3.1-3.4 5.6-3.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity=".55"/></svg></span>;
}

function MotionToggle() {
  const [enabled, setEnabled] = useState(true);
  useEffect(() => {
    let stored: string | null = null;
    try { stored = window.localStorage.getItem("still-good:motion:v1"); } catch { /* Use the operating system preference if storage is unavailable. */ }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = stored === null ? !reduced : stored === "on";
    startTransition(() => setEnabled(next));
    document.documentElement.dataset.motion = next ? "on" : "off";
  }, []);
  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    document.documentElement.dataset.motion = next ? "on" : "off";
    try { window.localStorage.setItem("still-good:motion:v1", next ? "on" : "off"); } catch { /* Motion is still available for this visit. */ }
  };
  return <button className="motion-toggle" type="button" aria-pressed={enabled} onClick={toggle}><span className="toggle-dot" /> Motion effects <span className="toggle-state">{enabled ? "On" : "Off"}</span></button>;
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const current = (href: string) => pathname === href || (href === "/act" && pathname.startsWith("/act"));

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label="Still Good home" onClick={() => setMenuPath(null)}><LogoMark /><span>still<span className="brand-period">.</span><br />good</span></Link>
          <button className="menu-button" type="button" aria-expanded={menuOpen} aria-controls="primary-nav" onClick={() => setMenuPath(menuOpen ? null : pathname)}>
            <span className="menu-icon" aria-hidden="true"><i /><i /></span><span>{menuOpen ? "Close" : "Menu"}</span>
          </button>
          <nav className={`primary-nav${menuOpen ? " is-open" : ""}`} id="primary-nav" aria-label="Main navigation">
            {links.map((link) => <Link key={link.href} href={link.href} aria-current={current(link.href) ? "page" : undefined} onClick={() => setMenuPath(null)}>{link.label}</Link>)}
          </nav>
          <Link className={`kitchen-link${current("/kitchen") ? " is-active" : ""}`} href="/kitchen" onClick={() => setMenuPath(null)}><span className="kitchen-spark" aria-hidden="true">✳</span> My kitchen <span aria-hidden="true">↗</span></Link>
        </div>
      </header>
      <SiteCursor />
      <SiteDepthEffects />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <footer className="site-footer">
        <div className="footer-top">
          <div className="footer-lockup"><LogoMark /><span>Good food.<br /><em>Gone too soon.</em></span></div>
          <p>A small place to see the bigger picture,<br className="desktop-break" /> and find one useful next step.</p>
          <Link className="footer-cta" href="/act">Start with what you have <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="footer-bottom">
          <span>Still Good · An educational project</span>
          <div className="footer-links"><Link href="/explore">Explore</Link><Link href="/play">Play</Link><Link href="/lab">Plan Lab</Link><Link href="/act">Take action</Link><Link href="/kitchen">My kitchen</Link><Link href="/sources">Sources &amp; methods</Link><Link href="/about">About</Link><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/licenses">Licenses</Link></div>
          <MotionToggle />
        </div>
        <p className="footer-note">Your kitchen log stays in this browser. It does not decide whether food is safe to eat.</p>
      </footer>
    </>
  );
}
