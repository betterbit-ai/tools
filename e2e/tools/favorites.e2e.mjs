/** Site feature, not a tool: starring a tool lists it at the top of the home page until it is unstarred. */
export default async function (t) {
  const { page } = t;
  const star = (name) => page.getByRole('button', { name, exact: true });
  const section = page.locator('#favorite-tools');
  const names = () => section.getByRole('link').allInnerTexts();

  // Ads and analytics are irrelevant here and slow down every page load.
  await page.route(
    (url) => url.origin !== new URL(t.base).origin,
    (route) => route.abort(),
  );

  // t.open() would wait for a tool island, which the home page doesn't have.
  await page.goto(`${t.base}/`);
  t.assert(!(await section.isVisible()), 'favorites must be hidden before anything is starred');

  await t.open('/timer');
  t.assert((await star('Favorite').getAttribute('aria-pressed')) === 'false', 'star starts off');
  await star('Favorite').focus();
  await page.keyboard.press('Enter');
  t.assert((await star('Favorite').getAttribute('aria-pressed')) === 'true', 'Enter turns the star on');
  await page.reload();
  t.assert((await star('Favorite').getAttribute('aria-pressed')) === 'true', 'star survives a reload');

  await t.open('/ko/word-counter');
  await star('즐겨찾기').click();

  await page.goto(`${t.base}/ko`);
  t.assert((await names()).length === 2, `expected 2 favorites, got ${await names()}`);
  const hrefs = await section.getByRole('link').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  t.assert(hrefs.join() === '/ko/timer,/ko/word-counter', `localized links in starred order, got ${hrefs}`);
  const top = (await section.boundingBox()).y;
  const h1Top = (await page.locator('h1').boundingBox()).y;
  t.assert(top < h1Top, 'favorites sit above everything else on the home page');

  await section.getByRole('link').first().click();
  await page.waitForURL('**/ko/timer');
  await star('즐겨찾기').click();
  await page.goBack();
  await page.waitForFunction(() => document.querySelectorAll('#favorite-tools a').length === 1);

  // Corrupt data and slugs of tools that no longer exist must not break the page.
  for (const bad of ['{', 'null', '["no-such-tool", 3]']) {
    await page.evaluate((value) => localStorage.setItem('betterbit.favorite-tools', value), bad);
    await page.reload();
    t.assert(!(await section.isVisible()), `favorites stay hidden for stored value ${bad}`);
  }

  // Blocked storage: say so instead of pretending the star was saved.
  await t.open('/timer');
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error('blocked');
    };
  });
  await star('Favorite').click();
  await t.waitForText(/could not be saved/, 3000);
  t.assert((await star('Favorite').getAttribute('aria-pressed')) === 'false', 'star stays off when saving fails');
}
