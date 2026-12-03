"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/* ------------------------------------------------------------------ */
/* Still Good cursor: a little seed that leans into its motion, with a  */
/* lagging ring that grows over links, labels 3D stages and bursts on   */
/* click. Native cursor stays for text fields and range sliders.        */
/* ------------------------------------------------------------------ */

const NATIVE = "input, textarea, select, [contenteditable='true'], [data-no-cursor], iframe";
const INTERACTIVE = "a, button, summary, [role='button'], label[for], [data-cursor-hot]";
const TRAIL = 5;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const motionOn = () => document.documentElement.dataset.motion !== "off";

export function SiteCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    const trail = trailRef.current;
    if (!root || !dot || !ring || !label || !trail) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const html = document.documentElement;
    const trailDots = Array.from(trail.children) as HTMLElement[];
    const trailPos = trailDots.map(() => ({ x: -100, y: -100 }));
    const pos = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    const ringTarget = { x: -100, y: -100 };
    let angle = 0;
    let stretch = 0;
    let raf = 0;
    let seen = false;
    let settledFrames = 0;

    const setState = (state: string, text = "") => {
      if (root.dataset.state !== state) root.dataset.state = state;
      if (label.textContent !== text) label.textContent = text;
    };
    const enable = () => {
      if (!motionOn()) return;
      html.dataset.cursor = "on";
    };
    const disable = () => {
      delete html.dataset.cursor;
      delete html.dataset.cursorNative;
      root.dataset.visible = "false";
    };

    const tick = () => {
      raf = 0;
      if (!motionOn()) return;
      const dx = pos.x - ringPos.x;
      const dy = pos.y - ringPos.y;
      ringPos.x = lerp(ringPos.x, ringTarget.x, 0.2);
      ringPos.y = lerp(ringPos.y, ringTarget.y, 0.2);
      const speed = Math.hypot(dx, dy);
      if (speed > 2) {
        const target = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
        let diff = target - angle;
        diff = ((diff + 540) % 360) - 180;
        angle += diff * 0.25;
      }
      stretch = lerp(stretch, Math.min(speed / 60, 0.7), 0.2);
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${angle}deg) scale(${1 - stretch * 0.15}, ${1 + stretch})`;
      ring.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      let prev = pos;
      let moving = speed > 0.3;
      trailDots.forEach((item, index) => {
        const p = trailPos[index];
        p.x = lerp(p.x, prev.x, 0.34 - index * 0.04);
        p.y = lerp(p.y, prev.y, 0.34 - index * 0.04);
        item.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) scale(${1 - index * 0.14})`;
        if (Math.hypot(p.x - pos.x, p.y - pos.y) > 0.5) moving = true;
        prev = p;
      });
      if (!moving && Math.hypot(ringTarget.x - ringPos.x, ringTarget.y - ringPos.y) < 0.3) settledFrames += 1;
      else settledFrames = 0;
      if (settledFrames < 20) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      settledFrames = 0;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const burst = (x: number, y: number) => {
      const ripple = document.createElement("span");
      ripple.className = "sg-ripple";
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      root.appendChild(ripple);
      ripple.animate(
        [{ transform: "translate(-50%, -50%) scale(.2)", opacity: 0.9 }, { transform: "translate(-50%, -50%) scale(1.7)", opacity: 0 }],
        { duration: 620, easing: "cubic-bezier(.2,.8,.2,1)" },
      ).onfinish = () => ripple.remove();
      for (let i = 0; i < 7; i += 1) {
        const seed = document.createElement("span");
        seed.className = "sg-seed";
        seed.style.left = `${x}px`;
        seed.style.top = `${y}px`;
        seed.style.background = i % 3 === 0 ? "var(--lilac)" : i % 3 === 1 ? "var(--pear)" : "var(--persimmon)";
        root.appendChild(seed);
        const a = (i / 7) * Math.PI * 2 + Math.random() * 0.6;
        const d = 26 + Math.random() * 30;
        seed.animate(
          [
            { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
            { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d + 14}px)) scale(.2) rotate(${Math.random() * 180}deg)`, opacity: 0 },
          ],
          { duration: 560 + Math.random() * 220, easing: "cubic-bezier(.2,.7,.3,1)" },
        ).onfinish = () => seed.remove();
      }
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !motionOn()) return;
      if (!seen) {
        seen = true;
        pos.x = ringPos.x = ringTarget.x = event.clientX;
        pos.y = ringPos.y = ringTarget.y = event.clientY;
        trailPos.forEach((p) => { p.x = event.clientX; p.y = event.clientY; });
      }
      enable();
      pos.x = event.clientX;
      pos.y = event.clientY;
      const target = event.target instanceof Element ? event.target : null;
      const native = !!target?.closest(NATIVE);
      if (native) {
        html.dataset.cursorNative = "true";
        root.dataset.visible = "false";
        wake();
        return;
      }
      delete html.dataset.cursorNative;
      root.dataset.visible = "true";
      const labeled = target?.closest<HTMLElement>("[data-cursor-label]");
      const zone = target?.closest<HTMLElement>("[data-cursor-zone]");
      const hot = target?.closest<HTMLElement>(INTERACTIVE);
      if (hot && labeled?.dataset.cursorLabel) {
        setState("zone", labeled.dataset.cursorLabel);
      } else if (hot) {
        setState("link");
      } else if (zone) {
        setState("zone", zone.dataset.cursorZone || "EXPLORE");
      } else if (target?.closest("p, h1, h2, h3, h4, li, blockquote, figcaption")) {
        setState("read");
      } else {
        setState("idle");
      }
      if (hot && root.dataset.state === "link") {
        const rect = hot.getBoundingClientRect();
        // gently pulled toward the centre of whatever you can click
        ringTarget.x = lerp(pos.x, rect.left + rect.width / 2, 0.28);
        ringTarget.y = lerp(pos.y, rect.top + rect.height / 2, 0.28);
      } else {
        ringTarget.x = pos.x;
        ringTarget.y = pos.y;
      }
      wake();
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !motionOn() || html.dataset.cursor !== "on") return;
      root.dataset.pressed = "true";
      if (html.dataset.cursorNative !== "true") burst(event.clientX, event.clientY);
    };
    const onUp = () => { delete root.dataset.pressed; };
    const onLeave = () => { root.dataset.visible = "false"; };
    const onEnter = () => { if (html.dataset.cursor === "on" && html.dataset.cursorNative !== "true") root.dataset.visible = "true"; };
    const observer = new MutationObserver(() => {
      if (!motionOn()) disable();
      else if (seen) { enable(); wake(); }
    });
    observer.observe(html, { attributes: true, attributeFilter: ["data-motion"] });

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("blur", onUp);
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      disable();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("blur", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);
    };
  }, []);

  return (
    <div className="sg-cursor" ref={rootRef} data-state="idle" data-visible="false" aria-hidden="true">
      <div className="sg-trail" ref={trailRef}>
        {Array.from({ length: TRAIL }, (_, index) => <i key={index} />)}
      </div>
      <div className="sg-ring" ref={ringRef}><span ref={labelRef} className="sg-label" /></div>
      <div className="sg-dot" ref={dotRef}>
        <svg viewBox="0 0 24 24" width="22" height="22">
          <path d="M12 2.5c3.7 3.6 6 7.2 6 11.2A6 6 0 0 1 12 20a6 6 0 0 1-6-6.3c0-4 2.3-7.6 6-11.2Z" fill="var(--pear)" stroke="var(--plum)" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M12 7.5v9.5M12 12.5l-2.6-2M12 14.8l2.6-2" stroke="var(--plum)" strokeWidth="1.2" strokeLinecap="round" opacity=".55" fill="none" />
        </svg>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Depth effects: card tilt + glare, magnetic buttons, hero parallax,   */
/* pointer spotlight and 3D scroll reveals.                             */
/* ------------------------------------------------------------------ */

const TILT = ".action-card, .scale-card, .fact-card, .scenario-method-card, [data-tilt]";
const MAGNET = ".button, .kitchen-link, .footer-cta, .menu-button";
const REVEAL = ".section-padding > .section-label-row, .section-padding h2, .scale-card, .action-card, .journey-tease-art, .home-lab-art, .home-lab-copy, .close-art, .close-copy, .scenario-shell, .story-chapter, .fact-card, .scenario-method-card, .page-wrap > h1";

export function SiteDepthEffects() {
  const pathname = usePathname();

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let tiltEl: HTMLElement | null = null;
    let magEl: HTMLElement | null = null;
    let hero: HTMLElement | null = null;
    let frame = 0;
    let last: PointerEvent | null = null;

    const resetTilt = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.transform = "";
      el.style.transition = "transform .6s cubic-bezier(.2,.8,.2,1)";
      el.classList.remove("sg-tilting");
    };
    const resetMag = (el: HTMLElement | null) => {
      if (el) el.style.translate = "";
    };
    const resetHero = () => {
      if (!hero) return;
      hero.style.setProperty("--mx", "0");
      hero.style.setProperty("--my", "0");
      hero.style.setProperty("--lx", "62%");
      hero.style.setProperty("--ly", "42%");
    };

    const process = () => {
      frame = 0;
      const event = last;
      if (!event) return;
      if (!motionOn() || event.pointerType !== "mouse") return;
      const target = event.target instanceof Element ? event.target : null;

      const card = target?.closest<HTMLElement>(TILT) ?? null;
      if (card !== tiltEl) {
        resetTilt(tiltEl);
        tiltEl = card;
      }
      if (card && !card.querySelector("input, textarea, select")) {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const max = rect.width > 520 ? 3 : 7;
        card.style.transition = "transform .12s ease-out";
        card.style.transform = `perspective(1000px) rotateX(${((0.5 - py) * max).toFixed(2)}deg) rotateY(${((px - 0.5) * max * 1.4).toFixed(2)}deg) translateZ(0)`;
        card.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
        card.classList.add("sg-tilting");
        if (!card.querySelector(":scope > .sg-glare") && getComputedStyle(card).position !== "static") {
          const glare = document.createElement("span");
          glare.className = "sg-glare";
          card.appendChild(glare);
        }
      }

      const mag = target?.closest<HTMLElement>(MAGNET) ?? null;
      if (mag !== magEl) {
        resetMag(magEl);
        magEl = mag;
      }
      if (mag) {
        const rect = mag.getBoundingClientRect();
        const ox = event.clientX - (rect.left + rect.width / 2);
        const oy = event.clientY - (rect.top + rect.height / 2);
        mag.style.translate = `${(ox * 0.18).toFixed(1)}px ${(oy * 0.28).toFixed(1)}px`;
      }

      const panel = target?.closest<HTMLElement>(".hero-panel") ?? null;
      if (panel) {
        hero = panel;
        const rect = panel.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width;
        const ny = (event.clientY - rect.top) / rect.height;
        panel.style.setProperty("--mx", ((nx - 0.5) * 2).toFixed(3));
        panel.style.setProperty("--my", ((ny - 0.5) * 2).toFixed(3));
        panel.style.setProperty("--lx", `${(nx * 100).toFixed(1)}%`);
        panel.style.setProperty("--ly", `${(ny * 100).toFixed(1)}%`);
      } else resetHero();
    };
    const onMove = (event: PointerEvent) => {
      last = event;
      if (!frame) frame = requestAnimationFrame(process);
    };
    const onLeave = () => {
      resetTilt(tiltEl);
      resetMag(magEl);
      resetHero();
      tiltEl = null;
      magEl = null;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    /* hero scroll depth */
    const onScroll = () => {
      const section = document.querySelector<HTMLElement>(".hero-section");
      if (!section) return;
      const progress = Math.max(0, Math.min(1, window.scrollY / Math.max(1, section.offsetHeight)));
      section.style.setProperty("--hero-p", progress.toFixed(3));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      resetTilt(tiltEl);
      resetMag(magEl);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [pathname]);

  /* 3D scroll reveals; only elements that start below the fold are touched. */
  useEffect(() => {
    if (!motionOn() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pending = Array.from(document.querySelectorAll<HTMLElement>(REVEAL)).filter(
      (el) => !el.dataset.reveal && el.getBoundingClientRect().top > window.innerHeight * 0.92,
    );
    if (!pending.length) return;
    pending.forEach((el) => { el.dataset.reveal = "pending"; });
    const io = new IntersectionObserver(
      (entries) => {
        let index = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          el.style.animationDelay = `${Math.min(index, 5) * 70}ms`;
          el.dataset.reveal = "in";
          io.unobserve(el);
          index += 1;
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    pending.forEach((el) => io.observe(el));
    const safety = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>("[data-reveal='pending']").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) el.dataset.reveal = "in";
      });
    }, 2500);
    return () => {
      io.disconnect();
      window.clearTimeout(safety);
      document.querySelectorAll<HTMLElement>("[data-reveal='pending']").forEach((el) => { el.dataset.reveal = "in"; });
    };
  }, [pathname]);

  return null;
}
