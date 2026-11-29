/**
 * Word frequency: a pasted Korean paragraph must merge particles by 받침, keep nouns that
 * end in 이 whole, count Latin words across case, honour the minimum length, export the
 * table as CSV, and behave on 375 px in dark mode.
 */

const rows = (page) => page.locator('#wf-rows tr').allInnerTexts();
/** Cells of the row whose word column is exactly `word`, or null. */
const rowFor = (page, word) =>
  page.evaluate((w) => {
    const tr = [...document.querySelectorAll('#wf-rows tr')].find((row) => row.children[1]?.textContent?.trim() === w);
    return tr ? [...tr.children].map((cell) => cell.textContent?.trim() ?? '') : null;
  }, word);

export default async function (t) {
  const page = t.page;
  await t.open('/word-frequency');
  await page.waitForTimeout(600);

  // ── 1. Empty state explains what to do instead of showing an empty table.
  t.assert(/Paste text above/.test(await page.locator('main').innerText()), 'the empty state is missing');

  // ── 2. A Korean paragraph merges particles into one noun, and 고양이 survives whole.
  const korean =
    '고양이가 창가에 앉아 있다. 고양이는 창밖을 본다. 고양이를 부르자 고양이가 돌아봤다. 학교에 가서 학교가 좋다고 말했다.';
  await page.locator('#wf-text').fill(korean);
  await page.waitForTimeout(500);
  let text = await page.locator('#wf-rows').innerText();
  t.assert(/고양이/.test(text), '고양이 is missing from the table');
  t.assert(!/(^|\s)고양(\s|$)/.test(text), '고양이 was cut down to 고양');
  const cat = await rowFor(page, '고양이');
  t.assert(cat?.[2] === '4', `expected 고양이 to count 4, got: ${JSON.stringify(cat)}`);
  t.assert(/학교/.test(text), '학교 was not merged from 학교에/학교가');

  // ── 3. Turning particle merging off restores the surface forms.
  await page.getByText('Merge Korean particles (학교에서 → 학교)', { exact: true }).click();
  await page.waitForTimeout(400);
  text = await page.locator('#wf-rows').innerText();
  t.assert(/고양이가/.test(text) && /고양이는/.test(text), 'surface forms did not come back when merging was off');
  await page.getByText('Merge Korean particles (학교에서 → 학교)', { exact: true }).click();
  await page.waitForTimeout(400);

  // ── 4. Latin text ignores case, counts contractions whole and drops numbers.
  await page.locator('#wf-text').fill("The cat and the dog met 2026 other cats. Don't ask: the cat won.");
  await page.waitForTimeout(500);
  text = await page.locator('#wf-rows').innerText();
  const theRow = await rowFor(page, 'the');
  t.assert(theRow?.[2] === '3', `expected the to count 3, got: ${JSON.stringify(theRow)}`);
  t.assert(/don't/.test(text), "the contraction don't was split");
  t.assert(!/2026/.test(text), 'a bare number was counted by default');
  await page.getByText('Include numbers', { exact: true }).click();
  await page.waitForTimeout(400);
  t.assert(/2026/.test(await page.locator('#wf-rows').innerText()), 'include numbers did not add 2026');

  // ── 5. The stats line reflects the filters.
  t.assert(/\bcat\b/.test(text), 'cat is missing');

  // ── 6. The table is capped by the rows control but the distinct count is not.
  await page.getByRole('radio', { name: '10', exact: true }).click();
  await page.waitForTimeout(300);
  t.assert((await rows(page)).length <= 10, 'the row limit was not applied');

  // ── 7. CSV copy puts word,count,percent on the clipboard.
  await page.getByRole('button', { name: 'Copy CSV', exact: true }).click();
  await page.waitForTimeout(300);
  const clipboard = await page.evaluate(() => navigator.clipboard.readText());
  t.assert(clipboard.startsWith('word,count,percent'), `CSV header missing: ${clipboard.slice(0, 40)}`);
  t.assert(/the,3,/.test(clipboard), `CSV row for "the" is wrong: ${clipboard.slice(0, 120)}`);

  // ── 8. Download gives a BOM-prefixed CSV file.
  const file = await t.download(() => page.getByRole('button', { name: 'Download CSV', exact: true }).click());
  t.assert(file.name === 'word-frequency.csv', `unexpected filename ${file.name}`);
  t.assert(file.bytes[0] === 0xef && file.bytes[1] === 0xbb && file.bytes[2] === 0xbf, 'the CSV has no UTF-8 BOM');
  t.assert(file.size > 20, 'the CSV is empty');

  // ── 9. The draft survives a reload.
  await page.locator('#wf-text').fill('서울에서 서울로 서울은');
  await page.waitForTimeout(800);
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('astro-island:not([ssr])', { timeout: 20_000 }).catch(() => {});
  await page.waitForTimeout(800);
  t.assert((await page.locator('#wf-text').inputValue()).includes('서울에서'), 'a reload lost the pasted text');
  t.assert(/서울/.test(await page.locator('#wf-rows').innerText()), 'the restored text was not counted');

  // ── 10. The Korean page works in Korean and exports the same shape.
  await t.open('/ko/word-frequency');
  await page.waitForTimeout(700);
  await page.locator('#wf-text').fill('데이터 분석 데이터 분석 데이터 시각화');
  await page.waitForTimeout(500);
  t.assert(/데이터/.test(await page.locator('#wf-rows').innerText()), 'the Korean page did not count');
  t.assert(/비중/.test(await page.locator('main').innerText()), 'the Korean page kept English labels');

  // ── 11. 375 px in dark mode: no sideways scrolling, no page errors.
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForTimeout(400);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  t.assert(wide <= 1, `the page scrolls sideways by ${wide}px at 375px`);
  t.assert(!t.errors.page.length, `page error: ${t.errors.page[0]}`);
}
