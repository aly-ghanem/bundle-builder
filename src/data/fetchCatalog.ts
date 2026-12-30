import type { Catalog } from '../domain/types';

export async function fetchCatalog(signal: AbortSignal): Promise<Catalog> {
  const response = await fetch('/api/catalog', { signal });
  if (!response.ok) throw new Error(`The catalog request failed with ${response.status}`);
  return (await response.json()) as Catalog;
}
