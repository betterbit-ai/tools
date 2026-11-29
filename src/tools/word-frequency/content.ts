import type { Locale } from '../../i18n/locales';
import type { ToolContent } from '../types';

const uiEn = {
  inputLabel: 'Text',
  inputHint: 'Paste an article, a script or a transcript. Counting starts as you type.',
  inputPlaceholder: 'Paste your text here…',
  minLengthLabel: 'Minimum length',
  minLengthHint: 'In characters; 2 keeps 학교 but drops a single letter.',
  topLabel: 'Rows to show',
  ignoreCase: 'Ignore case (The = the)',
  includeNumbers: 'Include numbers',
  stripParticles: 'Merge Korean particles (학교에서 → 학교)',
  stopwordsToggle: 'Use an exclude list',
  stopwordsLabel: 'Words to ignore',
  stopwordsHint: 'One per line or separated by commas. Compared after case handling.',
  truncated: 'Only the first {max} characters were counted. Paste the rest separately for a second table.',
  totalLabel: 'Words counted',
  uniqueLabel: 'Distinct words',
  droppedLabel: 'Skipped tokens',
  shownLabel: 'Rows shown',
  tableTitle: 'Frequency table',
  copyCsv: 'Copy CSV',
  copied: 'Copied',
  downloadCsv: 'Download CSV',
  emptyText: 'Paste text above to see the most frequent words.',
  emptyResult: 'Every word was removed by the filters. Lower the minimum length or turn off the exclude list.',
  rankLabel: '#',
  wordLabel: 'Word',
  countLabel: 'Count',
  shareLabel: 'Share',
  barLabel: 'Relative frequency',
  notSaved: 'The text is too large to keep in this browser, so a refresh will lose it.',
  autosaved: 'Text and options are saved in this browser only.',
};
export type UI = typeof uiEn;

const uiKo = {
  inputLabel: '텍스트',
  inputHint: '기사, 대본, 회의록을 붙여넣으면 입력하는 대로 집계합니다.',
  inputPlaceholder: '여기에 텍스트를 붙여넣으세요…',
  minLengthLabel: '최소 길이',
  minLengthHint: '글자 수 기준입니다. 2로 두면 학교는 남고 한 글자 단어는 빠집니다.',
  topLabel: '표시할 행',
  ignoreCase: '대소문자 무시 (The = the)',
  includeNumbers: '숫자 포함',
  stripParticles: '한국어 조사 합치기 (학교에서 → 학교)',
  stopwordsToggle: '제외 단어 사용',
  stopwordsLabel: '제외할 단어',
  stopwordsHint: '줄바꿈이나 쉼표로 구분하세요. 대소문자 처리 후 비교합니다.',
  truncated: '앞 {max}자만 집계했습니다. 나머지는 따로 붙여넣어 두 번째 표로 확인하세요.',
  totalLabel: '집계한 단어',
  uniqueLabel: '서로 다른 단어',
  droppedLabel: '걸러진 토큰',
  shownLabel: '표시한 행',
  tableTitle: '빈도 표',
  copyCsv: 'CSV 복사',
  copied: '복사됨',
  downloadCsv: 'CSV 내려받기',
  emptyText: '위에 텍스트를 붙여넣으면 자주 쓰인 단어가 나옵니다.',
  emptyResult: '모든 단어가 필터에 걸러졌습니다. 최소 길이를 낮추거나 제외 단어를 끄세요.',
  rankLabel: '순위',
  wordLabel: '단어',
  countLabel: '횟수',
  shareLabel: '비중',
  barLabel: '상대 빈도',
  notSaved: '텍스트가 너무 커서 이 브라우저에 저장하지 못했습니다. 새로고침하면 사라집니다.',
  autosaved: '텍스트와 설정은 이 브라우저에만 저장됩니다.',
};

export const content: Record<Locale, ToolContent<UI>> = {
  en: {
    title: 'Word Frequency Counter — Korean Particles Merged, CSV Export',
    description:
      'Count how often each word appears and its share of the text. Korean particles are merged by the 받침 rule, CJK text is split by dictionary, and the table exports to CSV.',
    h1: 'Word Frequency Counter',
    tagline:
      'A ranked word count that handles Korean particles and CJK segmentation — built in your browser, exported as CSV.',
    name: 'Word Frequency',
    keywords: [
      'word frequency counter',
      'word count by word',
      'keyword frequency',
      '단어 빈도',
      '단어 횟수 세기',
      '반복 단어 찾기',
    ],
    howTo: [
      'Paste the text into the box — the table fills in as you type.',
      'Set the minimum length and choose whether to merge Korean particles.',
      'Read the count and share columns; the bars show the same thing at a glance.',
      'Copy the CSV or download it for a spreadsheet.',
    ],
    sections: [
      {
        heading: 'How a word is defined here',
        body: "Words come from the browser's Intl.Segmenter with word granularity, which uses ICU's own dictionaries. That is what makes Chinese and Japanese usable: 东京大学的学生 becomes 东京 / 大学 / 的 / 学生 rather than five separate characters, and 東京大学の学生です keeps の and です apart from the noun. A hyphen between two letters stays inside the word (e-mail, well-known), as does a straight or curly apostrophe (don't), and emoji, punctuation and whitespace are not words at all. Length is measured in user-perceived characters, so one emoji or one decomposed Hangul syllable counts as one character, not two.\n\nWhat counts as a word is not the same as what a grammar knows. Korean is written in eojeol — space-separated chunks that glue particles onto the noun — so the segmenter returns 학교에서 as one unit. That is why the particle option exists: without it, 학교에, 학교가 and 학교를 are three unrelated entries. Latin text needs no such step, and turning the option off gives every surface form its own row.",
      },
      {
        heading: 'Korean particles, merged with the 받침 rule',
        body: 'Korean chooses a particle by the final consonant (받침) of the word before it: 학교 ends in a vowel and takes 가, 는, 를, 와; 책 ends in a consonant and takes 이, 은, 을, 과. This counter applies that rule instead of a blind list, so 학교가 becomes 학교 and 책을 becomes 책, while 고양이 and 종이 stay whole — cutting the last 이 would invent 고양 and 종, which is exactly the mistake a plain list-comparison makes. The particles removed are 에, 에서, 에게, 한테, 께, 께서, 의, 도, 만, 부터, 까지, 처럼, 보다, 하고, 로서, 로써 plus the paired 이/가, 은/는, 을/를, 과/와, 으로/로, 이랑/랑, 이나/나.\n\nAn ending is not a particle, so 합니다, 했다 and 있는 are left exactly as written; you get better results by adding those to the exclude list than by expecting a counter to conjugate. A one-syllable stem is accepted only for a short list of common nouns (책, 물, 집, 밥, 돈), which is why 지도 is not cut down to 지. If a particular word still splits in your text, add one form to the exclude list and merge the count by hand.',
      },
      {
        heading: 'Count, share and the CSV file',
        body: 'Share is the word count divided by all counted words after the filters — the numbers add up to 100% across the table, not across the rows shown, so cutting the table to 25 rows does not change them. Ties keep reading order, so the word that appears first in the text is listed first. The top-N cut only affects what is drawn and exported; the "distinct words" figure always covers the whole text.\n\nThe CSV has three columns, word, count and percent, with quotes around any word that contains a comma, quote or newline. The downloaded file carries a UTF-8 byte-order mark so Excel opens Hangul correctly; the copied text does not, because a BOM pasted into a cell shows up as a stray character. Numbers such as 2026 and 3.14 are skipped unless you turn on "include numbers", and a number written against a unit (2026년) counts the unit 년 separately because the segmenter splits them.',
      },
    ],
    faq: [
      {
        q: 'Does this count Korean words correctly, or does it split by spaces?',
        a: 'It segments with ICU and then removes one particle per word using the 받침 rule, so 학교에, 학교가 and 학교를 all count as 학교. It is not a morphological analyser: verb endings such as 합니다 and 했다 stay attached and appear as their own rows.',
      },
      {
        q: 'Why do 고양이 and 고양이가 appear as one row but 사람이 and 사람 separately?',
        a: '이 is only stripped when a short list of one-syllable nouns is left, or after 가/는/를-style pairs where the spelling is unambiguous. 고양이 keeps its 이 because 고양 is not a word, while 사람이 is left as written — cutting every 이 would turn 종이 into 종 and 어린이 into 어린.',
      },
      {
        q: 'How is the percentage calculated?',
        a: 'Count divided by every word that survived the filters, multiplied by 100. If 40 of 200 counted words are 학교, its share is 20%. The rows shown do not affect it, so a table cut to 10 rows still reports true shares.',
      },
      {
        q: 'Are numbers counted?',
        a: 'Not by default. Tokens made only of digits, dots and commas (2026, 3.14) are skipped; turn on "include numbers" to keep them. A number with a Korean unit is split by the segmenter, so 2026년 counts 년 as a word if the minimum length allows it.',
      },
      {
        q: 'Is my text uploaded anywhere?',
        a: 'No. Segmentation and counting run in this tab, and the text is kept only in this browser so a refresh does not lose it. The 200,000-character cap exists because the page would otherwise freeze on a huge paste, not because anything is sent away.',
      },
      {
        q: 'Can I open the CSV in Excel with Korean text intact?',
        a: 'Yes. The downloaded file starts with a UTF-8 byte-order mark, which is what Excel needs to read Hangul instead of mojibake. If you paste the copied CSV instead, choose "data from text" and set the encoding to UTF-8.',
      },
      {
        q: 'Why does a hyphenated word count once?',
        a: "A hyphen or apostrophe between two letters is treated as part of the word, so e-mail, well-known and don't each count once rather than as two or three fragments. A standalone dash with spaces around it is not a word and is ignored.",
      },
    ],
    ui: uiEn,
  },
  ko: {
    title: '단어 빈도 세기 — 조사 합치기·CSV 내려받기',
    description:
      '텍스트에서 어떤 단어가 몇 번 나왔는지와 전체에서 차지하는 비중을 셉니다. 한국어 조사는 받침 규칙으로 합치고, 중·일문은 사전 분절로 나누며, 표는 CSV로 내려받습니다.',
    h1: '단어 빈도 세기',
    tagline: '한국어 조사와 중·일문 분절을 제대로 처리하는 단어 빈도 표. 브라우저에서 계산하고 CSV로 내보냅니다.',
    name: '단어 빈도',
    keywords: ['단어 빈도', '단어 횟수', '반복 단어', '키워드 빈도', 'word frequency', '조사 제거'],
    howTo: [
      '텍스트를 붙여넣으면 입력하는 대로 표가 채워집니다.',
      '최소 길이를 정하고 한국어 조사를 합칠지 고릅니다.',
      '횟수와 비중 열을 읽고, 막대로 분포를 한눈에 확인합니다.',
      'CSV를 복사하거나 내려받아 스프레드시트에서 씁니다.',
    ],
    sections: [
      {
        heading: '여기서 말하는 단어의 기준',
        body: "단어는 브라우저의 Intl.Segmenter(단어 단위)로 나눕니다. ICU 사전을 쓰기 때문에 중국어·일본어도 글자 하나씩이 아니라 단어로 나뉘고, 東京大学の学生です는 東京 / 大学 / の / 学生 / です로 분리됩니다. 영문 사이의 하이픈(e-mail, well-known)과 아포스트로피(don't)는 한 단어로 붙여 두고, 이모지·문장부호·공백은 단어로 세지 않습니다. 길이는 사용자가 인식하는 글자 단위로 재므로 이모지 하나나 분해된 한글 자모 하나도 한 글자로 계산합니다.\n\n문법적 단어와 표면형은 다릅니다. 한국어는 조사가 앞말에 붙는 교착어라 분절 결과가 학교에서처럼 한 덩어리로 나옵니다. 그래서 조사 합치기 옵션이 필요합니다. 이 옵션을 끄면 학교에·학교가·학교를이 각각 다른 행으로 나오고, 켜면 하나의 학교로 모입니다.",
      },
      {
        heading: '받침을 보고 조사를 합치는 방식',
        body: '한국어는 앞말의 받침에 따라 조사가 달라집니다. 학교는 모음으로 끝나 가·는·를·와를 쓰고, 책은 받침이 있어 이·은·을·과를 씁니다. 이 도구는 단순 목록 대조가 아니라 이 받침 규칙을 적용해 학교가를 학교로, 책을을 책으로 합칩니다. 반면 고양이와 종이는 그대로 둡니다. 이 를 무조건 떼면 고양·종 같은 없는 단어가 생기기 때문입니다.\n\n떼어 내는 조사는 에, 에서, 에게, 한테, 께, 께서, 의, 도, 만, 부터, 까지, 처럼, 보다, 하고, 로서, 로써와 짝을 이루는 이/가, 은/는, 을/를, 과/와, 으로/로, 이랑/랑, 이나/나입니다. 합니다·했다·있는 같은 어미는 조사가 아니므로 그대로 두며, 이런 형태는 제외 단어에 넣는 편이 정확합니다. 한 글자 어간은 책·물·집·밥·돈처럼 흔한 명사 목록에 있을 때만 인정하므로 지도가 지로 잘리지 않습니다.',
      },
      {
        heading: '횟수·비중과 CSV 파일',
        body: '비중은 필터를 통과한 전체 단어 중 그 단어의 횟수 비율입니다. 표시 행을 25개로 줄여도 비중은 달라지지 않고, 전체 표의 비중을 모두 더하면 100%가 됩니다. 횟수가 같으면 본문에 먼저 나온 단어가 위에 옵니다. 상위 N개 설정은 화면과 파일에 담기는 행만 줄이고, 서로 다른 단어 수는 항상 전체 텍스트를 기준으로 셉니다.\n\nCSV는 word, count, percent 세 열이고, 쉼표·따옴표·줄바꿈이 든 단어는 따옴표로 감쌉니다. 내려받는 파일에는 UTF-8 BOM을 붙여 엑셀에서 한글이 깨지지 않게 했고, 복사하는 텍스트에는 붙이지 않습니다. 셀에 붙여넣을 때 BOM이 글자로 보이기 때문입니다. 2026이나 3.14 같은 숫자는 숫자 포함을 켜야 세며, 2026년처럼 단위가 붙은 경우 분절기가 숫자와 년을 나누므로 년이 별도 단어로 잡힙니다.',
      },
    ],
    faq: [
      {
        q: '한국어 단어를 띄어쓰기로만 나누나요?',
        a: '아니요. ICU로 분절한 뒤 받침 규칙으로 조사를 하나 떼어 내므로 학교에·학교가·학교를이 모두 학교로 합쳐집니다. 다만 형태소 분석기는 아니라서 합니다·했다 같은 어미는 붙은 채로 각각의 행에 나옵니다.',
      },
      {
        q: '고양이는 한 행인데 사람이는 왜 사람이로 남나요?',
        a: '이 를 떼었을 때 남는 말이 한 글자 명사 목록(책·물·집)에 있거나, 가·는·를처럼 표기가 분명한 짝일 때만 뗍니다. 고양에서 이 를 떼면 없는 단어가 되므로 고양이는 그대로 두고, 사람이는 원형을 살립니다.',
      },
      {
        q: '비중은 어떻게 계산하나요?',
        a: '필터를 통과한 전체 단어 수로 그 단어의 횟수를 나눈 값입니다. 200개 중 40개가 학교라면 비중은 20%입니다. 표시 행 수를 줄여도 비중은 전체 기준 그대로입니다.',
      },
      {
        q: '숫자도 세나요?',
        a: '기본값은 아니요. 숫자와 마침표·쉼표로만 된 토큰(2026, 3.14)은 건너뜁니다. 숫자 포함을 켜면 세고, 2026년처럼 단위가 붙으면 숫자와 년이 나뉘어 년이 별도 단어로 잡힙니다.',
      },
      {
        q: '입력한 글이 서버로 전송되나요?',
        a: '아니요. 분절과 집계가 이 탭에서 실행되고, 글은 새로고침해도 남도록 이 브라우저에만 저장됩니다. 20만 자 제한은 큰 글을 붙여넣었을 때 화면이 멈추지 않게 하려는 것이지 전송 때문이 아닙니다.',
      },
      {
        q: '엑셀에서 한글이 깨지지 않게 열 수 있나요?',
        a: '내려받기 파일에는 UTF-8 BOM이 붙어 있어 엑셀이 한글을 바로 읽습니다. 복사한 CSV를 붙여넣을 때는 텍스트 가져오기에서 인코딩을 UTF-8로 지정하세요.',
      },
      {
        q: '하이픈이 들어간 단어는 왜 하나로 세나요?',
        a: "글자 사이의 하이픈과 아포스트로피를 단어의 일부로 보기 때문입니다. e-mail, well-known, don't가 조각나지 않고 한 번씩 세어집니다. 공백으로 떨어진 대시는 단어가 아니라 무시합니다.",
      },
    ],
    ui: uiKo,
  },
};
