import { beforeEach, describe, expect, it, vi } from 'vitest';
import { catalog } from '../test/catalog';
import { activeVariantIdOf, createSelectionReducer, type SelectionAction } from './selection';
import { loadSelection, saveSelection } from './storage';
import { countSelected, getReviewSections, getTotals } from './summary';
import type { Selection } from './types';

const reduce = createSelectionReducer(catalog);
const run = (actions: SelectionAction[], from: Selection = catalog.seed) =>
  actions.reduce(reduce, from);
const lines = (selection: Selection) =>
  getReviewSections(catalog, selection).flatMap((section) => section.lines);
const product = (id: string) => catalog.products.find((item) => item.id === id)!;

describe('seeded system', () => {
  it('adds up to the totals in the design', () => {
    const totals = getTotals(catalog, getReviewSections(catalog, catalog.seed));
    expect(totals).toEqual({ total: 18789, compareAt: 23881, savings: 5092, monthly: 1919 });
  });

  it('matches the design counts and groups', () => {
    const counts = catalog.steps.map((step) => countSelected(catalog, catalog.seed, step.id));
    expect(counts).toEqual([2, 1, 2, 1]);
    const labels = getReviewSections(catalog, catalog.seed).map((section) => section.label);
    expect(labels).toEqual(['Cameras', 'Sensors', 'Accessories', 'Plan']);
  });
});

describe('variants', () => {
  const twoWhiteThenBlack = run([
    { type: 'changeQuantity', productId: 'cam-floodlight-v2', variantId: 'white', delta: 2 },
    { type: 'selectVariant', productId: 'cam-floodlight-v2', variantId: 'black' },
  ]);

  it('keeps one color in the review after switching to another', () => {
    expect(activeVariantIdOf(product('cam-floodlight-v2'), twoWhiteThenBlack)).toBe('black');
    expect(twoWhiteThenBlack.quantities['cam-floodlight-v2:black']).toBeUndefined();
    const line = lines(twoWhiteThenBlack).find((item) => item.sku === 'cam-floodlight-v2:white');
    expect(line?.quantity).toBe(2);
  });

  it('counts two colors as one product but lists both, labelled', () => {
    const both = run(
      [{ type: 'changeQuantity', productId: 'cam-floodlight-v2', variantId: 'black', delta: 1 }],
      twoWhiteThenBlack,
    );
    expect(countSelected(catalog, both, 'cameras')).toBe(3);
    const labels = lines(both)
      .filter((item) => item.product.id === 'cam-floodlight-v2')
      .map((item) => item.variantLabel);
    expect(labels).toEqual(['White', 'Black']);
  });
});

describe('quantity limits', () => {
  it('never goes below zero, above the maximum, or changes a locked product', () => {
    const next = run([
      { type: 'changeQuantity', productId: 'cam-v4', variantId: 'white', delta: -5 },
      { type: 'changeQuantity', productId: 'cam-unlimited', delta: 1 },
      { type: 'changeQuantity', productId: 'sense-hub', delta: -1 },
    ]);
    expect(next.quantities).toMatchObject({
      'cam-v4:white': 0,
      'cam-unlimited': 1,
      'sense-hub': 1,
    });
  });
});

describe('saved systems', () => {
  beforeEach(() => localStorage.clear());
  const store = (value: string) => localStorage.setItem('bundle-builder:saved-system', value);

  it('restores quantities and chosen colors', () => {
    const changed = run([
      { type: 'changeQuantity', productId: 'cam-v4', variantId: 'black', delta: 3 },
      { type: 'selectVariant', productId: 'cam-v4', variantId: 'grey' },
      { type: 'changeQuantity', productId: 'microsd-256', delta: -2 },
    ]);
    expect(saveSelection(changed)).toBe(true);
    const restored = loadSelection(catalog)!;
    expect(lines(restored)).toEqual(lines(changed));
    expect(restored.activeVariants).toEqual(changed.activeVariants);
  });

  it.each(['not json', 'null', '{"version":99}', '{"version":1,"selection":{"quantities":[]}}'])(
    'ignores unusable data: %s',
    (value) => {
      store(value);
      expect(loadSelection(catalog)).toBeNull();
    },
  );

  it('drops unknown products and invalid quantities, and keeps locked ones', () => {
    store(
      JSON.stringify({
        version: 1,
        selection: {
          quantities: { gone: 4, 'cam-v4:white': -3, 'cam-v4:grey': 1e9, 'sense-hub': 0 },
          activeVariants: { 'cam-v4': 'pink' },
        },
      }),
    );
    const restored = loadSelection(catalog)!;
    expect(restored.quantities).not.toHaveProperty('gone');
    expect(restored.quantities).toMatchObject({
      'cam-v4:white': 0,
      'cam-v4:grey': 99,
      'sense-hub': 1,
    });
    expect(restored.activeVariants).toEqual({});
  });

  it('reports failure when storage is blocked', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(saveSelection(catalog.seed)).toBe(false);
    spy.mockRestore();
  });
});
