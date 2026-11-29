/**
 * Markdown editor: the sample renders into the preview on load, a table and a task list
 * render as such, a javascript: link stays text, the draft survives a reload, the copied
 * HTML equals the preview, and the page holds up at 375 px in dark mode.
 */

export default async function (t) {
  const page = t.page;
  await t.open('/markdown-editor');
  await page.waitForTimeout(700);

  // ── 1. The sample is rendered immediately: heading, table, task list, link.
  const preview = page.locator('#md-preview');
  let html = await preview.innerHTML();
  t.assert(/<h1/.test(html), 'the sample heading did not render');
  t.assert(/<table/.test(html), 'the sample table did not render');
  t.assert(/type="checkbox"/.test(html), 'task list items did not render as checkboxes');
  t.assert(/href="https:\/\/example\.com"/.test(html), 'the sample link did not render');
  t.assert(
    /target="_blank"/.test(html) && /rel="noopener noreferrer nofollow"/.test(html),
    'link hardening is missing',
  );

  // ── 2. Typing updates the preview live, including a nested list and inline code.
  await page
    .locator('#md-source')
    .fill('## Draft\n\n- one\n  - nested\n- two\n\nUse `code` and **bold**.\n\n| a | b |\n| --- | ---: |\n| 1 | 2 |');
  await page.waitForTimeout(500);
  html = await preview.innerHTML();
  t.assert(/<h2/.test(html), 'heading did not update');
  t.assert((html.match(/<ul/g) ?? []).length >= 2, 'the nested list was flattened');
  t.assert(/<code/.test(html), 'inline code did not render');
  t.assert(/text-right/.test(html), 'table alignment did not apply');
  const text = await page.locator('main').innerText();
  t.assert(/Words/.test(text) && /Lines/.test(text), 'the stats row is missing');

  // ── 3. Raw HTML is escaped, not executed.
  await page
    .locator('#md-source')
    .fill('<script>window.__pwned = 1</script>\n\n<img src=x onerror="window.__pwned=2">');
  await page.waitForTimeout(400);
  html = await preview.innerHTML();
  t.assert(!/<script/i.test(html), 'a script tag reached the preview');
  t.assert(!/<img/i.test(html), 'an img tag reached the preview');
  t.assert(/&lt;script&gt;/.test(html), 'the script text was not shown as text');
  t.assert((await page.evaluate(() => window.__pwned)) === undefined, 'the injected script ran');

  // ── 4. A javascript: link stays text; a normal link works.
  await page.locator('#md-source').fill('[click](javascript:alert(1)) and [ok](https://example.org)');
  await page.waitForTimeout(400);
  html = await preview.innerHTML();
  t.assert(!/href="javascript:/.test(html), 'a javascript: href was created');
  t.assert(/href="https:\/\/example\.org"/.test(html), 'the safe link did not render');

  // ── 5. Toolbar buttons wrap the selection: bold around the cursor.
  await page.locator('#md-source').fill('hello world');
  await page.locator('#md-source').evaluate((el) => {
    el.focus();
    el.setSelectionRange(6, 11);
  });
  await page.getByRole('button', { name: 'Bold', exact: true }).click();
  await page.waitForTimeout(300);
  t.assert(
    (await page.locator('#md-source').inputValue()) === 'hello **world**',
    `bold did not wrap the selection: ${await page.locator('#md-source').inputValue()}`,
  );

  // ── 6. Ctrl/⌘+B works from the keyboard.
  await page.locator('#md-source').press('Control+a');
  await page.locator('#md-source').press('Control+b');
  await page.waitForTimeout(300);
  t.assert((await page.locator('#md-source').inputValue()).startsWith('**'), 'the Ctrl+B shortcut did nothing');

  // ── 7. The draft survives a reload.
  await page.locator('#md-source').fill('# Kept\n\nThis draft should come back.');
  await page.waitForTimeout(700);
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('astro-island:not([ssr])', { timeout: 20_000 }).catch(() => {});
  await page.waitForTimeout(800);
  t.assert(
    (await page.locator('#md-source').inputValue()).includes('This draft should come back.'),
    'a reload lost the draft',
  );

  // ── 8. Copied HTML equals the preview.
  await page.getByRole('button', { name: 'Copy HTML', exact: true }).click();
  await page.waitForTimeout(300);
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  const rendered = await preview.innerHTML();
  t.assert(copied.replace(/\s+/g, '') === rendered.replace(/\s+/g, ''), 'the copied HTML differs from the preview');

  // ── 9. Download saves a .md file with the source.
  const file = await t.download(() => page.getByRole('button', { name: 'Download .md', exact: true }).click());
  t.assert(file.name === 'document.md', `unexpected filename ${file.name}`);
  t.assert(file.bytes.toString('utf8').includes('# Kept'), 'the downloaded file does not hold the source');

  // ── 10. The Korean page labels the panes in Korean and opens with a Korean sample.
  await page.addInitScript(() => localStorage.clear());
  await t.open('/ko/markdown-editor');
  await page.waitForTimeout(700);
  t.assert(/미리보기/.test(await page.locator('main').innerText()), 'the Korean page kept English labels');
  t.assert(
    (await page.locator('#md-source').inputValue()).includes('릴리스 노트'),
    'the Korean page opened with the English sample',
  );
  await page.locator('#md-source').fill('## 제목\n\n**굵게** 그리고 `코드`');
  await page.waitForTimeout(400);
  const koHtml = await page.locator('#md-preview').innerHTML();
  t.assert(/제목/.test(koHtml) && /<strong/.test(koHtml), 'the Korean draft did not render');

  // ── 11. 375 px dark mode: panes stack, preview does not overflow.
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForTimeout(400);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  t.assert(wide <= 1, `the page scrolls sideways by ${wide}px at 375px`);
  t.assert(!t.errors.page.length, `page error: ${t.errors.page[0]}`);
  t.assert(!t.errors.console.length, `console error: ${t.errors.console[0]}`);
}
