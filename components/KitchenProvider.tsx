"use client";

import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { emptyKitchen, KitchenData, loadKitchen, removeKitchen, saveKitchen } from "@/lib/kitchen";

type KitchenContextValue = {
  data: KitchenData;
  update: (updater: (current: KitchenData) => KitchenData) => void;
  status: "loading" | "ready" | "malformed" | "unknown-version" | "blocked";
  recoverSavedData: () => boolean;
  clearAllData: () => boolean;
  exportData: () => void;
};

const KitchenContext = createContext<KitchenContextValue | null>(null);

export function KitchenProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<KitchenData>(emptyKitchen);
  const [status, setStatus] = useState<KitchenContextValue["status"]>("loading");
  const [savedCopyRaw, setSavedCopyRaw] = useState<string | null>(null);
  const skipPersistOnce = useRef(false);

  useEffect(() => {
    const result = loadKitchen();
    startTransition(() => {
      setData(result.data);
      setStatus(result.status);
      setSavedCopyRaw(result.raw ?? null);
    });
  }, []);

  useEffect(() => {
    if (status !== "ready") return;
    if (skipPersistOnce.current) { skipPersistOnce.current = false; return; }
    if (!saveKitchen(data)) startTransition(() => setStatus("blocked"));
  }, [data, status]);

  const update = useCallback((updater: (current: KitchenData) => KitchenData) => {
    setData((current) => updater(current));
  }, []);

  const recoverSavedData = useCallback(() => {
    const removed = removeKitchen();
    if (removed) { setSavedCopyRaw(null); setStatus("ready"); }
    else setStatus("blocked");
    return removed;
  }, []);

  const clearAllData = useCallback(() => {
    const removed = removeKitchen();
    setData(emptyKitchen());
    setSavedCopyRaw(null);
    if (removed) skipPersistOnce.current = true;
    setStatus(removed ? "ready" : "blocked");
    return removed;
  }, []);

  const exportData = useCallback(() => {
    const exportValue = savedCopyRaw !== null && (status === "malformed" || status === "unknown-version")
      ? { exportType: "still-good-recovery-copy", savedCopyRaw, currentVisit: data }
      : data;
    const blob = new Blob([JSON.stringify(exportValue, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `still-good-kitchen-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [data, savedCopyRaw, status]);

  const value = useMemo(() => ({ data, update, status, recoverSavedData, clearAllData, exportData }), [data, update, status, recoverSavedData, clearAllData, exportData]);
  return <KitchenContext.Provider value={value}>{children}</KitchenContext.Provider>;
}

export function useKitchen() {
  const context = useContext(KitchenContext);
  if (!context) throw new Error("useKitchen must be used within KitchenProvider");
  return context;
}
