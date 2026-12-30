import { describe, expect, it } from 'vitest';
import { parseFavoriteToolSlugs, toggleFavoriteTool } from './favoriteTools';

describe('favorite tools storage', () => {
  it('keeps unique strings in the order they were starred', () => {
    const stored = JSON.stringify(['timer', 'word-counter', 'timer', 12, null, 'image-resizer']);

    expect(parseFavoriteToolSlugs(stored)).toEqual(['timer', 'word-counter', 'image-resizer']);
  });

  it('treats missing, malformed and non-list values as no favorites', () => {
    expect(parseFavoriteToolSlugs(null)).toEqual([]);
    expect(parseFavoriteToolSlugs('{')).toEqual([]);
    expect(parseFavoriteToolSlugs('null')).toEqual([]);
    expect(parseFavoriteToolSlugs(JSON.stringify({ slug: 'timer' }))).toEqual([]);
  });

  it('adds a new favorite last and removes an existing one without mutating the input', () => {
    const existing = ['timer', 'word-counter'];

    expect(toggleFavoriteTool(existing, 'image-resizer')).toEqual(['timer', 'word-counter', 'image-resizer']);
    expect(toggleFavoriteTool(existing, 'timer')).toEqual(['word-counter']);
    expect(existing).toEqual(['timer', 'word-counter']);
  });
});
