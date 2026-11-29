import type { Locale } from '../../i18n/locales';
import type { ToolContent } from '../types';

const uiEn = {
  leftLabel: 'Original',
  rightLabel: 'Changed',
  leftPlaceholder: 'Paste the old version…',
  rightPlaceholder: 'Paste the new version…',
  whitespaceLabel: 'Whitespace',
  wsNone: 'Exact',
  wsTrailing: 'Trailing',
  wsAll: 'Ignore all',
  viewLabel: 'View',
  viewSplit: 'Side by side',
  viewUnified: 'Unified',
  languageLabel: 'Language',
  langAuto: 'Detect',
  langPlain: 'Plain text',
  langJs: 'JavaScript / TypeScript',
  langPython: 'Python',
  langJson: 'JSON',
  langCss: 'CSS',
  langSql: 'SQL',
  langHtml: 'HTML',
  ignoreCase: 'Ignore case',
  ignoreBlank: 'Ignore blank lines',
  swap: 'Swap',
  sample: 'Sample',
  clear: 'Clear',
  copyPatch: 'Copy patch',
  copied: 'Copied',
  downloadPatch: 'Download .patch',
  statsAdded: 'Added lines',
  statsRemoved: 'Removed lines',
  statsUnchanged: 'Unchanged',
  statsHunks: 'Hunks',
  trimmed: 'Only the first 2,000 lines of each side were compared. Paste the rest separately.',
  identical: 'These two versions are identical.',
  emptyHint: 'Paste text into both boxes to see the differences.',
  leftNoLabel: 'Line',
  rightNoLabel: 'Line',
  legendAdded: 'Added',
  legendRemoved: 'Removed',
  legendHint: 'Highlighted words are the part of a changed line that differs.',
  autosaved: 'Both versions and the options are saved in this browser only.',
  notSaved: 'The browser refused to store this text, so a refresh will lose it.',
};
export type UI = typeof uiEn;

const uiKo = {
  leftLabel: '원본',
  rightLabel: '변경본',
  leftPlaceholder: '이전 버전을 붙여넣으세요…',
  rightPlaceholder: '바뀐 버전을 붙여넣으세요…',
  whitespaceLabel: '공백',
  wsNone: '그대로',
  wsTrailing: '줄 끝만',
  wsAll: '모두 무시',
  viewLabel: '보기',
  viewSplit: '나란히',
  viewUnified: '통합',
  languageLabel: '언어',
  langAuto: '자동 감지',
  langPlain: '일반 텍스트',
  langJs: 'JavaScript / TypeScript',
  langPython: 'Python',
  langJson: 'JSON',
  langCss: 'CSS',
  langSql: 'SQL',
  langHtml: 'HTML',
  ignoreCase: '대소문자 무시',
  ignoreBlank: '빈 줄 무시',
  swap: '좌우 바꾸기',
  sample: '예시',
  clear: '지우기',
  copyPatch: '패치 복사',
  copied: '복사됨',
  downloadPatch: '.patch 내려받기',
  statsAdded: '추가 줄',
  statsRemoved: '삭제 줄',
  statsUnchanged: '같은 줄',
  statsHunks: '변경 묶음',
  trimmed: '양쪽 각각 앞 2,000줄만 비교했습니다. 나머지는 따로 붙여넣어 확인하세요.',
  identical: '두 버전이 같습니다.',
  emptyHint: '두 칸에 글을 넣으면 차이가 표시됩니다.',
  leftNoLabel: '줄',
  rightNoLabel: '줄',
  legendAdded: '추가',
  legendRemoved: '삭제',
  legendHint: '바뀐 줄 안에서 색이 칠해진 부분이 실제로 달라진 단어입니다.',
  autosaved: '두 버전과 설정은 이 브라우저에만 저장됩니다.',
  notSaved: '브라우저가 저장을 거부했습니다. 새로고침하면 사라집니다.',
};

export const content: Record<Locale, ToolContent<UI>> = {
  en: {
    title: 'Code Diff Checker — Syntax Highlighting and Patch Export',
    description:
      'Compare two code versions side by side with syntax highlighting, marked words inside changed lines and a copyable unified patch. Text never leaves the browser.',
    h1: 'Code Diff Checker',
    tagline: 'Side-by-side code comparison with real syntax colours, changed words marked, and a git-readable patch.',
    name: 'Code Diff',
    keywords: ['diff checker', 'code diff', 'compare code', 'diff checker online', '코드 비교', '코드 diff'],
    howTo: [
      'Paste the old version on the left and the new one on the right.',
      'Read the changed lines; highlighted words inside them are the actual edits.',
      'Turn on ignore whitespace or case when formatting noise hides the real change.',
      'Copy the unified patch or download it as a .patch file.',
    ],
    sections: [
      {
        heading: 'How the comparison is built',
        body: 'Lines are matched with a longest-common-subsequence table, the same idea git uses to decide which old lines correspond to which new ones. When a run of removed lines is followed by a run of added lines, the two runs are paired up and each pair is compared again token by token, which is where the highlighted words inside a changed line come from. A one-line edit in a 2,000-line file is therefore two operations — one removal, one addition — not a rewrite of the file.\n\nEach side is capped at 2,000 lines so the table cannot grow without bound in a browser tab; past that the tool compares the first 2,000 lines and says so. The ignore options change only the string a line is compared by: “Trailing” drops spaces at the end of a line, “Ignore all” collapses every run of whitespace and trims, and ignore case lower-cases both sides. None of them touch the text that is displayed, counted or exported.',
      },
      {
        heading: 'Syntax colours without shipping a compiler',
        body: 'The highlighter is a small lexer, not a parser: per line it recognises comments, quoted strings, numbers, keywords, tags and attributes for JavaScript/TypeScript, Python, JSON, CSS, SQL and HTML, and leaves everything else in the normal text colour. That is enough to read a diff without the page carrying a megabyte of grammar, and it never changes a character — joining the tokens reconstructs the line exactly.\n\nLanguage detection looks at the start of the text: a document beginning with a quoted key and a colon is JSON, <!DOCTYPE or a tag is HTML, function/const/=> is JavaScript, def/import at the line start is Python, SELECT with FROM is SQL. Pick the language yourself when the guess is wrong; plain text turns the colours off.',
      },
      {
        heading: 'Patch export that git understands',
        body: 'The patch is a standard unified diff: --- original, +++ changed, then hunks with three lines of context, each line prefixed with a space, minus or plus. A changed line is written twice, once as the old line and once as the new one, so git apply and patch(1) read it without complaint. Copy it into a file and apply it, or download it as changes.patch.\n\nNothing is uploaded and no request leaves the tab while you type: both versions live in this browser only, which is the point when the file is an internal service or a config with credentials in it. The tool also does not pretend to detect moved blocks — a moved function appears as a deletion where it was and an insertion where it went, exactly as a plain unified diff shows it.',
      },
    ],
    faq: [
      {
        q: 'How is this different from the text compare tool on this site?',
        a: 'Text Compare is for prose: it compares word by word or character by character and reports similarity. This one is for source files: it keeps line numbers on both sides, colours the code by language, pairs changed lines so you see which words moved, and exports a unified patch that git can apply.',
      },
      {
        q: 'Does the syntax highlighting change the diff result?',
        a: 'No. Colours are applied after the comparison: the same text is compared with or without highlighting, and the token stream is rebuilt to the exact original line. Highlighting exists only to make the changed words easier to spot.',
      },
      {
        q: 'What exactly does “ignore whitespace” ignore?',
        a: 'Trailing removes spaces and tabs at the end of each line, so a stray space doesn’t count as a change. Ignore all collapses every whitespace run to a single space and trims both ends, so re-indented code compares equal. The displayed text is never rewritten — only the comparison key is.',
      },
      {
        q: 'Can I apply the copied patch with git?',
        a: 'Yes. The output is a standard unified diff with file headers and three lines of context; save it as a .patch file and run git apply changes.patch, or use patch -p0. It uses the placeholder names “original” and “changed”, so rename the header lines if you need real paths.',
      },
      {
        q: 'Why do moved lines show as a deletion and an insertion?',
        a: 'Because a line-based diff matches order, not meaning. A block that moved matches nothing at its old position, so it is removed there and added at the new one. Tools that label moves use a second pass to pair identical blocks; for a code review, the deletion and insertion pair is the honest record.',
      },
      {
        q: 'How large a file can I compare?',
        a: 'Each side is cut at 2,000 lines, which is about 1,500 typical source screens; the comparison itself stays under a second at that size. For a longer file, compare the first 2,000 lines here or use git diff locally — pasting 20,000 lines into a browser tab would stall it.',
      },
      {
        q: 'Is the code I paste uploaded?',
        a: 'No. Parsing, comparison, highlighting and patch export all run in this tab, and both versions are stored only in this browser so a refresh keeps them. There is no server call, which is why internal code and config files with keys are safe to paste.',
      },
      {
        q: 'Does it handle Korean comments and strings?',
        a: 'Yes. Text is Unicode-normalized to NFC before comparison, so decomposed Hangul from a macOS source compares equal to the same text typed elsewhere, and tokens split on grapheme boundaries so an emoji or a Hangul syllable is never cut in half.',
      },
    ],
    ui: uiEn,
  },
  ko: {
    title: '코드 비교 — 구문 강조 diff·패치 내보내기',
    description:
      '코드 두 버전을 구문 강조와 함께 나란히 비교하고, 바뀐 줄 안에서 달라진 단어까지 표시합니다. 통합 패치를 복사하거나 .patch로 내려받으며, 입력은 서버로 전송되지 않습니다.',
    h1: '코드 비교',
    tagline: '구문 강조가 되는 나란히 보기와 통합 보기, 바뀐 단어 표시, git이 읽는 패치까지 한 화면에서.',
    name: '코드 비교',
    keywords: ['코드 비교', '코드 diff', 'diff checker', '텍스트 비교', '패치 만들기', 'git diff'],
    howTo: [
      '왼쪽에 이전 버전, 오른쪽에 바뀐 버전을 붙여넣습니다.',
      '바뀐 줄을 읽고, 그 안에서 색이 칠해진 단어가 실제 수정 부분입니다.',
      '들여쓰기나 줄 끝 공백 때문에 차이가 지저분하면 공백 무시를 켭니다.',
      '통합 패치를 복사하거나 .patch 파일로 내려받습니다.',
    ],
    sections: [
      {
        heading: '비교가 만들어지는 방식',
        body: '줄은 최장 공통 부분수열(LCS) 표로 맞춥니다. git이 어느 옛 줄이 어느 새 줄에 대응하는지 정할 때 쓰는 것과 같은 개념입니다. 삭제 줄 묶음 뒤에 추가 줄 묶음이 오면 두 묶음을 하나씩 짝지어 다시 토큰 단위로 비교하고, 그 결과가 바뀐 줄 안에서 색이 칠해지는 단어입니다. 그래서 2,000줄 파일에서 한 줄만 고쳐도 파일 전체가 아니라 삭제 하나·추가 하나로 표시됩니다.\n\n양쪽 각각 2,000줄로 제한합니다. 그 이상은 브라우저 탭에서 표가 감당할 수 없어 앞 2,000줄만 비교하고 그 사실을 알려 줍니다. 공백 옵션은 줄을 비교하는 문자열만 바꿉니다. 줄 끝은 행 끝의 공백과 탭을 지우고, 모두 무시는 모든 공백을 하나로 접고 양끝을 다듬으며, 대소문자 무시는 양쪽을 소문자로 맞춥니다. 화면에 보이는 글자, 집계, 내보내기는 바뀌지 않습니다.',
      },
      {
        heading: '컴파일러를 싣지 않고 만드는 구문 색',
        body: '강조기는 파서가 아니라 작은 어휘 분석기입니다. 줄마다 주석, 따옴표 문자열, 숫자, 예약어, 태그, 속성을 JavaScript/TypeScript, Python, JSON, CSS, SQL, HTML에 대해 구분하고 나머지는 본문 색으로 둡니다. 문법 라이브러리를 1MB씩 싣지 않고도 diff를 읽을 수 있을 만큼이고, 글자는 절대 바뀌지 않습니다. 토큰을 이어 붙이면 원래 줄과 정확히 같아집니다.\n\n언어는 글 앞부분으로 추정합니다. 따옴표 키와 콜론으로 시작하면 JSON, <!DOCTYPE이나 태그가 보이면 HTML, function·const·=>가 있으면 JavaScript, 줄 앞의 def·import면 Python, SELECT와 FROM이면 SQL입니다. 추정이 틀리면 직접 고르면 되고, 일반 텍스트를 고르면 색이 꺼집니다.',
      },
      {
        heading: 'git이 읽는 패치 내보내기',
        body: '패치는 표준 통합 diff입니다. --- original, +++ changed로 시작하고, 앞뒤 3줄 문맥을 붙인 hunk마다 공백·마이너스·플러스 접두사를 씁니다. 바뀐 줄은 옛 줄과 새 줄로 두 번 적히므로 git apply와 patch(1)이 그대로 읽습니다. 복사해 파일로 저장해 적용하거나 changes.patch로 내려받으면 됩니다.\n\n입력하는 동안 서버로 나가는 요청은 없습니다. 두 버전은 이 브라우저에만 저장되며, 내부 서비스 코드나 자격 증명이 든 설정 파일을 다룰 때 중요한 점입니다. 이동한 블록을 이동으로 인식하지는 않습니다. 함수가 자리를 옮기면 원래 자리에 삭제, 새 자리에 추가로 나타나며, 이는 일반 통합 diff와 같은 동작입니다.',
      },
    ],
    faq: [
      {
        q: '이 사이트의 텍스트 비교 도구와 무엇이 다른가요?',
        a: '텍스트 비교는 산문용으로 단어·글자 단위 차이와 유사도를 보여 줍니다. 이 도구는 소스 파일용이라 양쪽 줄 번호를 유지하고, 언어별로 색을 입히고, 바뀐 줄을 짝지어 어느 단어가 움직였는지 보여 주며, git이 적용할 수 있는 통합 패치를 내보냅니다.',
      },
      {
        q: '구문 강조를 켜면 비교 결과가 달라지나요?',
        a: '아니요. 색은 비교가 끝난 뒤 입힙니다. 강조를 켜든 끄든 같은 문자열로 비교하고, 토큰을 다시 이어 붙이면 원래 줄과 정확히 같습니다. 강조는 바뀐 단어를 눈으로 찾기 쉽게 할 뿐입니다.',
      },
      {
        q: '공백 무시는 정확히 무엇을 무시하나요?',
        a: '줄 끝은 행 끝의 공백과 탭만 지워, 실수로 남은 공백이 차이로 잡히지 않게 합니다. 모두 무시는 모든 공백 묶음을 하나로 접고 양끝을 다듬어 들여쓰기만 바뀐 코드를 같게 봅니다. 화면의 글자는 어느 경우에도 바뀌지 않고 비교 기준만 달라집니다.',
      },
      {
        q: '복사한 패치를 git에 적용할 수 있나요?',
        a: '됩니다. 파일 머리글과 앞뒤 3줄 문맥을 갖춘 표준 통합 diff이므로 .patch로 저장한 뒤 git apply changes.patch나 patch -p0로 적용하면 됩니다. 파일 이름은 original과 changed라는 자리표시자를 쓰므로 실제 경로가 필요하면 머리글 두 줄을 바꾸세요.',
      },
      {
        q: '옮긴 줄이 삭제와 추가로 보이는 이유는 무엇인가요?',
        a: '줄 단위 diff는 순서를 맞추지 의미를 알아보지 않기 때문입니다. 블록이 자리를 옮기면 옛 위치에서는 아무 줄과도 맞지 않아 삭제로, 새 위치에서는 추가로 표시됩니다. 이동을 표시하는 도구는 같은 블록을 짝지어 주는 두 번째 단계를 쓰지만, 코드 리뷰에서는 이 삭제·추가 쌍이 사실 기록입니다.',
      },
      {
        q: '얼마나 큰 파일까지 비교할 수 있나요?',
        a: '양쪽 각각 2,000줄까지입니다. 이 크기에서 비교는 1초 안에 끝납니다. 더 긴 파일은 앞 2,000줄만 여기서 비교하거나 로컬에서 git diff를 쓰세요. 2만 줄을 브라우저 탭에 붙이면 화면이 멈춥니다.',
      },
      {
        q: '붙여넣은 코드가 서버로 전송되나요?',
        a: '아니요. 파싱, 비교, 강조, 패치 생성이 모두 이 탭에서 실행되고 두 버전은 새로고침해도 남도록 이 브라우저에만 저장됩니다. 서버 호출이 없어 내부 코드나 키가 든 설정 파일도 붙여넣어 비교할 수 있습니다.',
      },
      {
        q: '한글 주석과 문자열도 제대로 비교되나요?',
        a: '됩니다. 비교 전에 NFC로 정규화하므로 맥에서 분해된 한글이 다른 곳에서 입력한 같은 글과 같게 처리되고, 토큰은 글자 단위로 나누어 이모지나 한글 음절이 중간에서 잘리지 않습니다.',
      },
    ],
    ui: uiKo,
  },
};
