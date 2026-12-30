import { maxQuantityOf, quantityOf, skusOf } from './selection';
import type { Catalog, Selection } from './types';

const STORAGE_KEY = 'bundle-builder:saved-system';
const VERSION = 1;

/** Returns false when the browser refuses to store it (private mode, quota). */
export function saveSelection(selection: Selection): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, selection }));
    return true;
  } catch {
    return false;
  }
}

/** The saved system, or null when there is none that can be used. */
export function loadSelection(catalog: Catalog): Selection | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (!isRecord(saved) || saved.version !== VERSION || !isRecord(saved.selection)) return null;
    const { quantities, activeVariants } = saved.selection;
    if (!isRecord(quantities) || !isRecord(activeVariants)) return null;
    return reconcile(catalog, quantities, activeVariants);
  } catch {
    return null;
  }
}

/** Keeps only what the current catalog still offers, within its limits. */
function reconcile(
  catalog: Catalog,
  quantities: Record<string, unknown>,
  activeVariants: Record<string, unknown>,
): Selection {
  const result: Selection = { quantities: {}, activeVariants: {} };
  for (const product of catalog.products) {
    for (const sku of skusOf(product)) {
      const saved = quantities[sku];
      const isValid = Number.isInteger(saved) && (saved as number) >= 0;
      result.quantities[sku] = product.locked
        ? quantityOf(catalog.seed, sku)
        : Math.min(isValid ? (saved as number) : 0, maxQuantityOf(product));
    }
    const active = product.variants?.find((variant) => variant.id === activeVariants[product.id]);
    if (active) result.activeVariants[product.id] = active.id;
  }
  return result;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
