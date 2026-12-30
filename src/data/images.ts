const files = import.meta.glob<string>('../assets/images/*', {
  eager: true,
  query: '?url',
  import: 'default',
});

/** Resolves an image name from catalog.json to its bundled URL. */
export function imageUrl(name: string): string {
  return files[`../assets/images/${name}`] ?? '';
}
