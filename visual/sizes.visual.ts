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
