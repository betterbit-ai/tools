import type { ToolMeta } from '../types';

export const meta: ToolMeta = {
  slug: 'markdown-editor',
  category: 'text',
  icon: 'text',
  added: '2026-11-29',
  updated: '2026-11-29',
  edges: ['privacy', 'features', 'usability'],
  competitors: [
    {
      name: 'Dillinger',
      url: 'https://dillinger.io/',
      weakness:
        "The editor pane is Monaco (the VS Code editor) plus five cloud-storage integrations, and its own third-party load list includes DoubleClick and BuySellAds; in MarkdownPreview.net's October 2026 test at 390 px only the editor was usable and the preview never appeared. (Strength: Git-keyed cloud sync and PDF export.)",
    },
    {
      name: 'StackEdit',
      url: 'https://stackedit.io/',
      weakness:
        'Sync, publishing and comments are tied to a Google account sign-in, so the page that loads for a plain preview still carries the whole workspace: file tree, publishing targets and comment threads. (Strength: Mermaid and KaTeX, and a mature PageDown editor.)',
    },
    {
      name: 'Markdown Live Preview',
      url: 'https://markdownlivepreview.com/',
      weakness:
        'A single scratchpad: no saved draft, no syntax highlighting in the editor pane, and no HTML export — its own comparison table lists PDF export but marks HTML export as unavailable. The same October 2026 test found its toolbar slightly overflowing at 390 px. (Strength: it loads instantly with almost no interface.)',
    },
    {
      name: 'MarkdownPreview.net',
      url: 'https://markdownpreview.net/',
      weakness:
        'It autosaves locally but loads Google Tag Manager and Google Analytics on every visit, so a private draft sits in a page with analytics attached. (Strength: renders GitHub alerts, math and footnotes in its default view.)',
    },
  ],
  related: ['word-counter', 'html-entities', 'case-converter', 'find-and-replace'],
};
