import { expect, openStory, test } from './fixtures';

// DD-039's sizes, measured in the browser: list rows 33px, nav items 28px, controls 24, 28 or
// 32px and none under 24px.
const height = (page: import('@playwright/test').Page, selector: string) =>
  page.locator(selector).evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height * 100) / 100));

test('a list row is 33px', async ({ page }) => {
  await openStory(page, 'lists-listrow--rows');
  expect(new Set(await height(page, '.list-row'))).toEqual(new Set([33]));
});

test('a nav item is 28px', async ({ page }) => {
  await openStory(page, 'lists-navrow--sidebar');
  expect(new Set(await height(page, '.nav-row'))).toEqual(new Set([28]));
});

for (const [story, selector, want] of [
  ['core-button--variants', '.btn-xs', 24],
  ['core-button--variants', '.btn-sm', 28],
  ['core-button--variants', '.btn-md', 32],
  ['core-states--buttons', '.btn', 32],
  ['forms-input--default', '.input', 32],
  ['forms-select--default', '.select-trigger', 32],
  ['forms-searchinput--default', '.search, .search-kbd', 28],
  ['core-segtoggle--default', '.seg', 28],
  ['core-button--with-icon', '.btn-md', 32],
  ['core-button--with-icon', '.btn-xs', 24],
] as const) {
  test(`${story}: ${selector} is ${want}px`, async ({ page }) => {
    await openStory(page, story);
    const hs = await height(page, selector);
    expect(hs.length, selector).toBeGreaterThan(0);
    expect(new Set(hs)).toEqual(new Set([want]));
  });
}

for (const [story, selector] of [
  ['feedback-toast--success-and-error', '.toast-close'],
  ['feedback-states--modal-focus', '.modal-close'],
  ['core-segtoggle--default', '.seg-opt'],
] as const) {
  test(`${story}: ${selector} is at least 24px square`, async ({ page }) => {
    await openStory(page, story);
    const boxes = await page.locator(selector).evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
    expect(boxes.length, selector).toBeGreaterThan(0);
    for (const b of boxes) expect(Math.min(b.width, b.height), selector).toBeGreaterThanOrEqual(24);
  });
}

// IconButton is square: 28px (sm) or 24px (xs), with a 14px icon (DD-041). A Button's icon is 14px
// too, with 8px padding on its side and 6px to the label.
for (const [selector, want] of [
  ['#sm-rest .icon-btn', 28],
  ['#xs-rest .icon-btn', 24],
] as const) {
  test(`core-states--icon-buttons: ${selector} is ${want}px square with a 14px icon`, async ({ page }) => {
    await openStory(page, 'core-states--icon-buttons');
    const box = await page.locator(selector).evaluate((e) => e.getBoundingClientRect());
    expect([box.width, box.height]).toEqual([want, want]);
    const icon = await page.locator(`${selector} svg`).evaluate((e) => e.getBoundingClientRect());
    expect([icon.width, icon.height]).toEqual([14, 14]);
  });
}

test('core-button--with-icon: the icon is 14px, 8px from the edge and 6px from the label', async ({ page }) => {
  await openStory(page, 'core-button--with-icon');
  const btn = page.locator('.btn-md').first();
  const [b, i, label] = await btn.evaluate((e) => {
    const icon = e.querySelector('.btn-icon')!.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(e.lastChild!);
    return [e.getBoundingClientRect(), icon, range.getBoundingClientRect()].map((r) => ({ left: r.left, right: r.right, width: r.width, height: r.height }));
  });
  expect([i.width, i.height]).toEqual([14, 14]);
  // 1px border + 8px padding.
  expect(i.left - b.left).toBe(9);
  expect(Math.round(label.left - i.right)).toBe(6);
});

// Modal sizes (DD-041): sm 400px, md 560px (the default), lg 720px.
for (const [story, want] of [
  ['feedback-states--modal-small', 400],
  ['feedback-states--modal-focus', 560],
  ['feedback-states--modal-large', 720],
] as const) {
  test(`${story}: the modal box is ${want}px wide`, async ({ page }) => {
    await openStory(page, story);
    const box = await page.locator('.modal-box').evaluate((e) => e.getBoundingClientRect());
    expect(box.width).toBe(want);
  });
}

// Tooltip (SB-038, SB-037): 28px high, padding 4/8, radius 4, 12px at 500, 10px from its control.
// Each key is a Kbd md: 12px at 500, 18px high, padding 0/4, radius 4, 4px apart.
test('core-tooltip--default: the tooltip and its key chips have Sunsama\'s sizes', async ({ page }) => {
  await openStory(page, 'core-tooltip--default');
  const m = await page.evaluate(() => {
    const tip = document.querySelector('.tooltip')!;
    const control = document.querySelector('.icon-btn')!;
    const keys = [...tip.querySelectorAll('kbd')];
    const cs = getComputedStyle(tip);
    const ks = getComputedStyle(keys[0]);
    const [a, b] = keys.map((k) => k.getBoundingClientRect());
    return {
      tip: [tip.getBoundingClientRect().height, cs.paddingTop, cs.paddingLeft, cs.borderRadius, cs.fontSize, cs.fontWeight],
      gap: control.getBoundingClientRect().top - tip.getBoundingClientRect().bottom,
      key: [a.height, ks.paddingLeft, ks.borderRadius, ks.fontSize, ks.fontWeight],
      between: b.left - a.right,
    };
  });
  expect(m.tip).toEqual([28, '4px', '8px', '4px', '12px', '500']);
  expect(m.gap).toBe(10);
  expect(m.key).toEqual([18, '4px', '4px', '12px', '500']);
  expect(m.between).toBe(4);
});
