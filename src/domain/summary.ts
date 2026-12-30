import { maxQuantityOf, quantityOf, skuOf, skusOf } from './selection';
import type { Catalog, Price, Product, ReviewGroup, Selection } from './types';

export interface ReviewLine {
  sku: string;
  product: Product;
  variantId?: string;
  /** Set only when the color is needed to tell lines apart. */
  variantLabel?: string;
  image: string;
  quantity: number;
  maxQuantity: number;
  /** Line price: unit price multiplied by quantity. */
  price: Price;
}

export interface ReviewSection extends ReviewGroup {
  lines: ReviewLine[];
}

export interface Totals {
  total: number;
  compareAt: number;
  savings: number;
  monthly: number;
}

/** Number of distinct products chosen in a step, however many colors or units. */
export function countSelected(catalog: Catalog, selection: Selection, stepId: string): number {
  return catalog.products.filter(
    (product) => product.stepId === stepId && isSelected(product, selection),
  ).length;
}

export function isSelected(product: Product, selection: Selection): boolean {
  return skusOf(product).some((sku) => quantityOf(selection, sku) > 0);
}

export function getReviewSections(catalog: Catalog, selection: Selection): ReviewSection[] {
  return catalog.reviewGroups
    .map((group) => ({
      ...group,
      lines: catalog.products
        .filter((product) => product.reviewGroupId === group.id)
        .flatMap((product) => linesFor(product, selection)),
    }))
    .filter((section) => section.lines.length > 0);
}

export function getTotals(catalog: Catalog, sections: ReviewSection[]): Totals {
  const prices = sections.flatMap((section) => section.lines.map((line) => line.price));
  const total = prices.reduce((sum, price) => sum + price.amount, 0);
  const compareAt = prices.reduce((sum, price) => sum + (price.compareAt ?? price.amount), 0);
  return {
    total,
    compareAt,
    savings: compareAt - total,
    monthly: Math.round(total * catalog.financing.monthlyFactor),
  };
}

function linesFor(product: Product, selection: Selection): ReviewLine[] {
  const shared = { product, maxQuantity: maxQuantityOf(product) };
  const baseImage = product.thumbnail ?? product.image;

  if (!product.variants) {
    const quantity = quantityOf(selection, product.id);
    if (quantity === 0) return [];
    return [
      {
        ...shared,
        sku: product.id,
        image: baseImage,
        quantity,
        price: multiply(product.price, quantity),
      },
    ];
  }

  const chosen = product.variants
    .map((variant) => ({ variant, sku: skuOf(product.id, variant.id) }))
    .map((entry) => ({ ...entry, quantity: quantityOf(selection, entry.sku) }))
    .filter((entry) => entry.quantity > 0);
  const defaultId = product.variants[0]?.id;
  const onlyDefault = chosen.length === 1 && chosen[0]?.variant.id === defaultId;

  return chosen.map(({ variant, sku, quantity }) => ({
    ...shared,
    sku,
    variantId: variant.id,
    variantLabel: onlyDefault ? undefined : variant.label,
    image: variant.id === defaultId ? baseImage : (variant.image ?? variant.swatch),
    quantity,
    price: multiply(product.price, quantity),
  }));
}

function multiply(price: Price, quantity: number): Price {
  return {
    ...price,
    amount: price.amount * quantity,
    compareAt: price.compareAt === undefined ? undefined : price.compareAt * quantity,
  };
}
