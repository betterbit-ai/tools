/** Local-only list of starred tools, shown at the very top of the home page. */
export const FAVORITE_TOOLS_STORAGE_KEY = 'betterbit.favorite-tools';

/** Parses stored tool slugs defensively: malformed data, non-strings and duplicates are dropped. */
export function parseFavoriteToolSlugs(value: string | null): string[] {
  try {
    const parsed: unknown = JSON.parse(value ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return [...new Set(parsed.filter((item): item is string => typeof item === 'string'))];
  } catch {
    return [];
  }
}

/** Star or unstar a tool. New favorites go last so the existing ones keep their place. */
export function toggleFavoriteTool(slugs: readonly string[], slug: string): string[] {
  return slugs.includes(slug) ? slugs.filter((item) => item !== slug) : [...slugs, slug];
}
