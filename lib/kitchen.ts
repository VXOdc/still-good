export const KITCHEN_KEY = "still-good:kitchen:v1";

export const categories = ["Produce", "Grains", "Protein", "Dairy", "Prepared", "Other"] as const;
export type FoodCategory = (typeof categories)[number];
export type Unit = "g" | "kg" | "count";

export type InventoryItem = {
  id: string;
  name: string;
  category: FoodCategory;
  quantity?: number;
  unit?: Unit;
  targetDate?: string;
  createdAt: string;
};

export type Outcome = {
  id: string;
  kind: "used" | "discarded";
  name: string;
  category: FoodCategory;
  date: string;
  quantity?: number;
  unit?: Unit;
  reason?: string;
  sourceItemId?: string;
};

export type KitchenData = {
  version: 1;
  items: InventoryItem[];
  outcomes: Outcome[];
  savedActionIds: string[];
};

export const emptyKitchen = (): KitchenData => ({ version: 1, items: [], outcomes: [], savedActionIds: [] });

export type LoadResult = {
  data: KitchenData;
  status: "ready" | "malformed" | "unknown-version" | "blocked";
  raw?: string;
};

function isValidCategory(value: unknown): value is FoodCategory {
  return typeof value === "string" && categories.includes(value as FoodCategory);
}

function isValidUnit(value: unknown): value is Unit {
  return value === "g" || value === "kg" || value === "count";
}

export function isValidLocalDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function isKitchenData(value: unknown): value is KitchenData {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<KitchenData>;
  if (data.version !== 1) return false;
  if (!Array.isArray(data.items) || !Array.isArray(data.outcomes) || !Array.isArray(data.savedActionIds)) return false;
  const validAmount = (quantity?: number, unit?: Unit) =>
    quantity === undefined ? unit === undefined : typeof quantity === "number" && Number.isFinite(quantity) && quantity > 0 && !!unit && (unit !== "count" || Number.isInteger(quantity));
  return data.items.every((item) =>
    !!item && typeof item.id === "string" && typeof item.name === "string" && item.name.length <= 80 && isValidCategory(item.category) &&
    typeof item.createdAt === "string" && (item.targetDate === undefined || isValidLocalDate(item.targetDate)) &&
    validAmount(item.quantity, item.unit) && (item.quantity === undefined || isValidUnit(item.unit))
  ) && data.outcomes.every((outcome) =>
    !!outcome && typeof outcome.id === "string" && (outcome.kind === "used" || outcome.kind === "discarded") &&
    typeof outcome.name === "string" && outcome.name.length <= 80 && isValidCategory(outcome.category) && isValidLocalDate(outcome.date) && outcome.date <= localDateString() &&
    validAmount(outcome.quantity, outcome.unit) && (outcome.quantity === undefined || isValidUnit(outcome.unit)) &&
    (outcome.kind !== "discarded" || (typeof outcome.reason === "string" && outcome.reason.trim().length > 0)) &&
    (outcome.reason === undefined || typeof outcome.reason === "string")
  ) && data.savedActionIds.every((id) => typeof id === "string");
}

export function loadKitchen(): LoadResult {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(KITCHEN_KEY);
  } catch {
    return { data: emptyKitchen(), status: "blocked" };
  }
  if (!raw) return { data: emptyKitchen(), status: "ready" };
  let parsed: unknown;
  try { parsed = JSON.parse(raw); } catch { return { data: emptyKitchen(), status: "malformed", raw }; }
  if (parsed && typeof parsed === "object" && "version" in parsed && (parsed as { version?: unknown }).version !== 1) {
    return { data: emptyKitchen(), status: "unknown-version", raw };
  }
  if (!isKitchenData(parsed)) return { data: emptyKitchen(), status: "malformed", raw };
  return { data: parsed, status: "ready" };
}

export function saveKitchen(data: KitchenData): boolean {
  try {
    window.localStorage.setItem(KITCHEN_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function removeKitchen(): boolean {
  try {
    window.localStorage.removeItem(KITCHEN_KEY);
    return true;
  } catch {
    return false;
  }
}

export function localDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatLocalDate(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(new Date(year, month - 1, day));
}

export function weekRange(now = new Date()): { start: string; end: string; label: string } {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
  return {
    start: localDateString(start),
    end: localDateString(end),
    label: `${formatLocalDate(localDateString(start))} – ${formatLocalDate(localDateString(end))}`,
  };
}

export function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function validAmount(quantity?: number, unit?: Unit): boolean {
  if (quantity === undefined) return unit === undefined;
  return Number.isFinite(quantity) && quantity > 0 && !!unit && (unit !== "count" || Number.isInteger(quantity));
}
