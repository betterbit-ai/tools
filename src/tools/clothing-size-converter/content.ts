import type { Locale } from '../../i18n/locales';
import type { ToolContent } from '../types';

const uiEn = {
  garmentLabel: 'Garment',
  'garment_women-tops': 'Women — tops & dresses',
  'garment_women-bottoms': 'Women — jeans & trousers',
  'garment_men-tops': 'Men — tops',
  modeLabel: 'Find by',
  modeLabelSize: 'A size I know',
  modeMeasure: 'My measurement',
  regionLabel: 'Country label',
  region_int: 'International',
  region_kr: 'Korea',
  region_us: 'US',
  region_uk: 'UK',
  region_eu: 'Europe',
  region_fr: 'France',
  region_it: 'Italy',
  region_jp: 'Japan',
  region_jeans: 'Jeans (in)',
  sizeLabel: 'Size',
  measure_bust: 'Bust (cm)',
  measure_waist: 'Waist (cm)',
  measure_hip: 'Hip (cm)',
  measure_chest: 'Chest (cm)',
  measureHint: 'Measure over underwear, tape level and not tight.',
  unitLabel: 'Unit',
  measureInvalid: 'Enter a number between 1 and 400, for example 84 or 33.5.',
  pickSize: 'Pick a country and a size to see the equivalent labels.',
  chartTitle: 'Full chart',
  chartNote:
    'Labels are the published conversion charts, not a brand’s grading — always check the seller’s own measurements before ordering.',
  gapToNext: '{n} cm more on the {measure} reaches the next size.',
  betweenSizes: 'This is between sizes: {n} cm from the nearest range, so check the brand’s own chart.',
  topSize: 'This is the largest size in the chart.',
};
export type UI = typeof uiEn;

const uiKo = {
  garmentLabel: '옷 종류',
  'garment_women-tops': '여성 — 상의·원피스',
  'garment_women-bottoms': '여성 — 바지·청바지',
  'garment_men-tops': '남성 — 상의',
  modeLabel: '찾는 방법',
  modeLabelSize: '아는 사이즈로',
  modeMeasure: '내 치수로',
  regionLabel: '국가 표기',
  region_int: '국제 표기',
  region_kr: '한국',
  region_us: '미국',
  region_uk: '영국',
  region_eu: '유럽',
  region_fr: '프랑스',
  region_it: '이탈리아',
  region_jp: '일본',
  region_jeans: '청바지(인치)',
  sizeLabel: '사이즈',
  measure_bust: '가슴둘레(cm)',
  measure_waist: '허리둘레(cm)',
  measure_hip: '엉덩이둘레(cm)',
  measure_chest: '가슴둘레(cm)',
  measureHint: '속옷이나 얇은 옷 위에서, 줄자를 수평으로 대고 조이지 않게 재세요.',
  unitLabel: '단위',
  measureInvalid: '1~400 사이 숫자를 넣으세요. 예: 84 또는 33.5',
  pickSize: '국가와 사이즈를 고르면 같은 옷의 다른 나라 표기가 나옵니다.',
  chartTitle: '전체 표',
  chartNote:
    '판매처의 국제 비교표를 옮긴 값이며 브랜드 자체 치수는 다를 수 있습니다. 주문 전 판매처 실측을 확인하세요.',
  gapToNext: '{measure} 기준 {n}cm 더 크면 다음 사이즈입니다.',
  betweenSizes: '두 사이즈 사이입니다. 가까운 구간에서 {n}cm 차이이므로 판매처 실측표를 확인하세요.',
  topSize: '표에서 가장 큰 사이즈입니다.',
};

export const content: Record<Locale, ToolContent<UI>> = {
  en: {
    title: 'Clothing Size Converter — KR 44–88 to US, UK, EU, JP',
    description:
      'Convert Korean 44–88, US, UK, EU, French, Italian, Japanese and international clothing sizes, or enter a body measurement to get the size and the gap to the next one.',
    h1: 'Clothing Size Converter',
    tagline:
      'One size in, eight labels out — plus the body-measurement range behind each label and how far you are from the next size.',
    name: 'Clothing Size',
    keywords: [
      'clothing size chart',
      'size converter',
      'korean size 66 in us',
      '옷 사이즈 변환',
      '옷 사이즈 표',
      '44 55 66 사이즈',
    ],
    howTo: [
      'Choose the garment: women’s tops, women’s jeans or men’s tops.',
      'Pick the country whose label you know, then the size.',
      'Read the equivalents for every other country in the result panel.',
      'Or switch to “My measurement”, enter it in cm or inches, and see the size and the distance to the next one.',
    ],
    sections: [
      {
        heading: 'How the numbers relate across countries',
        body: 'The chart follows the international comparison tables that retailers and Wikipedia publish, not one brand’s grading. Within it, UK numbers run four above US (US 8 = UK 12), French numbers match the European column, and Italian numbers run four above it (EU 40 = IT 44). Japanese women’s sizes use odd numbers in steps of two (5, 7, 9 …), and Korean women’s sizes use the inherited 44 / 55 / 66 / 77 / 88 labels, which map to XS through XL in the letter column.\n\nGerman labels are the trap: national charts usually sit two below the European column, so a US 8 is an EU 40 in the international column but a German 38. The tool labels its column simply Europe, and the result panel always shows the letter size as well, because the letter is the one thing the charts agree on. Korea’s KS K 0051 standard defines how garments are measured and labelled but does not convert labels to other countries, so no table can be official.',
      },
      {
        heading: 'Shopping by measurement beats shopping by label',
        body: 'Bust, waist and hip mean the same thing in every country, while a “medium” is only a local agreement. Measure the bust around the fullest part with the tape level under the arms, the waist at its narrowest point without pulling the tape tight, and the hip around the widest part — usually about 20 cm below the waist. Enter the number in centimetres or inches; the tool converts both ways (1 inch = 2.54 cm) and picks the row whose range contains it.\n\nThat range is also where the useful part is: at a 92 cm bust you are inside M (90–95 cm) and 4 cm from L, so a fitted garment from a brand that runs small is worth sizing up. When the measurement lands between two rows the tool says how far it is rather than pretending one size is exact. A brand’s own measurement chart — the flat measurements printed on the product page — always wins over any conversion table, including this one.',
      },
      {
        heading: 'Jeans numbers and men’s sizes are their own systems',
        body: 'A jeans label of 27 is not a 27-inch waist. The number is a vanity size: a 26–27 jean covers roughly a 64–66 cm waist in the charts used here, which is about 25 inches. That is why the jeans preset asks for a waist measurement and gives the US, UK and European equivalents beside it, instead of converting inches to inches.\n\nKorean men’s tops are the simplest system on the page: the number is roughly the chest circumference in centimetres, so a 100 is cut for a 100 cm chest. US letters run about one size larger than Korean letters, which is why a Korean 95 (M in Korea) is closer to a US S — the chart shows both letters side by side rather than pretending they match. Japanese men’s letters and European numbers are approximate translations of the same chest range and vary more than the women’s chart.',
      },
    ],
    faq: [
      {
        q: 'What is a Korean 66 in US and UK sizes?',
        a: 'In this chart a 66 covers a 90–95 cm bust and converts to US 8–10, UK 12–14, EU 38–40, France 40–42, Italy 44–46 and Japan 11–13. Brands that grade their own patterns can run a size either way, so check the flat measurements.',
      },
      {
        q: 'Is a US 4 a Korean 55?',
        a: 'Yes in this chart: US 4–6 sits with Korean 55, UK 8–10, EU 36 and a bust of 84–89 cm. Note that the same label covers two US numbers, because Korean sizing is coarser than US numbering.',
      },
      {
        q: 'Why is European size 38 different in different shops?',
        a: 'Because “EU” is not one scale. French sizes match the international European column, Italian sizes run four higher (so EU 38 is IT 42), and German charts usually sit two lower (a German 36 is the international EU 38). Check which country’s numbering the shop uses before converting.',
      },
      {
        q: 'What waist does a jeans size 27 fit?',
        a: 'About 64–66 cm (25–26 inches) in this chart, not 27 inches. Jeans numbers are vanity sizes that run larger than the real waist measurement, which is why the jeans preset asks for a waist in cm and shows US, UK and European labels beside it.',
      },
      {
        q: 'How do Korean men’s sizes 95, 100 and 105 convert?',
        a: 'The number is roughly the chest circumference in centimetres: 95 fits a 92–97 cm chest and is close to a US S, 100 fits 98–103 cm and is close to a US M, and 105 fits 104–109 cm and is close to a US L. European numbers are about chest + 54, so 100 is an EU 50.',
      },
      {
        q: 'Does a brand’s own size chart override this one?',
        a: 'Always. This page translates labels and body measurements using published comparison charts; a brand’s product-page measurements describe how that specific garment was cut. If the two disagree, trust the brand’s numbers and use this chart only to pick a starting size.',
      },
      {
        q: 'Can I use inches instead of centimetres?',
        a: 'Yes. Switch the unit to inch and type, for example, 33 — the tool converts to 83.8 cm for the lookup and shows both figures. One inch is 2.54 cm, and rounding is to one decimal place.',
      },
    ],
    ui: uiEn,
  },
  ko: {
    title: '옷 사이즈 변환 — 44·55·66을 미국·영국·유럽·일본으로',
    description:
      '한국 44·55·66·77·88을 미국·영국·유럽·프랑스·이탈리아·일본·국제 표기로 바꿉니다. 가슴·허리 치수를 넣으면 맞는 사이즈와 다음 사이즈까지 남은 cm도 보여 줍니다.',
    h1: '옷 사이즈 변환',
    tagline: '아는 사이즈 하나로 여덟 나라 표기를 한 줄에. 치수로 찾으면 다음 사이즈까지 몇 cm인지도 알려 줍니다.',
    name: '옷 사이즈 변환',
    keywords: ['옷 사이즈 변환', '옷 사이즈 표', '44 55 66', '미국 사이즈', '유럽 사이즈', 'clothing size chart'],
    howTo: [
      '옷 종류(여성 상의·여성 바지·남성 상의)를 고릅니다.',
      '아는 나라 표기와 사이즈를 선택합니다.',
      '결과에서 다른 나라 표기를 한 번에 확인합니다.',
      '또는 “내 치수로”를 골라 가슴·허리 둘레를 cm나 인치로 넣으면 사이즈와 다음 사이즈까지의 차이가 나옵니다.',
    ],
    sections: [
      {
        heading: '나라별 숫자는 이렇게 이어집니다',
        body: '표는 판매처와 위키백과가 공통으로 쓰는 국제 비교표를 옮겼습니다. 영국은 미국보다 4 크고(US 8 = UK 12), 프랑스는 유럽 표기와 같으며, 이탈리아는 유럽보다 4 큽니다(EU 40 = IT 44). 일본 여성복은 5·7·9처럼 홀수로 2씩 올라가고, 한국은 44·55·66·77·88이라는 관습 호칭을 씁니다.\n\n가장 헷갈리는 것은 독일 표기입니다. 독일 국내표는 보통 유럽 열보다 2 작아서, 국제 비교표의 EU 40이 독일 38이 됩니다. 그래서 이 도구는 열 이름을 유럽으로 두고 결과에 국제 문자 사이즈(XS~XXL)를 항상 함께 보여 줍니다. 문자 사이즈가 표들 사이에서 가장 잘 맞는 기준이기 때문입니다. 한국 KS K 0051은 치수를 재고 표기하는 방법을 정할 뿐 다른 나라 사이즈로 바꾸는 공식 표는 없으므로, 어떤 변환표도 법적 기준은 아닙니다.',
      },
      {
        heading: '표보다 치수로 고르는 편이 정확합니다',
        body: '가슴·허리·엉덩이 둘레는 나라가 달라도 같은 뜻이지만, “M”은 그 나라 안에서만 통하는 약속입니다. 가슴은 가장 높은 곳을 겨드랑이 아래에서 수평으로, 허리는 가장 가는 곳을 조이지 않고, 엉덩이는 가장 넓은 곳(보통 허리에서 20cm 아래)을 잽니다. cm와 인치 어느 쪽으로 넣어도 되고(1인치 = 2.54cm), 해당 구간에 들어가는 줄을 찾아 줍니다.\n\n쓸모 있는 정보는 그 구간에 있습니다. 가슴둘레 92cm라면 M(90~95cm) 안에 있고 L까지 4cm 남으므로, 작게 나오는 브랜드의 몸에 붙는 옷이라면 한 사이즈 위를 고려할 수 있습니다. 두 줄 사이에 걸치면 억지로 하나를 고르지 않고 얼마나 떨어져 있는지 알려 줍니다. 판매처 상품 페이지의 실측 치수가 언제나 이 표보다 우선입니다.',
      },
      {
        heading: '청바지 숫자와 남성 사이즈는 다른 체계입니다',
        body: '청바지 27은 허리 27인치라는 뜻이 아닙니다. 이 표에서 26~27은 허리 64~66cm, 약 25인치에 해당합니다. 그래서 청바지 표는 인치를 인치로 바꾸지 않고 허리둘레를 입력받아 미국·영국·유럽 표기를 함께 보여 줍니다.\n\n남성 상의는 이 페이지에서 가장 단순합니다. 숫자가 가슴둘레(cm)에 가까워서 100은 가슴 100cm용입니다. 미국 문자 사이즈는 한국 문자보다 한 치수 크게 붙어, 한국 95(M)가 미국 S에 가깝습니다. 그래서 표에서도 두 문자를 나란히 보여 주고 같은 것으로 취급하지 않습니다. 일본 문자와 유럽 숫자는 같은 가슴 구간을 옮긴 근사값이라 여성복 표보다 편차가 큽니다.',
      },
    ],
    faq: [
      {
        q: '한국 66은 미국·영국으로 몇인가요?',
        a: '이 표에서 66은 가슴둘레 90~95cm이고 미국 8~10, 영국 12~14, 유럽 38~40, 프랑스 40~42, 이탈리아 44~46, 일본 11~13입니다. 브랜드가 자체 패턴으로 만든 옷은 한 사이즈씩 다를 수 있어 실측을 확인하세요.',
      },
      {
        q: '미국 4는 한국 55인가요?',
        a: '이 표에서는 그렇습니다. 미국 4~6이 한국 55, 영국 8~10, 유럽 36, 가슴둘레 84~89cm에 해당합니다. 한국 호칭이 미국 숫자보다 성기기 때문에 한 라벨이 미국 숫자 두 개를 덮습니다.',
      },
      {
        q: '유럽 38이 매장마다 다른 이유는 무엇인가요?',
        a: '유럽이 하나의 척도가 아니기 때문입니다. 프랑스는 국제 비교표의 유럽 열과 같고, 이탈리아는 4 크며(EU 38 = IT 42), 독일은 보통 2 작습니다(독일 36 = 국제 EU 38). 어느 나라 숫자인지 먼저 확인하세요.',
      },
      {
        q: '청바지 27은 허리 몇 cm인가요?',
        a: '이 표에서 허리 64~66cm, 약 25~26인치입니다. 청바지 숫자는 실제 허리보다 크게 붙는 표기라서, 청바지 표는 허리둘레(cm)를 입력받아 미국·영국·유럽 표기를 함께 보여 줍니다.',
      },
      {
        q: '남성 95·100·105는 어떻게 변환되나요?',
        a: '숫자가 가슴둘레(cm)에 가깝습니다. 95는 가슴 92~97cm로 미국 S, 100은 98~103cm로 미국 M, 105는 104~109cm로 미국 L에 가깝습니다. 유럽 숫자는 대략 가슴둘레 + 54라서 100은 EU 50입니다.',
      },
      {
        q: '브랜드 자체 사이즈표가 더 정확한가요?',
        a: '항상 그렇습니다. 이 페이지는 공개된 비교표로 라벨과 치수를 해석하고, 브랜드 상품 페이지의 실측은 그 옷이 실제로 어떻게 재단됐는지를 보여 줍니다. 둘이 다르면 브랜드 수치를 믿고, 이 표는 첫 사이즈를 고르는 데만 쓰세요.',
      },
      {
        q: '인치로도 넣을 수 있나요?',
        a: '됩니다. 단위를 인치로 바꾸고 33처럼 넣으면 83.8cm로 환산해 표에서 찾고 두 값을 함께 보여 줍니다. 1인치 = 2.54cm이고 소수 첫째 자리까지 반올림합니다.',
      },
    ],
    ui: uiKo,
  },
};
