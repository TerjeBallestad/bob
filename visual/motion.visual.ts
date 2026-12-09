import { expect, openStory, test } from './fixtures';

// Bob's animations run only under motion-safe. The config sets reducedMotion: 'reduce' for every
// test; this file checks both settings on the live dots and the toast.
const CASES = [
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
    ['core-card--clickable', '.card'],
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
    ['lists-listrow--rows', '.list-row'],
    ['lists-navrow--sidebar', '.nav-row'],
  ] as const) {
    test(`${story}: ${selector} has no transition`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await openStory(page, story);
      await expect(page.locator(selector).first()).toHaveCSS('transition-duration', '0s');
    });
  }

  // SB-040: the row's hover controls and quiet flag show at once, with no transition.
  test('lists-states--hover-slots: the hover controls and the quiet flag have no transition', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openStory(page, 'lists-states--hover-slots');
    for (const selector of ['.list-row', '.list-row-actions', '.list-row-quiet', '.check-btn'])
      await expect(page.locator(selector).first(), selector).toHaveCSS('transition-duration', '0s');
  });

  // SB-040 (SB-037): on the main Button with keyHint, the key fades in and the label brightens in
  // 200ms ease, both ways. Under prefers-reduced-motion both are instant.
  test('core-button--key-hint: the hint fades in 200ms, and the label colour takes 200ms both ways', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openStory(page, 'core-button--key-hint');
    const add = page.getByRole('button', { name: 'Add task' });
    await expect(add.locator('.btn-key-hint')).toHaveCSS('transition', 'opacity 0.2s');
    await expect(add).toHaveCSS('transition-duration', '0.15s, 0.15s, 0.2s');
    await add.hover();
    // A frame after the pointer arrives the hint is on its way in, and then full.
    await page.evaluate(() => new Promise(requestAnimationFrame));
    expect(Number(await add.locator('.btn-key-hint').evaluate((e) => getComputedStyle(e).opacity))).toBeLessThan(1);
    await expect(add.locator('.btn-key-hint')).toHaveCSS('opacity', '1');
    await expect(add).toHaveCSS('transition-duration', '0s, 0s, 0.2s');
  });

  test('core-button--key-hint: under reduced motion the hint and the label change at once', async ({ page }) => {
    await openStory(page, 'core-button--key-hint');
    const add = page.getByRole('button', { name: 'Add task' });
    const hint = add.locator('.btn-key-hint');
    await expect(hint).toHaveCSS('transition-duration', '0s');
    await expect(add).toHaveCSS('transition-duration', /^0s(, 0s)*$/);
    await add.hover();
    // One frame later it is already full: no fade.
    await page.evaluate(() => new Promise(requestAnimationFrame));
    expect(await hint.evaluate((e) => getComputedStyle(e).opacity)).toBe('1');
  });

  test('the open Select list has no animation', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openStory(page, 'forms-select--open');
    const popup = page.locator('.select-popup');
    await expect(popup).toHaveCSS('transition-duration', '0s');
    await expect(popup).toHaveCSS('animation-name', 'none');
  });

  // A tooltip shows and hides in one frame, with no fade (SB-037), whatever the motion setting.
  for (const motion of ['reduce', 'no-preference'] as const) {
    test(`a tooltip has no transition and no animation (${motion})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: motion });
      await openStory(page, 'core-tooltip--default');
      const tip = page.locator('.tooltip');
      await expect(tip).toHaveCSS('opacity', '1');
      await expect(tip).toHaveCSS('transition-duration', '0s');
      await expect(tip).toHaveCSS('animation-name', 'none');
    });
  }

  // Makron mounts its modal only when it opens, so Base UI renders it open on its first frame and
  // sets no data-starting-style. @starting-style fades it in anyway (DD-041). The Default story
  // mounts the Modal open. The script samples the box on the frame after it appears.
  test('a modal mounted open fades in too, from @starting-style', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.addInitScript(() => {
      const w = window as unknown as { bobModal: { opacity: number; transform: string }[] };
      w.bobModal = [];
      new MutationObserver((_, obs) => {
        const box = document.querySelector('.modal-box');
        if (!box) return;
        obs.disconnect();
        const sample = () => {
          const cs = getComputedStyle(box);
          w.bobModal.push({ opacity: Number(cs.opacity), transform: cs.transform });
          if (w.bobModal.length < 3) requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      }).observe(document, { childList: true, subtree: true });
    });
    await openStory(page, 'feedback-modal--default');
    await page.waitForFunction(() => (window as unknown as { bobModal: unknown[] }).bobModal.length === 3);
    const samples = await page.evaluate(() => (window as unknown as { bobModal: { opacity: number; transform: string }[] }).bobModal);
    expect(samples[0].opacity, JSON.stringify(samples)).toBeLessThan(1);
    expect(samples[0].transform, JSON.stringify(samples)).not.toBe('none');
    await expect(page.locator('.modal-box')).toHaveCSS('opacity', '1');
  });

  test('a modal fades in over 150ms from 98% scale', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openStory(page, 'feedback-states--modal-focus');
    await expect(page.locator('.modal-box')).toHaveCSS('transition-duration', '0.15s, 0.15s');
  });
});
