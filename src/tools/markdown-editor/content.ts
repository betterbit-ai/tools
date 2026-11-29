import type { Locale } from '../../i18n/locales';
import type { ToolContent } from '../types';

const uiEn = {
  toolbarLabel: 'Formatting',
  toolbarH2: 'Heading',
  toolbarBold: 'Bold',
  toolbarItalic: 'Italic',
  toolbarLink: 'Link',
  toolbarCode: 'Code',
  toolbarList: 'List',
  toolbarQuote: 'Quote',
  boldPlaceholder: 'bold text',
  italicPlaceholder: 'italic text',
  linkPlaceholder: 'link text',
  sample: 'Sample',
  clear: 'Clear',
  viewLabel: 'View',
  viewWrite: 'Write',
  viewSplit: 'Split',
  viewPreview: 'Preview',
  editorLabel: 'Markdown',
  placeholder: 'Write or paste Markdown here…',
  previewLabel: 'Preview',
  previewLive: 'Live',
  emptyPreview: 'Nothing to preview yet. The preview appears as soon as you type.',
  statsWords: 'Words',
  statsChars: 'Characters',
  statsLines: 'Lines',
  statsReading: 'Reading time',
  minutes: '{n} min',
  copyHtml: 'Copy HTML',
  copied: 'Copied',
  downloadMd: 'Download .md',
  htmlNote: 'The copied HTML is exactly what the preview renders.',
  autosaved: 'Draft saved in this browser only.',
  notSaved: 'The browser refused to store the draft, so a refresh will lose it.',
};
export type UI = typeof uiEn;

const uiKo = {
  toolbarLabel: '서식',
  toolbarH2: '제목',
  toolbarBold: '굵게',
  toolbarItalic: '기울임',
  toolbarLink: '링크',
  toolbarCode: '코드',
  toolbarList: '목록',
  toolbarQuote: '인용',
  boldPlaceholder: '굵은 글자',
  italicPlaceholder: '기울인 글자',
  linkPlaceholder: '링크 글자',
  sample: '예시',
  clear: '지우기',
  viewLabel: '보기',
  viewWrite: '작성',
  viewSplit: '나란히',
  viewPreview: '미리보기',
  editorLabel: '마크다운',
  placeholder: '여기에 마크다운을 쓰거나 붙여넣으세요…',
  previewLabel: '미리보기',
  previewLive: '실시간',
  emptyPreview: '아직 미리볼 내용이 없습니다. 입력하는 대로 미리보기가 나타납니다.',
  statsWords: '단어',
  statsChars: '글자',
  statsLines: '줄',
  statsReading: '읽기 시간',
  minutes: '{n}분',
  copyHtml: 'HTML 복사',
  copied: '복사됨',
  downloadMd: '.md 내려받기',
  htmlNote: '복사한 HTML은 미리보기와 정확히 같습니다.',
  autosaved: '초안은 이 브라우저에만 저장됩니다.',
  notSaved: '브라우저가 초안 저장을 거부했습니다. 새로고침하면 사라집니다.',
};

export const content: Record<Locale, ToolContent<UI>> = {
  en: {
    title: 'Markdown Editor — Live Preview and Safe HTML Copy',
    description:
      'Write Markdown and see it rendered as you type, with the draft kept in this browser. Copy the exact HTML or download the .md; raw HTML is escaped, not run.',
    h1: 'Markdown Editor',
    tagline: 'Split-screen Markdown with a live preview, an autosaved draft, and HTML you can copy with confidence.',
    name: 'Markdown Editor',
    keywords: [
      'markdown editor online',
      'markdown preview',
      'markdown to html',
      '마크다운 에디터',
      '마크다운 미리보기',
      '마크다운 html 변환',
    ],
    howTo: [
      'Type or paste Markdown in the left pane — the preview updates as you write.',
      'Use the toolbar or Ctrl/⌘ + B, I and K for bold, italic and a link.',
      'Check the word, character and line counts under the panes.',
      'Press Copy HTML to take the rendered markup, or download the .md file.',
    ],
    sections: [
      {
        heading: 'What this editor renders',
        body: 'The parser covers the GitHub-flavoured subset people actually use: ATX headings (# through ######), paragraphs where a single line break becomes a line break, bold, italic, strikethrough, inline code, fenced code with the language label kept on the block, links and images, angle-bracket autolinks, blockquotes, ordered and unordered lists with two levels of nesting, `- [ ]` task items, pipe tables with :---: alignment, and horizontal rules. A backslash escapes a pipe inside a table cell, so a cell can contain a literal |.\n\nIt deliberately does not do math (KaTeX), Mermaid diagrams, footnotes, definition lists or front matter. Those need a heavier library, and a 300 KB bundle for one diagram is a bad trade for a scratchpad. Raw HTML is not rendered either — `<div>` and `<script>` appear as text, which is what keeps a pasted document from doing anything at all.',
      },
      {
        heading: 'Why the copied HTML is safe to paste elsewhere',
        body: 'Every character of your text is escaped before it reaches the page, and nothing is passed through as HTML. Link and image targets are checked against a short allowlist: http, https, mailto, tel, site-relative paths and #anchors. A javascript: or data: URL is shown as plain text instead of becoming a link, control characters and spaces are stripped before the check so a wrapped `java\\nscript:` cannot slip past, and every link gets rel="noopener noreferrer nofollow" with target="_blank".\n\nThe HTML you copy is the same string the preview renders — there is no second serialiser that could drop the escaping. That matters when the destination is a CMS or a page builder: pasting that string cannot bring a script, an inline event handler or an unknown URL scheme with it.',
      },
      {
        heading: 'Draft, export and keyboard shortcuts',
        body: 'The draft is stored under this browser profile only, with a 400 ms debounce, so a refresh or a closed tab brings the document back; clearing site data removes it, and nothing is sent to a server. Copy HTML puts the rendered markup on the clipboard, and Download .md saves the source as a UTF-8 Markdown file.\n\nCtrl/⌘ + B wraps the selection in double asterisks, Ctrl/⌘ + I in single asterisks, and Ctrl/⌘ + K turns it into a link with the URL selected so you can type over it. The toolbar buttons use the same code path, so the cursor stays where you expect. On a phone the panes stack and a Write / Split / Preview control switches between them.',
      },
    ],
    faq: [
      {
        q: 'Does this replace a full Markdown editor like Dillinger or StackEdit?',
        a: 'For writing a README, a blog draft or a note and taking the HTML, yes. It has no cloud sync, no GitHub commit button and no collaboration, and it does not render Mermaid or math — those are the reasons to open one of the larger editors instead.',
      },
      {
        q: 'Is my draft saved anywhere?',
        a: 'Only in this browser, under the name tools:markdown-editor:draft. A refresh or a reopened tab restores it, clearing site data deletes it, and no copy is sent to a server. That is also why the draft does not follow you to another device.',
      },
      {
        q: 'Can I paste the copied HTML into my blog or CMS?',
        a: 'Yes. The string is already escaped and uses only safe URL schemes, so it renders the same text and structure it shows in the preview. Styles come from the site you paste it into, because the copied markup carries classes, not a stylesheet.',
      },
      {
        q: 'Why does my HTML tag show as text?',
        a: 'Raw HTML is escaped on purpose. A pasted document should not be able to run a script or inject an event handler into the page, so <div>, <script> and <img onerror=…> are displayed literally. Use Markdown syntax for structure instead.',
      },
      {
        q: 'Which table syntax is supported?',
        a: 'A header row, a divider row with at least two dashes per column, and body rows, all separated by pipes. Colons in the divider align the column: :--- left, :---: centre, ---: right. A backslash-written pipe \\| stays inside the cell.',
      },
      {
        q: 'What happens to a javascript: link?',
        a: 'It stays on screen as text: the label and the URL are shown, but no anchor is created. The same applies to data: URLs and to any scheme outside http, https, mailto and tel, so a link copied from an untrusted document cannot execute.',
      },
      {
        q: 'How is the reading time calculated?',
        a: 'Word count divided by 200 words per minute, rounded to whole minutes with a minimum of one. Korean and CJK text is segmented by the browser, so reading time is based on words rather than on characters.',
      },
      {
        q: 'Does it work offline?',
        a: 'After the page has loaded, yes: parsing, preview, counts and export all run in the tab with no network requests. A reload while offline needs the page itself to be cached by the browser, which is outside the tool.',
      },
    ],
    ui: uiEn,
  },
  ko: {
    title: '마크다운 에디터 — 실시간 미리보기·HTML 복사',
    description:
      '마크다운을 쓰는 대로 미리보기로 확인하고 초안은 이 브라우저에 보관합니다. 미리보기와 똑같은 HTML을 복사하고 .md로 내려받으며, 원본 HTML은 실행되지 않고 글자로 표시됩니다.',
    h1: '마크다운 에디터',
    tagline: '좌우로 나눠 쓰는 마크다운과 실시간 미리보기. 초안 자동 저장, 그대로 붙여넣을 수 있는 HTML 복사까지.',
    name: '마크다운 에디터',
    keywords: [
      '마크다운 에디터',
      '마크다운 미리보기',
      '마크다운 html 변환',
      'markdown editor',
      'md 에디터',
      'readme 작성',
    ],
    howTo: [
      '왼쪽 칸에 마크다운을 쓰거나 붙여넣으면 오른쪽 미리보기가 바로 바뀝니다.',
      '툴바나 Ctrl/⌘ + B, I, K로 굵게·기울임·링크를 넣습니다.',
      '아래에서 단어·글자·줄 수를 확인합니다.',
      'HTML 복사로 결과 마크업을 가져가거나 .md 파일로 내려받습니다.',
    ],
    sections: [
      {
        heading: '이 에디터가 지원하는 문법',
        body: '실제로 쓰는 GitHub식 문법을 지원합니다. 제목(#~######), 한 줄 바꿈이 그대로 줄바꿈이 되는 문단, 굵게·기울임·취소선, 인라인 코드, 언어 이름이 붙는 코드 블록, 링크와 이미지, 꺾쇠 자동 링크, 인용, 두 단계까지 중첩되는 순서·비순서 목록, `- [ ]` 할 일 항목, :---: 정렬이 되는 표, 가로줄까지입니다. 표 안에서 파이프를 글자로 쓰려면 \\|처럼 역슬래시로 이스케이프합니다.\n\n수식(KaTeX), Mermaid 다이어그램, 각주, 정의 목록, front matter는 일부러 넣지 않았습니다. 다이어그램 하나 때문에 300KB짜리 라이브러리를 싣는 것은 메모장 용도에 맞지 않습니다. 원본 HTML도 렌더링하지 않습니다. <div>나 <script>는 글자로 보이며, 이것이 붙여넣은 문서가 페이지에서 아무 일도 하지 못하게 하는 방법입니다.',
      },
      {
        heading: '복사한 HTML을 다른 곳에 붙여도 안전한 이유',
        body: '입력한 글자는 페이지에 닿기 전에 모두 이스케이프되고, 어떤 부분도 HTML로 그대로 전달되지 않습니다. 링크와 이미지 주소는 http, https, mailto, tel, 사이트 상대 경로, #앵커만 허용합니다. javascript:나 data: 주소는 링크가 되지 않고 글자로 표시되며, 검사 전에 제어문자와 공백을 지워 java\\nscript:처럼 줄바꿈으로 위장한 주소도 통과하지 못합니다. 모든 링크에는 rel="noopener noreferrer nofollow"와 target="_blank"가 붙습니다.\n\n복사하는 HTML은 미리보기가 그리는 바로 그 문자열입니다. 이스케이프를 다시 처리하는 별도 변환 단계가 없으므로, CMS나 페이지 빌더에 붙여넣어도 스크립트나 인라인 이벤트 핸들러, 허용하지 않은 주소 형식이 함께 들어가지 않습니다.',
      },
      {
        heading: '초안 저장과 내보내기, 단축키',
        body: '초안은 이 브라우저 프로필에만 400ms 간격으로 저장됩니다. 새로고침하거나 탭을 닫아도 문서가 돌아오고, 사이트 데이터를 지우면 사라지며, 서버로는 아무것도 보내지 않습니다. HTML 복사는 렌더링된 마크업을 클립보드에 넣고, .md 내려받기는 원본을 UTF-8 마크다운 파일로 저장합니다.\n\nCtrl/⌘ + B는 선택 영역을 별표 두 개로 감싸고, Ctrl/⌘ + I는 별표 하나, Ctrl/⌘ + K는 링크로 바꾸면서 주소를 선택해 바로 덮어쓸 수 있게 합니다. 툴바 버튼도 같은 경로를 쓰므로 커서 위치가 예상대로 유지됩니다. 휴대폰에서는 두 칸이 위아래로 쌓이고 작성·나란히·미리보기 버튼으로 전환합니다.',
      },
    ],
    faq: [
      {
        q: 'Dillinger나 StackEdit 대신 써도 되나요?',
        a: 'README나 블로그 초안을 쓰고 HTML을 가져가는 용도라면 충분합니다. 클라우드 동기화, GitHub 커밋, 공동 편집, Mermaid·수식은 없으므로 그런 작업에는 큰 에디터를 여는 편이 낫습니다.',
      },
      {
        q: '작성한 초안은 어디에 저장되나요?',
        a: '이 브라우저의 tools:markdown-editor:draft 항목에만 저장됩니다. 새로고침하거나 다시 열면 복원되고, 사이트 데이터를 지우면 삭제되며, 서버로 사본을 보내지 않습니다. 그래서 다른 기기에서는 이어서 쓸 수 없습니다.',
      },
      {
        q: '복사한 HTML을 블로그나 CMS에 붙여넣어도 되나요?',
        a: '됩니다. 이미 이스케이프되어 있고 안전한 주소 형식만 쓰므로 미리보기와 같은 글자와 구조로 표시됩니다. 스타일시트는 복사되지 않고 클래스만 넘어가므로 색과 글꼴은 붙여넣는 사이트의 것을 따릅니다.',
      },
      {
        q: 'HTML 태그가 왜 글자로 보이나요?',
        a: '원본 HTML을 일부러 막았기 때문입니다. 붙여넣은 문서가 스크립트를 실행하거나 이벤트 핸들러를 심으면 안 되므로 <div>, <script>, <img onerror=…>를 그대로 글자로 보여 줍니다. 구조는 마크다운 문법으로 만드세요.',
      },
      {
        q: '어떤 표 문법을 지원하나요?',
        a: '머리글 행, 열마다 대시 두 개 이상인 구분 행, 본문 행을 파이프로 구분해 씁니다. 구분 행의 콜론으로 정렬을 정합니다(:--- 왼쪽, :---: 가운데, ---: 오른쪽). 역슬래시로 쓴 \\|는 셀 안의 글자로 남습니다.',
      },
      {
        q: 'javascript: 링크는 어떻게 처리되나요?',
        a: '화면에 글자로만 남습니다. 링크 이름과 주소는 보이지만 <a> 태그는 만들어지지 않습니다. data: 주소와 http, https, mailto, tel 밖의 형식도 같아서, 신뢰할 수 없는 문서에서 복사한 링크가 실행되지 않습니다.',
      },
      {
        q: '읽기 시간은 어떻게 계산하나요?',
        a: '단어 수를 분당 200단어로 나누고 분 단위로 반올림하며 최소 1분입니다. 한글과 중·일문은 브라우저가 단어로 분절하므로 글자 수가 아니라 단어 수를 기준으로 계산합니다.',
      },
      {
        q: '오프라인에서도 되나요?',
        a: '페이지를 한 번 연 뒤에는 됩니다. 파싱, 미리보기, 집계, 내보내기가 모두 탭 안에서 실행되고 네트워크 요청이 없습니다. 오프라인 상태에서 새로고침하려면 브라우저가 페이지를 캐시해 두어야 하는데, 그 부분은 도구 밖의 일입니다.',
      },
    ],
    ui: uiKo,
  },
};
