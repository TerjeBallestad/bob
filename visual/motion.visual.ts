import { expect, openStory, test } from './fixtures';

// Bob's animations run only under motion-safe. The config sets reducedMotion: 'reduce' for every
// test; this file checks both settings on the live dots and the toast.
const CASES = [
  ['board-ticketcard--states', '.ticket-card-live', 'live-pulse'],
  ['core-statusdot--default', '.status-dot-live', 'live-pulse'],
  ['feedback-toast--default', '.toast', 'toast-in'],
] as const;

for (const [story, selector, keyframe] of CASES) {
  test(`${story}: ${selector} runs ${keyframe} only when the user allows motion`, async ({ page }) => {
    await openStory(page, story);
    const el = page.locator(selector).first();
    await expect(el).toHaveCSS('animation-name', 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect(el).toHaveCSS('animation-name', keyframe);
  });
}

// DD-039: hover appears at once and fades out in 150ms on buttons and cards; rows and nav items
// have no transition; menus open with no animation. Under prefers-reduced-motion every
// transition is instant.
test.describe('hover and transitions (DD-039)', () => {
  for (const [story, selector] of [
    ['core-button--default', '.btn'],
    ['board-ticketcard--default', '.ticket-card'],
  ] as const) {
    test(`${story}: ${selector} fades out in 150ms, appears at once, and is instant under reduced motion`, async ({ page }) => {
      await openStory(page, story);
      const el = page.locator(selector).first();
      await expect(el).toHaveCSS('transition-duration', /^0s(, 0s)*$/);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect(el).toHaveCSS('transition-duration', /^0\.15s(, 0\.15s)*$/);
      await el.hover();
      await expect(el).toHaveCSS('transition-duration', /^0s(, 0s)*$/);
    });
  }

  for (const [story, selector] of [
    ['board-listrow--rows', '.list-row'],
    ['board-navrow--sidebar', '.nav-row'],
  ] as const) {
    test(`${story}: ${selector} has no transition`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await openStory(page, story);
      await expect(page.locator(selector).first()).toHaveCSS('transition-duration', '0s');
    });
  }

  test('the open Select list has no animation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openStory(page, 'forms-select--open');
    const popup = page.locator('.select-popup');
    await expect(popup).toHaveCSS('transition-duration', '0s');
    await expect(popup).toHaveCSS('animation-name', 'none');
  });

  test('a modal fades in over 150ms from 98% scale', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openStory(page, 'feedback-states--modal-focus');
    await expect(page.locator('.modal-box')).toHaveCSS('transition-duration', '0.15s, 0.15s');
  });
});
