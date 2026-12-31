// Optional browser regression checks for the generated local site.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const home = process.env.PORTFOLIO_TEST_URL || new URL('../index.html', import.meta.url).href;
const browser = await chromium.launch();
const errors = [];

async function visit(options, hash = '') {
  const page = await browser.newPage({reducedMotion: 'reduce', ...options});
  page.setDefaultTimeout(3500);
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(home + hash);
  return page;
}

async function checkWorks(touch) {
  const viewport = touch ? {width: 390, height: 844} : {width: 1440, height: 900};
  const page = await visit({viewport, isMobile: touch, hasTouch: touch});
  const grid = page.locator('.works-grid');
  const cards = grid.locator('.work');
  const buttons = grid.locator('button.work-image');
  const dialog = page.locator('#work-dialog');
  const preview = page.locator('#work-preview');
  const titles = await cards.locator('h3 a').evaluateAll(links => links.map(a => a.firstChild.textContent));
  assert(titles.length > 0);
  assert.equal(await buttons.count(), titles.length);
  assert.equal(await grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length), touch ? 2 : 4);

  for (const [i, title] of titles.entries()) {
    const button = buttons.nth(i);
    if (touch) {
      await button.tap();
    } else {
      await button.scrollIntoViewIfNeeded();
      await button.hover();
      await preview.waitFor();
      assert.equal(await preview.locator('h3').textContent(), title);
      const box = await preview.boundingBox();
      const tile = await button.boundingBox();
      assert(box.x >= 0 && box.y >= 0 && box.x + box.width <= viewport.width && box.y + box.height <= viewport.height);
      assert(box.x >= tile.x + tile.width || box.x + box.width <= tile.x);
      await button.click();
    }
    await dialog.waitFor();
    assert.equal(await dialog.locator('h2').textContent(), title);
    assert.equal(await dialog.locator('.description').textContent(), await cards.nth(i).locator('.description').textContent());
    assert.equal(await dialog.locator('figcaption').count(), await cards.nth(i).locator('figcaption').count());
    await dialog.locator('img').evaluate(img => img.decode());
    assert.equal(new URL(page.url()).hash, '#' + await cards.nth(i).getAttribute('id'));
    if (touch) await page.locator('[data-close]').tap();
    else await page.keyboard.press('Escape');
    await dialog.waitFor({state: 'hidden'});
  }
  if (!touch) {
    await page.mouse.move(0, 0);
    await page.locator('#search').fill('PixOrb');
    const matches = page.locator('.work:visible');
    const total = await matches.count();
    assert(total > 1 && total < titles.length);
    await page.locator('#year').focus();
    await page.keyboard.press('Tab');
    await preview.waitFor();
    await page.keyboard.press('Enter');
    await dialog.waitFor();
    await page.keyboard.press('ArrowLeft');
    assert.equal(new URL(page.url()).hash, '#' + await matches.last().getAttribute('id'));
    await page.keyboard.press('ArrowRight');
    assert.equal(new URL(page.url()).hash, '#' + await matches.first().getAttribute('id'));
    await page.goBack();
    await dialog.waitFor({state:'hidden'});
    assert.equal(await matches.count(), total);
    await page.goForward();
    await dialog.waitFor();
    await page.locator('[data-close]').click();
    await dialog.waitFor({state:'hidden'});
    await page.locator('#search').fill('');
    await page.locator('#year').selectOption('2026');
    assert(await matches.count() > 0);
    assert(await matches.evaluateAll(items => items.every(item => item.dataset.year === '2026')));
    await page.goto(home + '#work-pixorb');
    await dialog.waitFor();
    assert.match(await dialog.locator('h2').textContent(), /PixOrb/);
  }
  await page.locator('#work-dialog').evaluate(dialog => { if (dialog.open) dialog.querySelector('[data-close]').click(); });
  await dialog.waitFor({state:'hidden'});
  for (const id of ['research', 'publications', 'production']) {
    const tab = page.locator('[data-work-section="' + id + '"]');
    await tab.click();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await tab.getAttribute('aria-current'), 'location', id);
    if (id !== 'production') {
      const tabs = await page.locator('.navigation').boundingBox();
      const bar = await page.locator('.works-navigation').boundingBox();
      const section = await page.locator('#' + id).boundingBox();
      assert(Math.abs(tabs.y) < 1 && Math.abs(bar.y - tabs.height) < 1, 'Stacked navigation');
      assert(section.y >= bar.y + bar.height - 1, 'Works anchor covered by tabs');
    } else {
      assert(await page.locator('#search').evaluate(el => {
        const rect = el.getBoundingClientRect();
        return document.elementFromPoint(rect.x + 8, rect.y + 8) === el;
      }), 'Search reachable after returning to production');
    }
  }
  await page.close();
}

async function checkSections(width) {
  const touch = width < 600;
  const page = await visit({viewport: {width, height: 844}, isMobile: touch, hasTouch: touch});
  const click = locator => touch ? locator.tap() : locator.click();
  const works = await page.locator('#works').boundingBox();
  const tabs = page.locator('.navigation');
  assert(works.width <= 1280);
  for (const id of ['about','talks','awards','contact','for-ai']) {
    await click(page.locator('[data-section="' + id + '"]'));
    const panel = page.locator('#' + id);
    const box = await panel.boundingBox();
    assert.equal(box.x, works.x, id + ' left margin');
    assert.equal(box.width, works.width, id + ' content width');
    assert.equal(box.y, works.y, id + ' top margin');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (id === 'about') {
      const profile = await panel.locator('.about-content').boundingBox();
      const history = await panel.locator('.profile-history').boundingBox();
      assert(profile.width <= 736 && profile.x === history.x);
      assert(history.y >= profile.y + profile.height);
      await page.evaluate(() => scrollTo(0, 440));
      assert(Math.abs((await tabs.boundingBox()).y) < 1);
    }
    if (id === 'talks') {
      const first = panel.locator('details').first();
      const summary = first.locator('summary');
      if (touch) await summary.tap();
      else await summary.press('Enter');
      assert(await first.locator('.description').isVisible());
      await click(summary);
      assert(await first.locator('.description').isHidden());
    }
    if (id === 'awards') {
      const columns = await panel.locator('.award-grid').evaluate(grid => getComputedStyle(grid).gridTemplateColumns.split(' ').length);
      assert.equal(columns, width >= 1200 ? 4 : width > 760 ? 2 : 1);
    }
  }
  const toggle = page.locator('.ai-mobile-index summary');
  if (await toggle.isVisible()) await click(toggle);
  const links = page.locator('.ai-layout nav[aria-label="詳細プロフィールの目次"]:visible a');
  const headings = page.locator('.ai-document h3');
  assert.equal(await links.count(), await headings.count());
  await click(links.nth(1));
  assert.equal(new URL(page.url()).hash, '#' + await headings.nth(1).getAttribute('id'));
  const bar = await tabs.boundingBox();
  assert(Math.abs(bar.y) < 1);
  assert((await headings.nth(1).boundingBox()).y >= bar.height - 1);
  const index = page.locator('.ai-index');
  if (await index.isVisible()) assert((await index.boundingBox()).y >= bar.height - 1);
  await page.goBack();
  assert.equal(new URL(page.url()).hash, '#for-ai');
  await page.close();
}

async function checkRecords(width) {
  const touch=width<=600;
  const page=await visit({viewport:{width,height:812},hasTouch:touch,isMobile:touch});
  const click=locator=>touch?locator.tap():locator.click();
  const overflow=()=>page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  const checkHeading=async (title)=>{
    const hash=new URL(page.url()).hash;
    const heading=page.locator(hash);
    await heading.waitFor();
    assert.equal(await heading.textContent(),title);
    const box=await heading.boundingBox();
    const tabs=await page.locator('.navigation').boundingBox();
    assert(box.y>=tabs.height-1 && box.y<tabs.height+54,`${title} hidden under tabs at ${width}px, y=${box.y}`);
    assert(!await overflow());
  };
  const dialog=page.locator('#work-dialog');
  await click(page.locator('.work-image').first());
  const title=await dialog.locator('h2').textContent();
  await click(dialog.locator('.work-record'));
  await dialog.waitFor({state:'hidden'});
  await checkHeading(title);
  await page.goBack();
  await dialog.waitFor();
  assert.equal(await dialog.locator('h2').textContent(),title);
  await click(dialog.locator('[data-close]'));
  await dialog.waitFor({state:'hidden'});
  await click(page.locator('[data-section="for-ai"]'));
  await click(page.locator('.ai-work-index summary'));
  const links=page.locator('.ai-work-index a');
  assert.equal(await links.count(),await page.locator('.work').count());
  assert(!await overflow());
  const last=links.last();
  const name=await last.evaluate(el=>el.lastChild.textContent);
  await click(last);
  await checkHeading(name);
  await page.close();
}

try {
  await Promise.all([checkWorks(false), checkWorks(true)]);
  for (const width of [1440, 951, 390]) await checkSections(width);
  for (const width of [320,375,768,1366]) await checkRecords(width);
  console.log('PASS: Work dialog to For AI, browser back, and narrow and wide work indexes.');
  console.log('PASS: Section alignment, talks, award columns and For AI contents.');
  const direct = await visit({}, '#work-pixorb');
  await direct.locator('#work-dialog').waitFor();
  await direct.keyboard.press('Escape');
  await direct.locator('#work-dialog').waitFor({state:'hidden'});
  assert.equal(new URL(direct.url()).hash, '#works');
  const plain = await visit({javaScriptEnabled: false});
  assert.equal(await plain.locator('.work:visible').count(), await plain.locator('.work .description:visible').count());
  assert(await plain.locator('.work-image').first().isVisible());
  assert.deepEqual(errors, []);
  console.log('PASS: All gallery items, hover, touch, keyboard, filters, history, direct links and static fallback.');
} finally {
  await browser.close();
}
