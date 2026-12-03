"use client";

import Link from "next/link";
import { FormEvent, startTransition, useCallback, useEffect, useMemo, useState } from "react";
import { actions } from "@/lib/actions";
import { categories, createId, formatLocalDate, InventoryItem, isValidLocalDate, localDateString, Outcome, Unit } from "@/lib/kitchen";
import { useKitchen } from "@/components/KitchenProvider";
import { ActionCard, StorageNotice } from "@/components/ActionCard";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { summarizeWeek, topDiscardReasons } from "@/lib/weekSummary";

type Tab = "use-first" | "waste-log" | "this-week";
type ItemDraft = { name: string; category: string; quantity: string; unit: string; targetDate: string };
type DiscardDraft = { outcomeId?: string; sourceItemId?: string; name: string; category: string; quantity: string; unit: string; date: string; reason: string };
type Confirmation = { title: string; description: string; confirmLabel: string; perform: () => void };
const blankItem: ItemDraft = { name: "", category: "Produce", quantity: "", unit: "", targetDate: "" };

function amountText(quantity?: number, unit?: Unit) {
  if (quantity === undefined || !unit) return "Amount not recorded";
  return `${quantity} ${unit === "count" ? (quantity === 1 ? "item" : "items") : unit}`;
}

function todayLabel() {
  return new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date());
}

export function KitchenPage() {
  const { data, update, status, clearAllData, exportData } = useKitchen();
  const [tab, setTab] = useState<Tab>("use-first");
  const [itemDraft, setItemDraft] = useState<ItemDraft>(blankItem);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [discardDraft, setDiscardDraft] = useState<DiscardDraft | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [week, setWeek] = useState<{ start: string; end: string; label: string } | null>(null);

  useEffect(() => { const currentWeek = weekRange(); startTransition(() => setWeek(currentWeek)); }, []);

  const sortedItems = useMemo(() => [...data.items].sort((a, b) => {
    if (!a.targetDate && b.targetDate) return 1;
    if (a.targetDate && !b.targetDate) return -1;
    if (a.targetDate && b.targetDate && a.targetDate !== b.targetDate) return a.targetDate.localeCompare(b.targetDate);
    return a.createdAt.localeCompare(b.createdAt);
  }), [data.items]);

  const setFormValue = (key: keyof ItemDraft, value: string) => setItemDraft((current) => ({ ...current, [key]: value }));
  const cancelDiscard = useCallback(() => setDiscardDraft(null), []);

  const submitItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = itemDraft.name.trim().slice(0, 80);
    const quantity = itemDraft.quantity.trim() === "" ? undefined : Number(itemDraft.quantity);
    const unit = itemDraft.unit ? itemDraft.unit as Unit : undefined;
    if (!name) { setAnnouncement("Add an item name to continue."); return; }
    if (!categories.includes(itemDraft.category as (typeof categories)[number])) { setAnnouncement("Choose a category."); return; }
    if (itemDraft.targetDate && !isValidLocalDate(itemDraft.targetDate)) { setAnnouncement("Choose a valid target date."); return; }
    if ((quantity === undefined && unit !== undefined) || (quantity !== undefined && (!Number.isFinite(quantity) || quantity <= 0 || !unit || (unit === "count" && !Number.isInteger(quantity))))) {
      setAnnouncement("Enter a positive amount, a matching unit, and a whole number when counting items."); return;
    }
    const existing = editingItemId ? data.items.find((item) => item.id === editingItemId) : undefined;
    const item: InventoryItem = {
      id: existing?.id || createId(), name, category: itemDraft.category as InventoryItem["category"],
      ...(quantity === undefined ? {} : { quantity, unit }),
      ...(itemDraft.targetDate ? { targetDate: itemDraft.targetDate } : {}),
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    update((current) => ({ ...current, items: existing ? current.items.map((entry) => entry.id === existing.id ? item : entry) : [...current.items, item] }));
    setItemDraft(blankItem);
    setEditingItemId(null);
    setAnnouncement(existing ? `${name} updated in Use First.` : `${name} added to Use First.`);
  };

  const editItem = (item: InventoryItem) => {
    setEditingItemId(item.id);
    setItemDraft({ name: item.name, category: item.category, quantity: item.quantity === undefined ? "" : String(item.quantity), unit: item.unit || "", targetDate: item.targetDate || "" });
    document.getElementById("use-first-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const markUsed = (item: InventoryItem) => {
    update((current) => {
      if (!current.items.some((entry) => entry.id === item.id)) return current;
      return {
        ...current,
        items: current.items.filter((entry) => entry.id !== item.id),
        outcomes: [...current.outcomes, { id: createId(), kind: "used", name: item.name, category: item.category, date: localDateString(), ...(item.quantity === undefined ? {} : { quantity: item.quantity, unit: item.unit }), sourceItemId: item.id }],
      };
    });
    setAnnouncement(`${item.name} marked as used. A dated outcome was added and the item was removed from Use First.`);
  };

  const openDiscardForItem = (item: InventoryItem) => setDiscardDraft({ sourceItemId: item.id, name: item.name, category: item.category, quantity: item.quantity === undefined ? "" : String(item.quantity), unit: item.unit || "", date: localDateString(), reason: "" });
  const openNewDiscard = () => setDiscardDraft({ name: "", category: "Produce", quantity: "", unit: "", date: localDateString(), reason: "" });
  const openEditDiscard = (outcome: Outcome) => setDiscardDraft({ outcomeId: outcome.id, sourceItemId: outcome.sourceItemId, name: outcome.name, category: outcome.category, quantity: outcome.quantity === undefined ? "" : String(outcome.quantity), unit: outcome.unit || "", date: outcome.date, reason: outcome.reason || "" });

  const submitDiscard = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!discardDraft) return;
    const name = discardDraft.name.trim().slice(0, 80);
    const reason = discardDraft.reason.trim();
    const quantity = discardDraft.quantity.trim() === "" ? undefined : Number(discardDraft.quantity);
    const unit = discardDraft.unit ? discardDraft.unit as Unit : undefined;
    const today = localDateString();
    if (!name) { setAnnouncement("Add an item name to continue."); return; }
    if (!categories.includes(discardDraft.category as (typeof categories)[number])) { setAnnouncement("Choose a category."); return; }
    if (!isValidLocalDate(discardDraft.date) || discardDraft.date > today) { setAnnouncement("Choose a valid date that is today or earlier."); return; }
    if (!reason) { setAnnouncement("Choose why the item was discarded."); return; }
    if ((quantity === undefined && unit !== undefined) || (quantity !== undefined && (!Number.isFinite(quantity) || quantity <= 0 || !unit || (unit === "count" && !Number.isInteger(quantity))))) { setAnnouncement("Enter a positive amount, a matching unit, and a whole number when counting items."); return; }
    const outcome: Outcome = { id: discardDraft.outcomeId || createId(), kind: "discarded", name, category: discardDraft.category as Outcome["category"], date: discardDraft.date, reason, ...(quantity === undefined ? {} : { quantity, unit }), ...(discardDraft.sourceItemId ? { sourceItemId: discardDraft.sourceItemId } : {}) };
    update((current) => {
      if (discardDraft.sourceItemId && !current.items.some((item) => item.id === discardDraft.sourceItemId)) return current;
      return {
        ...current,
        items: discardDraft.sourceItemId ? current.items.filter((item) => item.id !== discardDraft.sourceItemId) : current.items,
        outcomes: discardDraft.outcomeId ? current.outcomes.map((entry) => entry.id === discardDraft.outcomeId ? outcome : entry) : [...current.outcomes, outcome],
      };
    });
    const message = discardDraft.outcomeId ? `${name} waste log updated. The Use First list was not changed.` : `${name} discard recorded for ${formatLocalDate(discardDraft.date)}.`;
    setDiscardDraft(null);
    setAnnouncement(message);
    if (!discardDraft.outcomeId) setTab("waste-log");
  };

  const removeItem = (item: InventoryItem) => {
    setConfirmation({
      title: `Remove ${item.name}?`,
      description: "This deletes the item from Use First without creating a used or discarded outcome.",
      confirmLabel: "Remove item",
      perform: () => {
        update((current) => ({ ...current, items: current.items.filter((entry) => entry.id !== item.id) }));
        setAnnouncement(`${item.name} removed. No outcome was created.`);
      },
    });
  };

  const deleteOutcome = (outcome: Outcome) => {
    setConfirmation({
      title: `Delete ${outcome.name}'s record?`,
      description: `This removes the ${outcome.kind === "discarded" ? "discard" : "used item"} record. The Use First list will not change.`,
      confirmLabel: "Delete record",
      perform: () => {
        update((current) => ({ ...current, outcomes: current.outcomes.filter((entry) => entry.id !== outcome.id) }));
        setAnnouncement(`${outcome.name} record deleted. The Use First list was not changed.`);
      },
    });
  };

  const removeSavedAction = (actionId: string) => {
    update((current) => ({ ...current, savedActionIds: current.savedActionIds.filter((id) => id !== actionId) }));
    const title = actions.find((action) => action.id === actionId)?.title || "Saved action";
    setAnnouncement(`${title} removed from saved actions.`);
  };

  const filteredOutcomes = useMemo(() => data.outcomes.filter((outcome) => outcome.kind === "discarded").sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)), [data.outcomes]);
  const weekOutcomes = useMemo(() => week ? data.outcomes.filter((outcome) => outcome.date >= week.start && outcome.date <= week.end) : [], [data.outcomes, week]);
  const discarded = weekOutcomes.filter((outcome) => outcome.kind === "discarded");
  const summary = useMemo(() => week ? summarizeWeek(data.outcomes, week.start, week.end) : { discardedCount: 0, massGrams: 0, countedUnits: 0, withoutAmount: 0, usedEvents: 0 }, [data.outcomes, week]);
  const topReasons = useMemo(() => topDiscardReasons(weekOutcomes), [weekOutcomes]);
  const discardReasons = [...new Set(discarded.map((outcome) => outcome.reason).filter(Boolean))];
  const saved = data.savedActionIds.map((id) => actions.find((action) => action.id === id)).filter((action) => action !== undefined);
  const upcomingTargets = week ? sortedItems.filter((item) => item.targetDate && item.targetDate >= localDateString() && item.targetDate <= week.end).length : 0;
  const undatedItems = sortedItems.filter((item) => !item.targetDate).length;

  return <section className="kitchen-page page-wrap" aria-labelledby="kitchen-title">
    <div className="kitchen-topline"><span className="eyebrow"><span className="eyebrow-mark" /> A PRIVATE CORNER</span><span className="section-index">STILL GOOD / 04</span></div>
    <div className="kitchen-heading"><div><h1 id="kitchen-title">My <em>Kitchen.</em></h1><p>A small list, a clear note and a week you can learn from. Start with an empty page.</p></div><div className="kitchen-date-note"><span>TODAY</span><b>{todayLabel()}</b></div></div>
    <div className="kitchen-privacy"><span aria-hidden="true">✳</span><p><b>Private by design.</b> Your kitchen data stays in this browser. There is no sign-in or upload. Clearing this site’s browser data also removes your entries.</p><span className="privacy-status">{status === "ready" ? "SAVED IN THIS BROWSER" : status === "loading" ? "CHECKING THIS BROWSER" : status === "blocked" ? "THIS VISIT ONLY" : "SAVED COPY NEEDS ATTENTION"}</span></div>
    {sortedItems.length === 0 ? <p className="kitchen-next-step"><b>Next step:</b> Add one item you would like to keep in view, or start with any of the practical ideas on <Link href="/act">Take Action</Link>.</p> : upcomingTargets > 0 ? <p className="kitchen-next-step"><b>Planning note:</b> {upcomingTargets} {upcomingTargets === 1 ? "item has" : "items have"} a personal reminder this week. A target date is not a safety assessment.</p> : undatedItems > 1 ? <p className="kitchen-next-step"><b>Planning note:</b> {undatedItems} items have no target date. Add a personal reminder only if it would be useful.</p> : null}
    <StorageNotice />
    <div className="kitchen-tabs" role="group" aria-label="My Kitchen sections">
      <button type="button" aria-pressed={tab === "use-first"} onClick={() => setTab("use-first")}><span>01</span> Use First</button>
      <button type="button" aria-pressed={tab === "waste-log"} onClick={() => setTab("waste-log")}><span>02</span> Waste Log</button>
      <button type="button" aria-pressed={tab === "this-week"} onClick={() => setTab("this-week")}><span>03</span> This Week</button>
    </div>
    <p className="visually-hidden" aria-live="polite">{announcement}</p>

    {tab === "use-first" && <section className="kitchen-tab-panel" aria-labelledby="use-first-heading">
      <div className="kitchen-panel-header"><div><span className="eyebrow"><span className="eyebrow-mark" /> LIST / 01</span><h2 id="use-first-heading">Use <em>First.</em></h2><p>Keep something visible for the next time you plan. Target dates are personal reminders, not safety guidance.</p></div><span className="item-count">{String(data.items.length).padStart(2, "0")} ITEMS</span></div>
      <div className="kitchen-content-grid">
        <div className="kitchen-list-column">
          <div className="list-section-heading"><span>IN YOUR LIST</span><span>EARLIEST TARGET FIRST</span></div>
          {status === "loading" ? <div className="empty-state"><span className="empty-doodle">···</span><p>Opening your private kitchen…</p></div> : sortedItems.length === 0 ? <div className="empty-state"><span className="empty-doodle">＋</span><h3>Your Use First spot is empty.</h3><p>Add one thing you’d like to keep in view. No sample entries are added for you.</p><button type="button" className="text-link" onClick={() => document.getElementById("item-name")?.focus()}>Add your first item <span aria-hidden="true">↓</span></button></div> : <div className="inventory-list">{sortedItems.map((item, index) => {
            const passed = !!item.targetDate && item.targetDate < localDateString();
            return <article className="inventory-item" key={item.id}><div className="inventory-position">{String(index + 1).padStart(2, "0")}</div><div className="inventory-main"><div className="inventory-item-meta"><span className="category-pill">{item.category}</span>{item.targetDate && <span className={`target-date${passed ? " is-passed" : ""}`}>{passed ? "Target passed · " : "Target · "}{formatLocalDate(item.targetDate)}</span>}</div><h3>{item.name}</h3><p>{amountText(item.quantity, item.unit)}</p></div><div className="inventory-actions"><button type="button" onClick={() => markUsed(item)}>Used</button><button type="button" onClick={() => openDiscardForItem(item)}>Discarded</button><button type="button" className="icon-action" aria-label={`Edit ${item.name}`} onClick={() => editItem(item)}>Edit</button><button type="button" className="icon-action remove-action" aria-label={`Remove ${item.name} without recording an outcome`} onClick={() => removeItem(item)}>Remove</button></div></article>;
          })}</div>}
          <p className="kitchen-method-note">Used and discarded save one whole-item outcome. Remove deletes the list item without recording one.</p>
        </div>
        <div className="item-form-card" id="use-first-form"><div className="form-card-top"><span>{editingItemId ? "EDIT A NOTE" : "ADD A NOTE"}</span><span aria-hidden="true">↙</span></div><h3>{editingItemId ? "Update this item." : "Put it in view."}</h3><form onSubmit={submitItem}>
          <label htmlFor="item-name">Item name <span>required</span></label><input id="item-name" type="text" maxLength={80} value={itemDraft.name} onChange={(event) => setFormValue("name", event.target.value)} placeholder="e.g. spinach" required />
          <label htmlFor="item-category">Category</label><select id="item-category" value={itemDraft.category} onChange={(event) => setFormValue("category", event.target.value)}>{categories.map((category) => <option key={category}>{category}</option>)}</select>
          <div className="form-two-cols"><div><label htmlFor="item-quantity">Amount <span>optional</span></label><input id="item-quantity" type="number" min="0.01" step="any" value={itemDraft.quantity} onChange={(event) => setFormValue("quantity", event.target.value)} placeholder="—" /></div><div><label htmlFor="item-unit">Unit</label><select id="item-unit" value={itemDraft.unit} onChange={(event) => setFormValue("unit", event.target.value)}><option value="">Choose…</option><option value="g">g</option><option value="kg">kg</option><option value="count">count</option></select></div></div>
          <label htmlFor="item-target-date">Target date <span>optional reminder</span></label><input id="item-target-date" type="date" value={itemDraft.targetDate} onChange={(event) => setFormValue("targetDate", event.target.value)} />
          <p className="input-hint">A target date is a personal reminder. It does not say whether food is safe to eat.</p>
          <div className="form-actions"><button className="button button-dark" type="submit">{editingItemId ? "Save changes" : "Add to Use First"} <span aria-hidden="true">↗</span></button>{editingItemId && <button type="button" className="cancel-button" onClick={() => { setEditingItemId(null); setItemDraft(blankItem); }}>Cancel edit</button>}</div>
        </form></div>
      </div>
      <SavedActions actions={saved} removeAction={removeSavedAction} />
    </section>}

    {tab === "waste-log" && <section className="kitchen-tab-panel" aria-labelledby="waste-log-heading">
      <div className="kitchen-panel-header"><div><span className="eyebrow"><span className="eyebrow-mark" /> RECORD / 02</span><h2 id="waste-log-heading">Waste <em>Log.</em></h2><p>Make a dated note about a discard. Editing this log changes the history only, not the Use First list.</p></div><button type="button" className="button button-dark" onClick={openNewDiscard}>Add a discard <span aria-hidden="true">＋</span></button></div>
      {filteredOutcomes.length === 0 ? <div className="empty-state empty-state-wide"><span className="empty-doodle">○</span><h3>No discarded items recorded.</h3><p>When you have something to note, add a discard with a date and reason. Used outcomes are counted in This Week.</p><button type="button" className="button button-outline" onClick={openNewDiscard}>Add a discard <span aria-hidden="true">↗</span></button></div> : <div className="log-list">{filteredOutcomes.map((outcome) => <article className="log-row" key={outcome.id}><div className="log-kind discarded">DISCARDED</div><div className="log-main"><span className="category-pill">{outcome.category}</span><h3>{outcome.name}</h3><p>{formatLocalDate(outcome.date)} · {amountText(outcome.quantity, outcome.unit)}{outcome.reason ? ` · ${outcome.reason}` : ""}</p></div><div className="log-actions"><button type="button" onClick={() => openEditDiscard(outcome)}>Edit</button><button type="button" className="remove-action" onClick={() => deleteOutcome(outcome)}>Delete</button></div></article>)}</div>}
      <div className="log-note">A recorded discard is a personal note. It does not change the Use First list unless it came from a discard action there.</div>
    </section>}

    {tab === "this-week" && <section className="kitchen-tab-panel" aria-labelledby="this-week-heading">
      <div className="kitchen-panel-header"><div><span className="eyebrow"><span className="eyebrow-mark" /> A LOOK BACK / 03</span><h2 id="this-week-heading">This <em>Week.</em></h2><p>Monday to Sunday on this device. Only outcomes dated in this week appear here.</p></div><span className="week-range">{week?.label || "Loading dates…"}</span></div>
      <div className="week-summary-grid">
        <div className="week-stat week-stat-wide"><span>DISCARDED MASS</span><strong>{summary.massGrams > 0 ? `${Number.isInteger(summary.massGrams) ? summary.massGrams : Number(summary.massGrams.toFixed(2))} g` : "No weights logged."}</strong><small>Amounts recorded in g and kg, shown together in grams.</small></div>
        <div className="week-stat"><span>COUNTED UNITS</span><strong>{summary.countedUnits > 0 ? `${summary.countedUnits} ${summary.countedUnits === 1 ? "unit" : "units"}` : "—"}</strong><small>Kept separate from weight.</small></div>
        <div className="week-stat"><span>WITHOUT AMOUNT</span><strong>{summary.withoutAmount}</strong><small>Discard records with no quantity.</small></div>
        <div className="week-stat"><span>USED EVENTS</span><strong>{summary.usedEvents}</strong><small>Recorded outcomes, not “food saved.”</small></div>
        <div className="week-stat"><span>SAVED ACTIONS</span><strong>{saved.length}</strong><small>Ideas kept for later.</small></div>
      </div>
      <div className="week-details-grid"><div className="week-detail-card"><span className="eyebrow"><span className="eyebrow-mark" /> WHAT THIS COUNTS</span><h3>{discarded.length ? "A small record of this week." : "No discards logged this week."}</h3><p>{discarded.length ? `${discarded.length} discarded record${discarded.length === 1 ? "" : "s"}${discardReasons.length ? ` · reasons noted: ${discardReasons.join(", ")}` : ""}.` : "There are no discard entries for this week. A missing entry is not evidence that no food was wasted."}</p><p>Unlogged amounts stay unknown. Counted items stay separate from measured weight. This is not a live estimate or a measurement of food saved.</p>{topReasons.length > 0 && <div className="week-reflection"><h4>Most logged reason{topReasons.length > 1 ? "s" : ""}</h4><p>{topReasons.map((entry) => `${entry.reason} (${entry.count})`).join(" · ")}</p>{topReasons.map((entry) => { const suggestion = actions.find((action) => action.id === entry.actionId); return suggestion ? <div className="week-reflection-suggestion" key={entry.reason}><p>For “{entry.reason}”</p><ActionCard action={suggestion} compact /></div> : null; })}</div>}<Link href="/sources#measuring-two-different-things" className="text-link">Why these numbers stay separate <span aria-hidden="true">↗</span></Link></div><div className="week-detail-card week-data-card"><span className="eyebrow"><span className="eyebrow-mark" /> YOUR DATA, YOUR CHOICE</span><h3>Export or clear.</h3><p>Download a copy of your kitchen data, or clear these records from this browser.</p><div className="data-controls"><button className="button button-outline" type="button" onClick={exportData}>Export JSON <span aria-hidden="true">↓</span></button><button className="button button-danger" type="button" onClick={() => setConfirmation({ title: "Clear all My Kitchen data?", description: "This permanently removes your Use First items, outcome records and saved actions from this browser. The separate Motion effects preference will stay unchanged.", confirmLabel: "Clear kitchen data", perform: () => { const ok = clearAllData(); setAnnouncement(ok ? "Kitchen data cleared from this browser." : "Kitchen data was cleared for this visit, but browser storage could not be updated."); } })}>Clear kitchen data</button></div></div></div>
      <div className="week-reason-footnote">Categories: {categories.join(" · ")}. Calendar dates use your device’s local date.</div>
    </section>}

    <div className="kitchen-bottom-note"><span>YOUR NOTES STAY HERE.</span><span>NO ACCOUNT · LOCAL BROWSER STORAGE · JSON EXPORT</span><Link href="/sources#food-date-labels">Food date label guidance <span aria-hidden="true">↗</span></Link></div>

    {discardDraft && <DiscardDialog draft={discardDraft} setDraft={setDiscardDraft} onSubmit={submitDiscard} onCancel={cancelDiscard} />}
    {confirmation && <ConfirmDialog title={confirmation.title} description={confirmation.description} confirmLabel={confirmation.confirmLabel} onConfirm={() => { const perform = confirmation.perform; setConfirmation(null); perform(); }} onCancel={() => setConfirmation(null)} />}
  </section>;
}

function SavedActions({ actions: savedActions, removeAction }: { actions: Array<(typeof actions)[number]>; removeAction: (id: string) => void }) {
  return <section className="saved-actions-panel" aria-labelledby="saved-actions-title"><div className="saved-actions-heading"><div><span className="eyebrow"><span className="eyebrow-mark" /> A SMALL PLAN / SAVED</span><h3 id="saved-actions-title">Good ideas<br /><em>for later.</em></h3></div><Link className="text-link" href="/act">Find an action <span aria-hidden="true">↗</span></Link></div>{savedActions.length === 0 ? <div className="saved-empty"><span>＋</span><p>When you save an action, it will show up here.</p><Link href="/act">Explore the six ideas <span aria-hidden="true">↗</span></Link></div> : <div className="saved-action-list">{savedActions.map((action) => <div className="saved-action-row" key={action.id}><span>{action.number}</span><b>{action.title}</b><Link href={`/act#${action.id}`}>Open <span aria-hidden="true">↗</span></Link><button type="button" aria-label={`Remove ${action.title} from saved actions`} onClick={() => removeAction(action.id)}>Remove</button></div>)}</div>}</section>;
}

function DiscardDialog({ draft, setDraft, onSubmit, onCancel }: { draft: DiscardDraft; setDraft: (next: DiscardDraft | null) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void; onCancel: () => void }) {
  const today = localDateString();
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") onCancel(); };
    window.addEventListener("keydown", closeOnEscape);
    document.getElementById("discard-name")?.focus();
    return () => { window.removeEventListener("keydown", closeOnEscape); if (previous?.isConnected) previous.focus(); };
  }, [onCancel]);
  const change = (key: keyof DiscardDraft, value: string) => setDraft({ ...draft, [key]: value });
  return <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}><div className="discard-dialog" role="dialog" aria-modal="true" aria-labelledby="discard-title" aria-describedby="discard-description" onKeyDown={(event) => { if (event.key !== "Tab") return; const focusables = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("button, input, select, textarea, a[href], [tabindex]:not([tabindex='-1'])")); if (!focusables.length) return; const first = focusables[0]; const last = focusables[focusables.length - 1]; if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); } }}><div className="form-card-top"><span>{draft.outcomeId ? "CORRECT A RECORD" : "ADD A RECORD"}</span><button type="button" className="dialog-close" onClick={onCancel} aria-label="Close dialog">×</button></div><h2 id="discard-title">{draft.outcomeId ? "Edit discard." : "Log a discard."}</h2><p id="discard-description">A dated note for your own record. This does not decide whether food is safe to eat.</p><form onSubmit={onSubmit}>
      <label htmlFor="discard-name">Item name <span>required</span></label><input autoComplete="off" id="discard-name" maxLength={80} value={draft.name} onChange={(event) => change("name", event.target.value)} placeholder="e.g. spinach" required />
      <label htmlFor="discard-category">Category</label><select id="discard-category" value={draft.category} onChange={(event) => change("category", event.target.value)}>{categories.map((category) => <option key={category}>{category}</option>)}</select>
      <div className="form-two-cols"><div><label htmlFor="discard-date">Date <span>required</span></label><input id="discard-date" type="date" max={today} value={draft.date} onChange={(event) => change("date", event.target.value)} required /></div><div><label htmlFor="discard-reason">Reason <span>required</span></label><select id="discard-reason" value={draft.reason} onChange={(event) => change("reason", event.target.value)} required><option value="">Choose…</option><option>Changed plans</option><option>Forgotten</option><option>Bought too much</option><option>Prepared too much</option><option>Storage</option><option>Other</option></select></div></div>
      <div className="form-two-cols"><div><label htmlFor="discard-quantity">Amount <span>optional</span></label><input id="discard-quantity" type="number" min="0.01" step="any" value={draft.quantity} onChange={(event) => change("quantity", event.target.value)} placeholder="—" /></div><div><label htmlFor="discard-unit">Unit</label><select id="discard-unit" value={draft.unit} onChange={(event) => change("unit", event.target.value)}><option value="">Choose…</option><option value="g">g</option><option value="kg">kg</option><option value="count">count</option></select></div></div>
      <p className="input-hint">Counts must be whole numbers. Amounts with no unit are not saved.</p><div className="form-actions"><button className="button button-dark" type="submit">{draft.outcomeId ? "Save correction" : "Save discard"} <span aria-hidden="true">↗</span></button><button className="cancel-button" type="button" onClick={onCancel}>Cancel</button></div>
    </form></div></div>;
}

function weekRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  const startText = localDateString(start);
  const endText = localDateString(end);
  return { start: startText, end: endText, label: `${formatLocalDate(startText)} – ${formatLocalDate(endText)}` };
}
