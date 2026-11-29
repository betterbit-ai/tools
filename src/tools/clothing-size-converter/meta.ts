import type { ToolMeta } from '../types';

export const meta: ToolMeta = {
  slug: 'clothing-size-converter',
  category: 'converter',
  icon: 'convert',
  added: '2026-11-29',
  updated: '2026-11-29',
  edges: ['usability', 'features', 'design'],
  competitors: [
    {
      name: '짬을 내어! 여성 옷 사이즈 환산표',
      url: 'https://www.jjam.kr/size/women/',
      weakness:
        'The women’s table prints 90 (66) twice — once with S and once with M — so one Korean label has two letter answers and the page never says which to take; men’s and jeans sizes live on separate pages. (Strength: it accepts bust, waist and hip measurements and shows the row that matches.)',
    },
    {
      name: '픽사이트 의류 사이즈 변환표',
      url: 'https://www.fixight.com/tools/clothing-size',
      weakness:
        'The women’s chart is six letter rows with no UK column and no body-measurement ranges, so someone who knows only a 66 or a 90 cm bust has nothing to enter. (Strength: children’s clothing, shoes and hats on the same page.)',
    },
    {
      name: 'Apparel Search Clothing Size Conversion Chart',
      url: 'https://www.apparelsearch.com/clothing-size-conversion-chart.htm',
      weakness:
        'A static article: you read across nine rows by eye and there is no field for a size or a measurement, so nothing is converted for you and nothing is checked for the row you meant. (Strength: it explains the German-size offset and warns about vanity sizing.)',
    },
    {
      name: 'spacenode 옷 사이즈 변환표',
      url: 'https://spacenodehq.com/ko/tools/clothing-size/',
      weakness:
        'Its women’s chart maps 44 to US 2 and 66 to US 6, one US size below the international comparison chart, with no note on which table it follows, and it shows no measurement ranges. (Strength: a bra-size block alongside the clothing chart.)',
    },
  ],
  related: ['shoe-size-converter', 'bmi-calculator', 'weight-converter'],
};
