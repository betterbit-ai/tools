/**
 * Clothing size converter: a Korean label must produce the US/UK/EU/JP row, the US side must
 * convert back, a bust measurement must pick a size with the distance to the next one, and
 * jeans and men’s charts must switch cleanly. Also checks 375 px and the Korean page.
 */

const result = (page) => page.locator('#cl-result').innerText();

export default async function (t) {
  const page = t.page;
  await t.open('/clothing-size-converter');
  await page.waitForTimeout(700);

  // ── 1. The default Korean 66 is converted across every column.
  let text = await result(page);
  t.assert(/\bM\b/.test(text), `the letter size is missing: ${text}`);
  t.assert(/8–10/.test(text), `US 8–10 is missing: ${text}`);
  t.assert(/12–14/.test(text), `UK 12–14 is missing: ${text}`);
  t.assert(/38–40/.test(text), `EU 38–40 is missing: ${text}`);
  t.assert(/11–13/.test(text), `JP 11–13 is missing: ${text}`);
  t.assert(/90–95 cm/.test(text), `the bust range is missing: ${text}`);

  // ── 2. The whole chart is on the page and exactly one row is highlighted.
  const highlighted = await page.locator('#cl-rows tr.bg-accent-soft').count();
  t.assert(highlighted === 1, `expected one highlighted row, found ${highlighted}`);

  // ── 3. Picking a US size converts back to the Korean label.
  await page.selectOption('#cl-region', 'us');
  await page.selectOption('#cl-size', '4–6');
  await page.waitForTimeout(300);
  text = await result(page);
  t.assert(/55/.test(text), `US 4–6 did not convert to Korean 55: ${text}`);
  t.assert(/36/.test(text), `EU 36 is missing for US 4–6: ${text}`);

  // ── 4. Measurement mode picks the size and says how far the next one is.
  await page.getByRole('radio', { name: 'My measurement', exact: true }).click();
  await page.locator('#cl-measure').fill('92');
  await page.waitForTimeout(400);
  text = await page.locator('#cl-result').innerText();
  t.assert(/\bM\b/.test(text), `a 92 cm bust did not land on M: ${text}`);
  t.assert(/4 cm more/.test(text), `the gap to the next size is missing: ${text}`);

  // ── 5. A value between ranges is reported as between sizes, not as exact.
  await page.locator('#cl-measure').fill('89.5');
  await page.waitForTimeout(400);
  text = await page.locator('#cl-result').innerText();
  t.assert(/between sizes/.test(text), `89.5 cm was not reported as between sizes: ${text}`);

  // ── 6. Inches convert to centimetres for the lookup.
  await page.getByRole('radio', { name: 'inch', exact: true }).click();
  await page.locator('#cl-measure').fill('33');
  await page.waitForTimeout(400);
  text = await page.locator('#cl-result').innerText();
  t.assert(/83\.8 cm/.test(text), `33 inches was not converted to 83.8 cm: ${text}`);
  t.assert(/\bS\b/.test(text), `83.8 cm did not land on S: ${text}`);

  // ── 7. A bad value shows an inline error and no result.
  await page.locator('#cl-measure').fill('abc');
  await page.waitForTimeout(300);
  t.assert(/Enter a number/.test(await page.locator('main').innerText()), 'invalid input was not reported');
  t.assert((await page.locator('#cl-result').count()) === 0, 'a result was shown for invalid input');

  // ── 8. The jeans chart asks for a waist and switches the columns.
  await page.getByRole('radio', { name: 'cm', exact: true }).click();
  await page.selectOption('#cl-garment', 'women-bottoms');
  await page.waitForTimeout(400);
  const headers = await page.locator('#cl-rows').locator('xpath=preceding-sibling::thead[1]').innerText();
  t.assert(/Jeans/.test(headers) && /Waist/.test(headers), `jeans columns are wrong: ${headers}`);
  t.assert(!/Bust/.test(headers), `the bust column survived the garment change: ${headers}`);
  await page.locator('#cl-measure').fill('65');
  await page.waitForTimeout(400);
  text = await page.locator('#cl-result').innerText();
  t.assert(/26/.test(text), `a 65 cm waist did not land on jeans 26: ${text}`);

  // ── 9. Men’s tops use the chest number.
  await page.selectOption('#cl-garment', 'men-tops');
  await page.waitForTimeout(400);
  t.assert(
    /Chest/.test(await page.locator('#cl-rows').locator('xpath=preceding-sibling::thead[1]').innerText()),
    'the men’s chart shows no chest column',
  );
  await page.locator('#cl-measure').fill('100');
  await page.waitForTimeout(400);
  text = await page.locator('#cl-result').innerText();
  t.assert(/100/.test(text) && /50/.test(text), `a 100 cm chest did not land on KR 100 / EU 50: ${text}`);

  // ── 10. The Korean page speaks Korean and converts a Korean label.
  await t.open('/ko/clothing-size-converter');
  await page.waitForTimeout(700);
  text = await page.locator('main').innerText();
  t.assert(/옷 종류/.test(text) && /가슴둘레/.test(text), 'the Korean page kept English labels');
  await page.getByRole('radio', { name: '아는 사이즈로', exact: true }).click();
  await page.selectOption('#cl-garment', 'women-tops');
  await page.selectOption('#cl-region', 'kr');
  await page.selectOption('#cl-size', '77');
  await page.waitForTimeout(300);
  t.assert(/77/.test(await result(page)), 'the Korean page did not convert size 77');

  // ── 12. 375 px dark mode: no sideways page scroll, no errors.
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForTimeout(400);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  t.assert(wide <= 1, `the page scrolls sideways by ${wide}px at 375px`);
  t.assert(!t.errors.page.length, `page error: ${t.errors.page[0]}`);
}
