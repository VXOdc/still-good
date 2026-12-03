"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

export type ProduceModelKind = "pear" | "apple" | "tomato" | "pepper" | "onion" | "carrot";

type Props = {
  kind: ProduceModelKind;
  reveal?: number;
  fallback: ReactNode;
  deferDesktopOnly?: boolean;
  clickToSlice?: boolean;
};

type CanvasProps = {
  kind: ProduceModelKind;
  reveal: number;
  clickToSlice?: boolean;
  onReady: (ready: boolean) => void;
  onFailure: () => void;
};

type BoundaryProps = {
  children: ReactNode;
  onFailure: () => void;
};

type BoundaryState = { failed: boolean };

class CanvasErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const ProduceModelCanvas = dynamic<CanvasProps>(
  () => import("@/components/ProduceModelCanvas").then((module) => module.ProduceModelCanvas),
  { ssr: false, loading: () => null },
);

function subscribeToDesktop(callback: () => void) {
  const media = window.matchMedia("(min-width: 761px)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getDesktopSnapshot() {
  return window.matchMedia("(min-width: 761px)").matches;
}

export function ProduceModel({ kind, reveal = 100, fallback, deferDesktopOnly = false, clickToSlice = false }: Props) {
  const [started, setStarted] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const isDesktop = useSyncExternalStore(subscribeToDesktop, getDesktopSnapshot, () => false);
  const eligible = !deferDesktopOnly || isDesktop;

  useEffect(() => {
    if (!eligible || failed) return;

    let active = true;
    let timeoutId: number | undefined;
    let idleId: number | undefined;
    const start = () => {
      if (active) setStarted(true);
    };
    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (idleWindow.requestIdleCallback) {
      idleId = idleWindow.requestIdleCallback(start, { timeout: 1200 });
    } else {
      timeoutId = window.setTimeout(start, 250);
    }

    return () => {
      active = false;
      if (idleId !== undefined) idleWindow.cancelIdleCallback?.(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [eligible, failed]);

  const handleReady = useCallback((value: boolean) => setReady(value), []);
  const handleFailure = useCallback(() => {
    setReady(false);
    setFailed(true);
  }, []);

  return (
    <div className="produce-model">
      <div className={`produce-model-fallback${ready && eligible && !failed ? " is-hidden" : ""}`}>
        {fallback}
      </div>
      {started && eligible && !failed && (
        <CanvasErrorBoundary onFailure={handleFailure}>
          <ProduceModelCanvas kind={kind} reveal={reveal} clickToSlice={clickToSlice} onReady={handleReady} onFailure={handleFailure} />
        </CanvasErrorBoundary>
      )}
    </div>
  );
}
