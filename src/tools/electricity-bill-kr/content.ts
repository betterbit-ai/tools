import type { Locale } from '../../i18n/locales';
import type { ToolContent } from '../types';

const uiEn = {
  usageLabel: 'Monthly usage (kWh)',
  usageHint: 'The 사용량 figure on the bill, not the meter reading.',
  usageSlider: 'Usage slider',
  monthLabel: 'Billing month',
  monthOption: 'Month {n}',
  contractLabel: 'Contract',
  contractLow: 'Low voltage',
  contractHigh: 'High voltage',
  totalLabel: 'Estimated bill, VAT and fund included',
  tierUsed: 'Basic fee tier {tier}',
  average: '{won} won per kWh on average',
  seasonSummer: 'Summer (Jul–Aug): tiers at 300 / 450 kWh',
  seasonShortSummer: 'Summer',
  seasonShortWinter: 'Winter',
  seasonShortOther: 'Other',
  seasonWinter: 'Winter: tiers at 200 / 400 kWh, super-user rate above 1,000',
  seasonOther: 'Other months: tiers at 200 / 400 kWh',
  tierLabel: 'Tier {n}',
  tierSuper: 'Super-user',
  wonPerKwh: ' won/kWh',
  nextBoundary: 'Next tier at {n} kWh — {left} kWh away. One kWh past it costs {jump} more.',
  atBoundary: 'You are exactly on the {n} kWh boundary: 1 kWh more costs {jump} extra.',
  lastTier: 'Above the last tier, so every extra kWh is charged at the top rate.',
  breakdownTitle: 'How the bill is built',
  basicFee: 'Basic fee',
  energyCharge: 'Energy charge (per tier)',
  climateFee: 'Climate & environment',
  fuelFee: 'Fuel adjustment',
  subtotal: 'Electricity charge subtotal',
  vat: 'VAT (10%)',
  fund: 'Energy-industry fund (2.7%)',
  billTotal: 'Amount due',
  roundingNote:
    'Rounding follows the tariff: basic and energy charges truncate under 1 won, VAT rounds half up, the fund and the total truncate under 10 won.',
  monthsTitle: 'The same usage in every month',
  monthColumn: 'Month',
  seasonColumn: 'Season',
  billColumn: 'Bill',
  diffColumn: 'vs cheapest',
  monthsNote:
    'Only July and August widen the tiers; winter adds the super-user rate above 1,000 kWh. A meter period that straddles two months is prorated by KEPCO and will not match exactly.',
  ratesSummary: 'Enter this quarter’s rates',
  climateInput: 'Climate & environment (won/kWh)',
  fuelInput: 'Fuel adjustment (won/kWh)',
  ratesHint: 'Copy the figure from your bill or KEPCO’s notice.',
  ratesReset: 'Reset to defaults',
  ratesSource: 'Defaults: 2026 Q4 — climate 9.0, fuel +5.0 won/kWh.',
  statUsage: 'Usage',
  statTierRange: 'Tier limits',
  statMarginal: 'Next kWh costs',
  statAverage: 'Average per kWh',
  exclusionNote:
    'Welfare discounts, large-family and birth discounts, the TV licence fee (2,500 won), apartment common-area allocation and prorated meter periods are not included. Use KEPCO ON or the paper bill for the exact amount.',
};
export type UI = typeof uiEn;

const uiKo = {
  usageLabel: '월 사용량(kWh)',
  usageHint: '고지서의 사용량 칸 숫자입니다. 계량기 눈금이 아닙니다.',
  usageSlider: '사용량 슬라이더',
  monthLabel: '몇 월 사용분',
  monthOption: '{n}월',
  contractLabel: '계약 종별',
  contractLow: '주택용 저압',
  contractHigh: '주택용 고압',
  totalLabel: '예상 청구액(부가세·기금 포함)',
  tierUsed: '{tier} 기본요금 적용',
  average: 'kWh당 평균 {won}원',
  seasonSummer: '하계(7~8월): 구간 300·450kWh',
  seasonShortSummer: '하계',
  seasonShortWinter: '동계',
  seasonShortOther: '기타',
  seasonWinter: '동계: 구간 200·400kWh, 1,000kWh 초과분 슈퍼유저',
  seasonOther: '기타계절: 구간 200·400kWh',
  tierLabel: '{n}단계',
  tierSuper: '슈퍼유저',
  wonPerKwh: '원/kWh',
  nextBoundary: '다음 구간은 {n}kWh입니다. {left}kWh 남았고, 1kWh만 넘기면 {jump} 더 나옵니다.',
  atBoundary: '{n}kWh 경계에 딱 맞습니다. 1kWh만 더 쓰면 {jump} 더 나옵니다.',
  lastTier: '마지막 구간을 넘어, 더 쓰는 1kWh마다 최고 단가가 붙습니다.',
  breakdownTitle: '청구액 계산 내역',
  basicFee: '기본요금',
  energyCharge: '전력량요금(구간별)',
  climateFee: '기후환경요금',
  fuelFee: '연료비조정요금',
  subtotal: '전기요금계',
  vat: '부가가치세(10%)',
  fund: '전력산업기반기금(2.7%)',
  billTotal: '청구 금액',
  roundingNote:
    '끝자리 처리는 약관을 따릅니다. 기본요금·전력량요금은 원 미만 절사, 부가세는 4사5입, 기금과 청구액은 10원 미만 절사입니다.',
  monthsTitle: '같은 사용량을 12개월에 넣으면',
  monthColumn: '월',
  seasonColumn: '계절',
  billColumn: '청구액',
  diffColumn: '최저 대비',
  monthsNote:
    '7~8월만 구간이 넓어지고, 동계에는 1,000kWh 초과분에 슈퍼유저 단가가 붙습니다. 검침 기간이 두 달에 걸치면 한전이 일수 비례로 나누므로 실제 고지서와는 차이가 납니다.',
  ratesSummary: '이번 분기 단가 직접 입력',
  climateInput: '기후환경요금(원/kWh)',
  fuelInput: '연료비조정요금(원/kWh)',
  ratesHint: '고지서나 한전 공지의 숫자를 그대로 넣으세요.',
  ratesReset: '기본값으로 되돌리기',
  ratesSource: '기본값: 2026년 4분기 — 기후환경 9.0원, 연료비조정 +5.0원/kWh.',
  statUsage: '사용량',
  statTierRange: '구간 경계',
  statMarginal: '다음 1kWh 요금',
  statAverage: 'kWh당 평균',
  exclusionNote:
    '복지할인, 대가족·출산 할인, TV 수신료 2,500원, 아파트 공용전기 배분, 검침 기간 일할 계산은 반영하지 않았습니다. 정확한 금액은 한전ON이나 종이 고지서로 확인하세요.',
};

export const content: Record<Locale, ToolContent<UI>> = {
  en: {
    title: 'Korean Electricity Bill Calculator — Progressive Tiers',
    description:
      'Estimate a Korean household electricity bill from kWh: three progressive tiers, summer limits, basic fee, climate and fuel charges, VAT and the 2.7% fund.',
    h1: 'Korean Electricity Bill Calculator',
    tagline: 'Type the kWh from the bill and see the tier split, the amount due, and what one more kWh would cost.',
    name: 'Electricity Bill (KR)',
    keywords: [
      'korean electricity bill calculator',
      'kepco bill',
      '전기요금 계산기',
      '주택용 전기요금',
      '누진제 계산',
      '전기세 계산',
    ],
    howTo: [
      'Enter the monthly usage in kWh, or drag the slider.',
      'Pick the billing month — July and August use wider tiers.',
      'Choose low or high voltage to match the contract on the bill.',
      'Read the amount due, the tier split, and the cost of the next kWh.',
    ],
    sections: [
      {
        heading: 'A Korean bill is four charges, two taxes and three tiers',
        body: 'The energy charge is progressive: the first 200 kWh (300 in July and August) are charged at 120.0 won per kWh, the next 200 (150 in summer) at 214.6, and everything above that at 307.3 — each slice at its own rate, never the whole month at the top rate. The basic fee, however, is one figure for the tier the month ends in: 910 won, 1,600 won, or 7,300 won. On top come the climate-environment charge (9.0 won/kWh) and the fuel-adjustment charge (+5.0 won/kWh for 2026 Q4), then VAT at 10% and the 2.7% energy-industry fund.\n\nWorked examples from the published tariff: 300 kWh in an ordinary month is 57,760 won (basic 1,600 + energy 45,460 + climate 2,700 + fuel 1,500 = 51,260, VAT 5,126, fund 1,380). The same 450 kWh costs 85,740 won in July, where the tiers widen to 300/450, but 108,050 won in October, where 50 kWh falls into the top tier and the basic fee jumps to 7,300 won.',
      },
      {
        heading: 'Why one more kWh can cost 6,780 won',
        body: 'Crossing the 400 kWh boundary raises the basic fee from 1,600 to 7,300 won at once, and the kWh that crosses it is billed at 307.3 instead of 214.6. With VAT and the fund on top, 400 → 401 kWh adds 6,780 won; the 200 → 201 step adds 1,040 won. The tool shows the jump whenever you sit on a boundary, and the distance to the next one the rest of the month, because that number decides whether running the dryer tonight is a 300-won or a 7,000-won decision.\n\nWinter and summer add a super-user rate: above 1,000 kWh in December–February or July–August, each extra kWh costs 736.2 won on a low-voltage contract (601.3 on high voltage). A bill that passes 1,000 kWh in January is therefore not just a little larger than the December one.',
      },
      {
        heading: 'Low voltage, high voltage, and what this does not include',
        body: 'Almost every house and villa is on 주택용 저압, the tariff used above. A household supplied at high voltage — typically an apartment complex with its own transformer — pays 730 / 1,260 / 6,060 won in basic fees and 105.0 / 174.0 / 242.3 won per kWh, roughly 12% less for the same usage, so the switch at the top matters.\n\nThe estimate leaves out welfare discounts (16,000 won a month for recipients and registered persons with disabilities, 30% for large families), the 2,500 won TV licence fee that is often bundled into the same bill, apartment common-area allocation, and the prorating KEPCO applies when a meter period straddles two months. It also assumes the whole month sits in one season: a reading taken on the 15th splits July and June usage by days, which is why the paper bill can differ by tens of thousands of won around a seasonal boundary.',
      },
    ],
    faq: [
      {
        q: 'How much is 300 kWh in Korea?',
        a: '57,760 won on a low-voltage contract in an ordinary month: basic 1,600 + energy 45,460 (200 kWh at 120.0 and 100 kWh at 214.6) + climate 2,700 + fuel 1,500, then VAT 5,126 and a 1,380 won fund. In July or August the same 300 kWh stays inside the first tier and costs less.',
      },
      {
        q: 'Why does the bill jump so much between 400 and 401 kWh?',
        a: 'Because the basic fee is set by the tier the month ends in. At 401 kWh it changes from 1,600 to 7,300 won, and the extra kWh is billed at 307.3 instead of 214.6. With VAT and the fund, that one kWh adds 6,780 won.',
      },
      {
        q: 'Do July and August really have different tiers?',
        a: 'Yes. From 1 July to 31 August the first tier runs to 300 kWh and the second to 450 kWh, so 450 kWh stays in tier 2 and costs 85,740 won; the same usage in October costs 108,050 won because 50 kWh enters tier 3 and the basic fee rises to 7,300 won.',
      },
      {
        q: 'What is the fuel-adjustment charge and how often does it change?',
        a: 'It is a per-kWh charge recalculated every quarter within a ±5 won band. For 2026 Q4 it is +5.0 won/kWh, the maximum; the calculated figure was 7.3 but the cap applied. Enter the current figure in the rates panel when a new notice comes out.',
      },
      {
        q: 'My apartment is on a high-voltage contract. Is the estimate wrong?',
        a: 'Use the High voltage switch: basic fees become 730 / 1,260 / 6,060 won and energy 105.0 / 174.0 / 242.3 won per kWh, about 12% below low voltage. The contract type is printed on the bill and on the building’s notice board; if unsure, ask the management office.',
      },
      {
        q: 'Are welfare or large-family discounts included?',
        a: 'No. The estimate is the undiscounted tariff. Recipients, registered persons with disabilities and people of national merit get up to 16,000 won a month off (20,000 in summer), and families with three or more children or five or more members get 30% off up to 16,000 won. KEPCO ON applies them to the actual bill.',
      },
      {
        q: 'Why is the estimate a little different from my bill?',
        a: 'Meter periods rarely match calendar months. If a reading covers 15 June to 14 July, KEPCO splits the usage by days and charges June days at the ordinary tiers and July days at the summer ones. Common-area electricity in an apartment, the TV licence fee and any discount widen the gap further.',
      },
      {
        q: 'What does the next kWh cost?',
        a: 'The tier rate plus the climate and fuel charges, then VAT and the fund: 120.0 + 9 + 5 = 134 before tax, about 151 won in tier 1; 214.6 + 14 = 228.6, about 258 won in tier 2; 307.3 + 14 = 321.3, about 363 won in tier 3. Above 1,000 kWh in summer or winter the super-user rate applies instead.',
      },
    ],
    ui: uiEn,
  },
  ko: {
    title: '전기요금 계산기 — 주택용 누진제 3단계·여름철 구간',
    description:
      '월 사용량(kWh)으로 주택용 전기요금을 계산합니다. 3단계 누진과 여름철 구간, 기본요금, 기후환경·연료비조정, 부가세와 기금까지 고지서 순서대로 보여 줍니다.',
    h1: '전기요금 계산기',
    tagline: '고지서의 사용량만 넣으면 구간별 요금과 청구액, 1kWh 더 쓸 때의 금액까지 나옵니다.',
    name: '전기요금 계산기',
    keywords: ['전기요금 계산기', '전기세 계산', '누진제', '주택용 전기요금', 'kepco', '전기요금 누진구간'],
    howTo: [
      '월 사용량(kWh)을 입력하거나 슬라이더를 움직입니다.',
      '몇 월 사용분인지 고릅니다. 7~8월은 구간이 넓어집니다.',
      '고지서의 계약 종별에 맞춰 저압·고압을 선택합니다.',
      '청구액과 구간별 내역, 다음 1kWh의 요금을 확인합니다.',
    ],
    sections: [
      {
        heading: '청구액은 요금 넷, 세금 둘, 구간 셋으로 만들어집니다',
        body: '전력량요금은 누진입니다. 처음 200kWh(7~8월은 300kWh)는 120.0원, 다음 200kWh(여름 150kWh)는 214.6원, 그 위는 307.3원으로 구간마다 나눠 곱합니다. 사용량 전체에 최고 단가가 붙는 것이 아닙니다. 반면 기본요금은 그 달이 끝난 구간의 금액 하나만 붙습니다. 910원, 1,600원, 7,300원입니다. 여기에 기후환경요금 9.0원/kWh와 연료비조정요금 +5.0원/kWh(2026년 4분기)가 더해지고, 마지막으로 부가가치세 10%와 전력산업기반기금 2.7%가 붙습니다.\n\n공개 요금표로 검산하면 이렇습니다. 기타계절 300kWh는 기본요금 1,600원 + 전력량요금 45,460원 + 기후환경 2,700원 + 연료비 1,500원 = 51,260원이고, 부가세 5,126원과 기금 1,380원을 더해 57,760원입니다. 같은 450kWh가 7월에는 구간이 300·450으로 넓어 85,740원이지만, 10월에는 50kWh가 3단계로 넘어가고 기본요금이 7,300원이 되어 108,050원이 됩니다.',
      },
      {
        heading: '1kWh 차이로 6,780원이 오르는 이유',
        body: '400kWh 경계를 넘으면 기본요금이 1,600원에서 7,300원으로 한 번에 바뀌고, 그 1kWh는 214.6원이 아니라 307.3원으로 계산됩니다. 여기에 부가세와 기금이 붙어 400→401kWh는 6,780원이 늘고, 200→201kWh는 1,040원이 늘어납니다. 이 계산기는 사용량이 경계에 닿으면 그 금액을, 그렇지 않으면 다음 경계까지 남은 양과 넘을 때의 금액을 보여 줍니다. 오늘 건조기를 한 번 더 돌릴지 결정하는 숫자가 바로 이것입니다.\n\n겨울과 여름에는 슈퍼유저 요금이 있습니다. 12~2월과 7~8월에 1,000kWh를 넘긴 부분은 저압 736.2원, 고압 601.3원/kWh입니다. 1월에 1,000kWh를 넘긴 집의 고지서가 12월보다 조금만 큰 것이 아닌 이유입니다.',
      },
      {
        heading: '저압과 고압, 그리고 반영하지 않는 것',
        body: '단독주택과 빌라, 대부분의 가구는 주택용 저압입니다. 아파트처럼 고압으로 일괄 수전해 단지 안에서 변압하는 경우에는 기본요금 730·1,260·6,060원, 전력량요금 105.0·174.0·242.3원/kWh가 적용되어 같은 사용량이라도 12% 안팎 적습니다. 그래서 위쪽 계약 종별 선택이 결과를 바꿉니다.\n\n이 계산기는 복지할인(수급자·등록 장애인 등 월 최대 16,000원, 여름 20,000원), 대가족·3자녀·출산가구 30% 할인, 함께 청구되는 TV 수신료 2,500원, 아파트 공용전기 배분, 검침 기간 일할 계산을 반영하지 않습니다. 한 달이 두 계절에 걸치면 한전이 일수 비례로 나누어 계산하므로, 계절이 바뀌는 달의 실제 고지서와는 차이가 날 수 있습니다.',
      },
    ],
    faq: [
      {
        q: '300kWh 쓰면 전기요금이 얼마인가요?',
        a: '기타계절 저압 기준 57,760원입니다. 기본요금 1,600원, 전력량요금 45,460원(200kWh×120.0 + 100kWh×214.6), 기후환경 2,700원, 연료비 1,500원을 더한 51,260원에 부가세 5,126원과 기금 1,380원이 붙습니다. 7~8월에는 같은 300kWh가 1단계에 머물러 더 적습니다.',
      },
      {
        q: '400kWh에서 401kWh로 넘으면 왜 확 오르나요?',
        a: '기본요금이 그 달이 끝난 구간으로 정해지기 때문입니다. 401kWh가 되면 기본요금이 1,600원에서 7,300원으로 바뀌고, 넘는 1kWh는 214.6원이 아니라 307.3원으로 계산됩니다. 부가세와 기금까지 더하면 6,780원이 늘어납니다.',
      },
      {
        q: '7~8월은 누진 구간이 정말 다른가요?',
        a: '네. 7월 1일부터 8월 31일까지는 1단계가 300kWh, 2단계가 450kWh까지라서 450kWh도 2단계에 머물러 85,740원입니다. 같은 450kWh를 10월에 쓰면 50kWh가 3단계로 넘어가고 기본요금도 7,300원이 되어 108,050원입니다.',
      },
      {
        q: '연료비조정요금은 얼마이고 언제 바뀌나요?',
        a: 'kWh당 ±5원 범위에서 분기마다 다시 정합니다. 2026년 4분기는 상한인 +5.0원/kWh이고, 산정치는 7.3원이었지만 상한이 적용됐습니다. 새 공지가 나오면 위의 단가 입력에서 숫자를 바꿔 넣으면 됩니다.',
      },
      {
        q: '아파트라서 고압인데 계산이 맞나요?',
        a: '계약 종별을 고압으로 바꾸세요. 기본요금 730·1,260·6,060원, 전력량요금 105.0·174.0·242.3원/kWh가 적용되어 저압보다 12% 안팎 적습니다. 계약 종별은 고지서와 단지 게시판에 적혀 있고, 모르면 관리사무소에 확인하면 됩니다.',
      },
      {
        q: '복지할인이나 대가족 할인도 반영되나요?',
        a: '아니요. 할인 전 요금표 그대로 계산합니다. 수급자·등록 장애인·국가유공자는 월 최대 16,000원(여름 20,000원), 3자녀 이상·대가족·출산가구는 30%(월 16,000원 한도) 할인을 받습니다. 실제 청구액은 한전ON에서 확인하세요.',
      },
      {
        q: '계산 결과가 고지서와 조금 다른 이유는 무엇인가요?',
        a: '검침 기간이 달력 한 달과 맞지 않기 때문입니다. 6월 15일부터 7월 14일까지처럼 두 달에 걸치면 한전이 일수 비례로 나눠 6월분은 기타계절로, 7월분은 하계 구간으로 계산합니다. 아파트 공용전기, TV 수신료, 각종 할인도 차이를 만듭니다.',
      },
      {
        q: '1kWh를 더 쓰면 얼마가 오르나요?',
        a: '구간 단가에 기후환경·연료비를 더한 뒤 부가세와 기금을 붙입니다. 1단계는 120.0+14=134원에 세금이 붙어 약 151원, 2단계는 214.6+14=228.6원으로 약 258원, 3단계는 307.3+14=321.3원으로 약 363원입니다. 여름·겨울 1,000kWh 초과분에는 슈퍼유저 단가가 대신 붙습니다.',
      },
    ],
    ui: uiKo,
  },
};
