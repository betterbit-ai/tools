/**
 * Code diff: the sample must render a side-by-side diff with line numbers and syntax
 * colours, a changed word must be marked inside the row, ignore-whitespace must remove a
 * formatting-only change, the patch must contain the +/- lines, and the mode must switch to
 * unified. Plus the Korean page and 375 px dark mode.
 */

export default async function (t) {
  const page = t.page;
  await t.open('/diff-checker-code');
  await page.waitForTimeout(900);

  // ── 1. The sample renders with line numbers on both sides and inserted/deleted rows.
  let html = await page.locator('#dc-rows').innerHTML();
  t.assert(/<tr/.test(html), 'the diff table is empty');
  t.assert(/bg-success-soft/.test(html), 'added words are not marked');
  let text = await page.locator('#dc-rows').innerText();
  t.assert(/function total/.test(text), 'the original function is missing');
  t.assert(/taxRate/.test(text), 'the changed function is missing');

  // ── 1b. A removed line gets the removal background.
  await page.locator('#dc-left').fill('a\nb');
  await page.locator('#dc-right').fill('a');
  await page.waitForTimeout(600);
  html = await page.locator('#dc-rows').innerHTML();
  t.assert(/bg-danger-soft/.test(html), 'a removed row is not marked');

  // ── 2. Syntax highlighting colours keywords and strings.
  await page.getByRole('button', { name: 'Sample', exact: true }).click();
  await page.waitForTimeout(600);
  html = await page.locator('#dc-rows').innerHTML();
  t.assert(/text-accent/.test(html), 'keywords are not highlighted');
  await page.locator('#dc-left').fill('const s = "hi";');
  await page.locator('#dc-right').fill('const s = "hello";');
  await page.waitForTimeout(600);
  t.assert(/text-success/.test(await page.locator('#dc-rows').innerHTML()), 'strings are not highlighted');

  // ── 3. Changed words inside a replaced line are marked.
  await page.locator('#dc-left').fill('const a = 10;\nconst b = 20;');
  await page.locator('#dc-right').fill('const a = 11;\nconst b = 20;');
  await page.waitForTimeout(600);
  html = await page.locator('#dc-rows').innerHTML();
  t.assert(/bg-success-soft|bg-danger-soft/.test(html), 'the changed word is not marked');
  const marked = await page.evaluate(() =>
    [...document.querySelectorAll('#dc-rows span[class*="bg-success-soft"]')].map((el) => el.textContent?.trim()),
  );
  t.assert(
    marked.some((value) => value === '11'),
    `the changed value is not marked: ${JSON.stringify(marked)}`,
  );

  // ── 4. The stats count added and removed lines.
  const stats = await page.locator('main').innerText();
  t.assert(/Added lines/.test(stats) && /Removed lines/.test(stats), 'the stats row is missing');

  // ── 5. A formatting-only change disappears with "Ignore all" whitespace.
  await page.locator('#dc-left').fill('if (x) {\n  run();\n}');
  await page.locator('#dc-right').fill('if (x) {\n    run();\n}');
  await page.waitForTimeout(600);
  t.assert(!/identical/.test(await page.locator('main').innerText()), 'the indentation change was ignored by default');
  await page.getByRole('radio', { name: 'Ignore all', exact: true }).click();
  await page.waitForTimeout(500);
  t.assert(/identical/.test(await page.locator('main').innerText()), 'ignore-whitespace did not make the texts equal');

  // ── 6. Case can be ignored too.
  await page.getByRole('radio', { name: 'Exact', exact: true }).click();
  await page.locator('#dc-left').fill('Total');
  await page.locator('#dc-right').fill('total');
  await page.waitForTimeout(600);
  t.assert(!/identical/.test(await page.locator('main').innerText()), 'case difference was ignored by default');
  await page.getByText('Ignore case', { exact: true }).click();
  await page.waitForTimeout(500);
  t.assert(/identical/.test(await page.locator('main').innerText()), 'ignore case did not make the texts equal');
  await page.getByText('Ignore case', { exact: true }).click();

  // ── 7. The patch holds a hunk and the changed lines.
  await page.locator('#dc-left').fill('a\nb\nc');
  await page.locator('#dc-right').fill('a\nB\nc');
  await page.waitForTimeout(600);
  await page.getByRole('button', { name: 'Copy patch', exact: true }).click();
  await page.waitForTimeout(300);
  const patch = await page.evaluate(() => navigator.clipboard.readText());
  t.assert(patch.startsWith('--- original'), `patch header missing: ${patch.slice(0, 40)}`);
  t.assert(/@@ -\d+,\d+ \+\d+,\d+ @@/.test(patch), 'patch has no hunk header');
  t.assert(/-b/.test(patch) && /\+B/.test(patch), 'patch does not contain the changed lines');

  // ── 8. Download gives a .patch file.
  const file = await t.download(() => page.getByRole('button', { name: 'Download .patch', exact: true }).click());
  t.assert(file.name === 'changes.patch', `unexpected filename ${file.name}`);
  t.assert(file.bytes.toString('utf8').includes('+B'), 'the downloaded patch is wrong');

  // ── 9. Unified view switches the table to one column of +/- lines.
  await page.getByRole('radio', { name: 'Unified', exact: true }).click();
  await page.waitForTimeout(400);
  text = await page.locator('#dc-rows').innerText();
  t.assert(/−/.test(text) && /\+/.test(text), `unified marks are missing: ${text.slice(0, 60)}`);

  // ── 10. Language can be forced and the highlighting follows.
  await page.getByRole('radio', { name: 'Side by side', exact: true }).click();
  await page.selectOption('#dc-language', 'python');
  await page.locator('#dc-left').fill('def f():\n    return 1');
  await page.locator('#dc-right').fill('def f():\n    return 2');
  await page.waitForTimeout(600);
  html = await page.locator('#dc-rows').innerHTML();
  t.assert(/text-accent/.test(html), 'the Python keyword was not highlighted');

  // ── 11. The Korean page works and labels the columns in Korean.
  await t.open('/ko/diff-checker-code');
  await page.waitForTimeout(900);
  text = await page.locator('main').innerText();
  t.assert(/원본/.test(text) && /변경본/.test(text), 'the Korean page kept English labels');
  t.assert(/추가 줄/.test(text), 'the Korean stats are missing');

  // ── 12. 375 px dark mode: no sideways page scroll, no errors.
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForTimeout(400);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  t.assert(wide <= 1, `the page scrolls sideways by ${wide}px at 375px`);
  t.assert(!t.errors.page.length, `page error: ${t.errors.page[0]}`);
}
