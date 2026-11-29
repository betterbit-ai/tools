import type { ToolMeta } from '../types';

export const meta: ToolMeta = {
  slug: 'word-frequency',
  category: 'text',
  icon: 'count',
  added: '2026-11-29',
  updated: '2026-11-29',
  edges: ['accuracy', 'features', 'privacy'],
  competitors: [
    {
      name: 'CornerTools Word Frequency Counter',
      url: 'https://cornertools.com/word-frequency-counter',
      weakness:
        'Its own documentation says separating Korean particles "needs a language analyser this tool does not have", so 학교에 and 학교가 stay apart and the noun never accumulates. The table also stops at 50 rows by default and there is no particle option. (Strength: per-script stopword lists and honest notes on what it cannot do.)',
    },
    {
      name: 'ToolNaru Word Frequency',
      url: 'https://toolnaru.com/en/text/word-frequency',
      weakness:
        'Its info line states that Korean particles and endings are not removed, so every inflection is a separate entry. It also has no download of the table as a file, only copy. (Strength: separate two-word and three-word phrase tabs.)',
    },
    {
      name: 'ToolSnack Word Frequency Counter',
      url: 'https://toolsnack.com/word-frequency-counter/',
      weakness:
        'Its Korean particle stripping is a blind list comparison and the page gives 고양이 → 고양 as its own example, so real nouns lose a syllable and merge with an unrelated stem. (Strength: character mode and keyword-density mode on the same screen.)',
    },
  ],
  related: ['word-counter', 'case-converter', 'find-and-replace', 'remove-duplicate-lines'],
};
