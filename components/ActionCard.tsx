"use client";

import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Action } from "@/lib/actions";
import { useKitchen } from "@/components/KitchenProvider";

const categoryIcon: Record<Action["category"], string> = {
  Shopping: "↗",
  "At home": "⌂",
  "Eating out": "∿",
  Community: "✳",
};

export function ActionCard({ action, compact = false }: { action: Action; compact?: boolean }) {
  const { data, update } = useKitchen();
  const [shareUrl, setShareUrl] = useState("");
  const [shareMessage, setShareMessage] = useState("");
  const saved = data.savedActionIds.includes(action.id);
  const toggle = () => update((current) => ({
    ...current,
    savedActionIds: saved ? current.savedActionIds.filter((id) => id !== action.id) : [...current.savedActionIds, action.id],
  }));
  return <article className={`action-card${compact ? " action-card-compact" : ""}`} id={compact ? undefined : action.id}>
    <div className="action-card-top"><span className="action-number">{action.number} / 06</span><span className="action-icon" aria-hidden="true">{categoryIcon[action.category]}</span></div>
    <div className="action-card-copy"><span className="category-pill">{action.category}</span>{action.purpose === "scraps-handling" && <span className="action-purpose">AFTER THE FACT · SCRAPS HANDLING</span>}<h3>{action.title}</h3><p>{action.short}</p>
      {!compact && <><p className="action-try-when"><b>Try this when:</b> {action.tryWhen}</p><ol className="action-steps">{action.steps.map((step, index) => <li key={step}><span>{String(index + 1).padStart(2, "0")}</span>{step}</li>)}</ol><p className="action-note">{action.note}</p></>}
    </div>
    <div className="action-card-bottom">
      <Link className="card-deep-link" href={`/act#${action.id}`}>Open action <span aria-hidden="true">↗</span></Link>
      {!compact && <button className="share-button" type="button" onClick={async () => {
        const url = `${window.location.origin}/act#${action.id}`;
        setShareUrl(url);
        try {
          if (!navigator.clipboard?.writeText) throw new Error("Clipboard access is unavailable.");
          await navigator.clipboard.writeText(url);
          setShareMessage("Public action link copied. It contains no kitchen data.");
        } catch {
          setShareMessage("Couldn’t copy automatically. Select and copy this public link; it contains no kitchen data.");
        }
      }}>Copy link</button>}
      <button className={`save-button${saved ? " is-saved" : ""}`} type="button" onClick={toggle} aria-pressed={saved}><span aria-hidden="true">{saved ? "✓" : "+"}</span>{saved ? "Saved" : "Save"}</button>
      {shareUrl && <div className="action-share-fallback"><p role="status">{shareMessage}</p><label htmlFor={`share-${action.id}`}>Public link</label><input id={`share-${action.id}`} type="text" readOnly value={shareUrl} onFocus={(event) => event.currentTarget.select()} /></div>}
    </div>
  </article>;
}

export function StorageNotice() {
  const { status, exportData, recoverSavedData } = useKitchen();
  const [confirmReplace, setConfirmReplace] = useState(false);
  if (status === "ready" || status === "loading") return null;
  const damaged = status === "malformed" || status === "unknown-version";
  const blocked = status === "blocked";
  return <div className="storage-notice" role="status">
    <span className="notice-icon" aria-hidden="true">!</span>
    <div><strong>{damaged ? "Saved kitchen data needs attention." : "This browser could not save kitchen data."}</strong><p>{damaged ? "The saved file may be damaged or from a different version. It has not been changed. Export a recovery copy before replacing it; this visit’s list is included too." : "Your entries are available for this visit, but may not stay after you leave. You can still export a copy."}</p></div>
    <div className="notice-actions"><button type="button" className="button button-small button-outline" onClick={exportData}>Export JSON</button>{damaged && <button type="button" className="button button-small button-dark" onClick={() => setConfirmReplace(true)}>Replace saved data</button>}{blocked && <span className="notice-subtle">Storage is unavailable.</span>}</div>
    {confirmReplace && <ConfirmDialog title="Replace the saved kitchen copy?" description="This removes the unreadable or newer-version browser copy and keeps only the list from this visit. Export the recovery copy first if you may need it." confirmLabel="Replace saved data" onConfirm={() => { recoverSavedData(); setConfirmReplace(false); }} onCancel={() => setConfirmReplace(false)} />}
  </div>;
}
