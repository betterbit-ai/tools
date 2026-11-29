/**
 * Korean electricity bill: the published worked examples must come out exactly (57,760 /
 * 85,740 / 108,050), the boundary jump must be shown, high voltage must be cheaper, the
 * super-user tier must appear above 1,000 kWh in July, and the Korean page must read Korean.
 */

const total = async (page) => (await page.locator('#eb-total').innerText()).replace(/\s/g, '');
const setUsage = async (page, kwh) => {
  await page.locator('#eb-usage').fill(String(kwh));
  await page.waitForTimeout(350);
};

export default async function (t) {
  const page = t.page;
  await t.open('/electricity-bill-kr');
  await page.waitForTimeout(700);

  // ── 1. 350 kWh in the default (non-summer) month is 70,640 won.
  t.assert((await total(page)) === '70,640원', `default total is ${await total(page)}`);

  // ── 2. 300 kWh reproduces KEPCO's worked example line by line.
  await setUsage(page, 300);
  t.assert((await total(page)) === '57,760원', `300 kWh is ${await total(page)}`);
  let breakdown = await page.locator('#eb-breakdown').innerText();
  t.assert(/1,600원/.test(breakdown), 'the 1,600 won basic fee is missing');
  t.assert(/45,460원/.test(breakdown), 'the 45,460 won energy charge is missing');
  t.assert(/2,700원/.test(breakdown), 'the climate charge is missing');
  t.assert(/1,500원/.test(breakdown), 'the fuel charge is missing');
  t.assert(/5,126원/.test(breakdown), 'VAT is missing');
  t.assert(/1,380원/.test(breakdown), 'the 2.7% fund is missing');

  // ── 3. The tier split is shown per slice.
  let tiers = await page.locator('#eb-tiers').locator('xpath=following-sibling::ul[1]').innerText();
  t.assert(/200kWh/.test(tiers) && /100kWh/.test(tiers), `tier slices are wrong: ${tiers}`);
  t.assert(/214\.6/.test(tiers), 'the second tier rate is missing');

  // ── 4. July widens the tiers: 450 kWh is 85,740 won.
  await page.selectOption('#eb-month', '7');
  await setUsage(page, 450);
  t.assert((await total(page)) === '85,740원', `450 kWh in July is ${await total(page)}`);
  t.assert(/tiers at 300 \/ 450/.test(await page.locator('main').innerText()), 'the summer tier limits are not named');
  const summerTiers = await page.locator('#eb-tiers').locator('xpath=following-sibling::ul[1]').innerText();
  t.assert(/300kWh/.test(summerTiers) && /150kWh/.test(summerTiers), `the summer slices are wrong: ${summerTiers}`);

  // ── 5. The same usage in October costs 108,050 won.
  await page.selectOption('#eb-month', '10');
  await page.waitForTimeout(300);
  t.assert((await total(page)) === '108,050원', `450 kWh in October is ${await total(page)}`);

  // ── 6. The boundary jump at 400 kWh is 6,780 won, and the note names it.
  await setUsage(page, 400);
  const note = await page.locator('main').innerText();
  t.assert(/6,780/.test(note), 'the 6,780 won boundary jump is not shown');

  // ── 7. 200 kWh shows the smaller 1,040 won jump.
  await setUsage(page, 200);
  t.assert(/1,040/.test(await page.locator('main').innerText()), 'the 200 kWh boundary jump is missing');

  // ── 8. High voltage is cheaper for the same usage.
  const lowTotal = await total(page);
  await page.getByRole('radio', { name: 'High voltage', exact: true }).click();
  await page.waitForTimeout(300);
  const highTotal = await total(page);
  t.assert(highTotal !== lowTotal, 'high voltage did not change the bill');
  const toWon = (text) => Number(text.replace(/[^\d]/g, ''));
  t.assert(toWon(highTotal) < toWon(lowTotal), `high voltage is not cheaper: ${highTotal} vs ${lowTotal}`);
  t.assert(/730원/.test(await page.locator('#eb-breakdown').innerText()), 'the high-voltage basic fee is missing');
  await page.getByRole('radio', { name: 'Low voltage', exact: true }).click();
  await page.waitForTimeout(300);

  // ── 9. January above 1,000 kWh adds the super-user tier.
  await page.selectOption('#eb-month', '1');
  await setUsage(page, 1200);
  tiers = await page.locator('#eb-tiers').locator('xpath=following-sibling::ul[1]').innerText();
  t.assert(/Super-user/.test(tiers), `the super-user tier is missing: ${tiers}`);
  t.assert(/736\.2/.test(tiers), 'the super-user rate is missing');

  // ── 10. A changed fuel rate changes the total, and reset restores it.
  const before = await total(page);
  await page.locator('summary', { hasText: 'Enter this quarter' }).first().click();
  await page.locator('#eb-fuel').fill('0');
  await page.waitForTimeout(300);
  const withoutFuel = await total(page);
  t.assert(withoutFuel !== before, 'editing the fuel rate did nothing');
  t.assert(toWon(withoutFuel) < toWon(before), 'removing the fuel charge did not lower the bill');
  await page.getByRole('button', { name: 'Reset to defaults', exact: true }).click();
  await page.waitForTimeout(300);
  t.assert((await total(page)) === before, 'reset did not restore the default rates');

  // ── 11. The month table shows July and August cheapest for the same usage.
  await page.selectOption('#eb-month', '4');
  await setUsage(page, 450);
  const months = await page.locator('#eb-months').innerText();
  t.assert(/85,740원/.test(months), `the July row is missing: ${months.slice(0, 80)}`);
  t.assert(/108,050원/.test(months), 'the October row is missing');

  // ── 12. The Korean page is in Korean and uses the Korean tier labels.
  await t.open('/ko/electricity-bill-kr');
  await page.waitForTimeout(700);
  t.assert(/월 사용량/.test(await page.locator('main').innerText()), 'the Korean page kept English labels');
  t.assert(/1단계/.test(await page.locator('main').innerText()), 'Korean tier labels are missing');

  // ── 13. 375 px dark mode.
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForTimeout(400);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  t.assert(wide <= 1, `the page scrolls sideways by ${wide}px at 375px`);
  t.assert(!t.errors.page.length, `page error: ${t.errors.page[0]}`);
}
