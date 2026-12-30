/** All money is in integer cents. */
export interface Price {
  amount: number;
  compareAt?: number;
  /** Billing period for recurring prices, e.g. "mo". */
  per?: string;
}

export interface Variant {
  id: string;
  label: string;
  swatch: string;
  /** Large photo for the card and review line. Falls back to the swatch. */
  image?: string;
}

export interface Product {
  id: string;
  stepId: string;
  reviewGroupId: string;
  name: string;
  /** Trailing part of the name shown in the accent color. */
  nameAccent?: string;
  description?: string;
  learnMoreUrl?: string;
  badge?: string;
  image: string;
  /** Review-panel image, when it differs from the card image. */
  thumbnail?: string;
  /** Unit price shown on the product card. */
  price: Price;
  /** Unit price charged in the review panel, when it differs from the card. */
  bundlePrice?: Price;
  variants?: Variant[];
  maxQuantity?: number;
  /** Quantity is fixed at its seeded value. */
  locked?: boolean;
  /** "plan" lines show the logo and name without a stepper. */
  reviewLayout?: 'plan';
}

export interface Step {
  id: string;
  title: string;
  icon: string;
}

export interface ReviewGroup {
  id: string;
  label: string;
}

export interface Selection {
  /** Quantity per SKU; see `skuOf`. Missing means zero. */
  quantities: Record<string, number>;
  /** The color chip chosen on each card. Missing means none chosen yet. */
  activeVariants: Record<string, string>;
}

export interface Catalog {
  steps: Step[];
  reviewGroups: ReviewGroup[];
  products: Product[];
  shipping: { label: string; image: string; price: Price };
  financing: { monthlyFactor: number };
  seed: Selection;
}
