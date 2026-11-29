import type { ToolMeta } from '../types';

export const meta: ToolMeta = {
  slug: 'diff-checker-code',
  category: 'developer',
  icon: 'code',
  added: '2026-11-29',
  updated: '2026-11-29',
  edges: ['features', 'privacy', 'usability'],
  competitors: [
    {
      name: 'Diffchecker',
      url: 'https://www.diffchecker.com/',
      weakness:
        'Unified view, syntax highlighting and word- and character-level precision are listed as Pro features, so the free page gives one highlight mode; the free web comparison also runs on its server — the local option it offers is a separate desktop app. (Strength: merge view, inline comments and a polished side-by-side.)',
    },
    {
      name: '10.tools 텍스트 비교',
      url: 'https://10.tools/ko/text/text-diff/',
      weakness:
        'Comparisons that take longer than 8 seconds are aborted with a message and files are capped at 20 MB per side; removing the ads and that cap is what Pro is for. (Strength: it downloads a standard .patch and navigates changes with N/P keys.)',
    },
    {
      name: 'DiffNow Compare Code',
      url: 'https://www.diffnow.com/compare-code',
      weakness:
        'You paste, then click Compare for every edit — there is no live re-comparison — and comparing whole folders means uploading two zip archives; its offline answer is a paid desktop product (ExamDiff Pro). (Strength: language detection across 30+ languages and ignore-comments options.)',
    },
    {
      name: 'DevSnap Diff 체커',
      url: 'https://devsnap.dev/ko/diff',
      weakness:
        'Its own description offers only line and word modes: no syntax highlighting, no ignore-whitespace or ignore-case control, no line numbers on both sides and no patch export. (Strength: a small page that loads quickly and explains the LCS algorithm.)',
    },
  ],
  related: ['text-diff', 'json-formatter', 'sql-formatter', 'case-converter'],
};
