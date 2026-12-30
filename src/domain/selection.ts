import type { Catalog, Product, Selection } from './types';

export const DEFAULT_MAX_QUANTITY = 99;

export type SelectionAction =
  | { type: 'selectVariant'; productId: string; variantId: string }
  | { type: 'changeQuantity'; productId: string; variantId?: string; delta: number };

/** Every variant is tracked as its own SKU, so colors never share a count. */
export function skuOf(productId: string, variantId?: string): string {
  return variantId ? `${productId}:${variantId}` : productId;
}

export function skusOf(product: Product): string[] {
  return product.variants
    ? product.variants.map((variant) => skuOf(product.id, variant.id))
    : [skuOf(product.id)];
}

export function quantityOf(selection: Selection, sku: string): number {
  return selection.quantities[sku] ?? 0;
}

export function maxQuantityOf(product: Product): number {
  return product.maxQuantity ?? DEFAULT_MAX_QUANTITY;
}

/** The variant a card's stepper edits: the chosen chip, or the first one. */
export function activeVariantIdOf(product: Product, selection: Selection): string | undefined {
  return selection.activeVariants[product.id] ?? product.variants?.[0]?.id;
}

export function createSelectionReducer(catalog: Catalog) {
  const products = new Map(catalog.products.map((product) => [product.id, product]));

  return function reduce(state: Selection, action: SelectionAction): Selection {
    const product = products.get(action.productId);
    if (!product) return state;

    switch (action.type) {
      case 'selectVariant':
        return {
          ...state,
          activeVariants: { ...state.activeVariants, [product.id]: action.variantId },
        };

      case 'changeQuantity': {
        const sku = skuOf(product.id, action.variantId);
        const current = quantityOf(state, sku);
        const next = Math.min(Math.max(current + action.delta, 0), maxQuantityOf(product));
        if (product.locked || next === current) return state;

        const needsActiveVariant = action.variantId && !state.activeVariants[product.id];
        return {
          quantities: { ...state.quantities, [sku]: next },
          activeVariants: needsActiveVariant
            ? { ...state.activeVariants, [product.id]: action.variantId! }
            : state.activeVariants,
        };
      }
    }
  };
}
