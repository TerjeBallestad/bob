import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { FOCUS_GUARDS, KNOWN_CONTRAST, TAGS } from './axe';
import { expect, openStory, test } from './fixtures';

// Keyboard behaviour in a real browser (PLAN-005 TASK-032). A gap would be a test marked
// test.fail(): it documents what is missing and fails as soon as the gap is closed. None is left.
// Modal, Select, SegToggle and ToastStack run on Base UI primitives (DD-034, DD-036), which do
// the focus trap, the roving tabindex, the listbox keys and the toast timers; Bob writes none of
// it by hand. These tests check that Bob's wiring keeps that behaviour.

test.describe('Modal', () => {
  // Base UI's Dialog (DD-034) does the focus handling. The dialog renders in a portal at the end
  // of <body>. At each end of the dialog sits a hidden focus guard: Tab lands on it, and Base UI
  // moves focus on to the other end a frame later. So the test waits for focus to settle.
  const focusedButtonInDialog = (page: Page) =>
    page.evaluate(() => {
      const el = document.activeElement;
      // A button's name: its aria-label (the × close, an icon), or its text.
      return el?.tagName === 'BUTTON' && el.closest('[role="dialog"]') ? el.getAttribute('aria-label') ?? el.textContent : null;
    });

  test.beforeEach(async ({ page }) => {
    await openStory(page, 'feedback-states--modal-keyboard');
    await page.getByRole('button', { name: 'Open' }).click();
  });

  test('is a modal dialog named by its title, with a named close button', async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Archive SB-042?' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeVisible();
  });

  test('Escape closes it', async ({ page }) => {
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 1000 });
  });

  test('focus moves to the dialog when it opens, and the first Tab reaches the close button', async ({ page }) => {
    await expect(page.getByRole('dialog')).toBeFocused({ timeout: 1000 });
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Close' })).toBeFocused({ timeout: 1000 });
  });

  test('Tab and Shift+Tab stay inside it (a focus trap)', async ({ page }) => {
    await page.getByRole('dialog').getByRole('button', { name: 'Archive' }).focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Close' })).toBeFocused({ timeout: 1000 });
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByRole('dialog').getByRole('button', { name: 'Archive' })).toBeFocused({ timeout: 1000 });
    // Two full rounds: Close, Cancel, Archive, and back to Close.
    for (const name of ['Close', 'Cancel', 'Archive', 'Close', 'Cancel', 'Archive']) {
      await page.keyboard.press('Tab');
      await expect.poll(() => focusedButtonInDialog(page), { timeout: 1000 }).toBe(name);
    }
  });

  test('focus returns to the trigger when it closes, by a button or by Escape', async ({ page }) => {
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('button', { name: 'Open' })).toBeFocused({ timeout: 1000 });
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeFocused({ timeout: 1000 });
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Open' })).toBeFocused({ timeout: 1000 });
  });

  test('the page behind it is hidden from assistive technology while it is open', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Open' })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Open' })).toHaveCount(1);
  });
});

test.describe('Select', () => {
  // Base UI's Select (DD-036): the trigger is a combobox button, the list a listbox in a portal
  // at the end of <body>. The story's value is "inbox" (Inbox, Exploring, Planned, Done).
  const trigger = (page: Page) => page.getByRole('combobox', { name: 'Stage' });
  const listbox = (page: Page) => page.getByRole('listbox');

  test.beforeEach(async ({ page }) => {
    await openStory(page, 'forms-select--default');
  });

  test('Tab focuses the trigger, a combobox that shows the label of its value', async ({ page }) => {
    await page.keyboard.press('Tab');
    await expect(trigger(page)).toBeFocused();
    await expect(trigger(page)).toHaveText('Inbox');
    await expect(trigger(page)).toHaveAttribute('aria-haspopup', 'listbox');
    await expect(trigger(page)).toHaveAttribute('aria-expanded', 'false');
  });

  for (const key of ['Enter', ' ', 'ArrowDown']) {
    test(`${key === ' ' ? 'Space' : key} opens the list, with focus on the chosen item`, async ({ page }) => {
      await page.keyboard.press('Tab');
      await page.keyboard.press(key);
      await expect(listbox(page)).toBeVisible();
      await expect(trigger(page)).toHaveAttribute('aria-expanded', 'true');
      await expect(page.getByRole('option', { name: 'Inbox' })).toBeFocused();
      await expect(page.getByRole('option', { name: 'Inbox' })).toHaveAttribute('aria-selected', 'true');
    });
  }

  test('the arrow keys move through the items, and Enter chooses one and closes the list', async ({ page }) => {
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('option', { name: 'Inbox' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('option', { name: 'Exploring' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('option', { name: 'Planned' })).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(page.getByRole('option', { name: 'Exploring' })).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.getByRole('option', { name: 'Done' })).toBeFocused();
    await page.keyboard.press('Home');
    await expect(page.getByRole('option', { name: 'Inbox' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(listbox(page)).toHaveCount(0);
    await expect(trigger(page)).toHaveText('Exploring');
    await expect(trigger(page)).toBeFocused();
  });

  test('typeahead: a letter moves to the next item that starts with it', async ({ page }) => {
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('option', { name: 'Inbox' })).toBeFocused();
    await page.keyboard.type('p');
    await expect(page.getByRole('option', { name: 'Planned' })).toBeFocused();
    // Letters typed within a moment make one search ("pd"); a pause starts a new one.
    await page.waitForTimeout(1000);
    await page.keyboard.type('d');
    await expect(page.getByRole('option', { name: 'Done' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(trigger(page)).toHaveText('Done');
  });

  test('Escape closes the list with no change, and focus returns to the trigger', async ({ page }) => {
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('option', { name: 'Inbox' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('option', { name: 'Exploring' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(listbox(page)).toHaveCount(0);
    await expect(trigger(page)).toBeFocused();
    await expect(trigger(page)).toHaveText('Inbox');
  });

  test('Tab leaves: the trigger is one Tab stop; Tab in the open list closes it, with no change', async ({ page }) => {
    // Closed: the next Tab leaves the select (the hidden input takes no focus).
    await page.keyboard.press('Tab');
    await expect(trigger(page)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(trigger(page)).not.toBeFocused();
    await expect(page.locator('#storybook-root :focus')).toHaveCount(0);
    // Open: Tab closes the list and keeps the value. Base UI gives focus back to the trigger
    // (the APG pattern moves it on), and the next Tab leaves.
    await page.keyboard.press('Shift+Tab');
    await expect(trigger(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('option', { name: 'Inbox' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Tab');
    await expect(listbox(page)).toHaveCount(0);
    await expect(trigger(page)).toHaveText('Inbox');
    await expect(trigger(page)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(trigger(page)).not.toBeFocused();
  });

  test('a FormRow label names the trigger', async ({ page }) => {
    await openStory(page, 'forms-select--choose-an-option');
    const named = page.getByRole('combobox', { name: 'Stage' });
    await expect(named).toBeVisible();
    const id = await named.getAttribute('id');
    await expect(page.locator(`label[for="${id}"]`)).toHaveText('Stage');
    // The label clicks its button, so a click on it opens the list (a native select only took
    // focus). The docs and the migration guide say so.
    await page.locator(`label[for="${id}"]`).click();
    await expect(page.getByRole('listbox')).toBeVisible();
  });

  test('aria-invalid on the trigger shows the error border', async ({ page }) => {
    await openStory(page, 'forms-states--fields');
    const invalid = page.getByRole('combobox', { name: 'select error', exact: true });
    await expect(invalid).toHaveAttribute('aria-invalid', 'true');
    await expect(invalid).toHaveCSS('border-top-color', 'rgb(229, 72, 77)');
  });

  // a11y.visual.ts runs axe inside #storybook-root. The open list is in a portal outside it, so
  // these run axe on the whole page, with the exclusions of a11y.visual.ts: Base UI's focus
  // guards and the known contrast failures (visual/axe.ts).
  for (const story of ['forms-select--open', 'forms-select--groups']) {
    test(`axe finds nothing on the open list (${story})`, async ({ page }) => {
      await openStory(page, story);
      await expect(listbox(page)).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(TAGS).exclude(FOCUS_GUARDS).analyze();
      const knownFg = KNOWN_CONTRAST.filter((k) => !k.bg && !k.within).map((k) => k.fg);
      const found = violations.flatMap((v) =>
        v.nodes
          .filter((n) => v.id !== 'color-contrast' || !knownFg.includes((n.any[0]?.data as { fgColor?: string })?.fgColor ?? ''))
          .map((n) => `${v.id}: ${n.html}`),
      );
      expect(found).toEqual([]);
    });
  }
});

test.describe('SegToggle', () => {
  // Base UI's ToggleGroup (DD-034): the group is one Tab stop, and the arrow keys move between
  // the segments.
  test('the group is one Tab stop, on the active segment; aria-pressed marks it', async ({ page }) => {
    await openStory(page, 'core-segtoggle--default');
    await expect(page.getByRole('group')).toBeVisible();
    await page.keyboard.press('Tab');
    const week = page.getByRole('button', { name: 'week' });
    await expect(week).toBeFocused();
    await expect(week).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'day' })).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: /^(day|week|month)$/ }).and(page.locator(':focus'))).toHaveCount(0);
  });

  test('with no active segment, Tab lands on the first one', async ({ page }) => {
    await openStory(page, 'core-states--seg-toggle-no-value');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'day' })).toBeFocused();
  });

  test('arrow keys move between the segments, and wrap; Home and End go to the ends', async ({ page }) => {
    await openStory(page, 'core-segtoggle--default');
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('button', { name: 'month' })).toBeFocused({ timeout: 1000 });
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('button', { name: 'day' })).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByRole('button', { name: 'month' })).toBeFocused();
    await page.keyboard.press('Home');
    await expect(page.getByRole('button', { name: 'day' })).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.getByRole('button', { name: 'month' })).toBeFocused();
  });

  test('an arrow key moves focus only; the active segment changes on Enter or Space', async ({ page }) => {
    await openStory(page, 'core-segtoggle--switch-segments');
    // The play function ends with "day" active and focused.
    await expect(page.getByRole('button', { name: 'day' })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('button', { name: 'week' })).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press(' ');
    await expect(page.getByRole('button', { name: 'week' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'day' })).toHaveAttribute('aria-pressed', 'false');
  });
});

test.describe('Toast', () => {
  // Base UI's toast manager and viewport (DD-036). Bob's viewport is not a live region; two live
  // regions beside it read each toast once: polite for a success, assertive for an error.
  test('one live region reads each toast: no live region or status role inside another', async ({ page }) => {
    await openStory(page, 'feedback-toast--success-and-error');
    await expect(page.getByRole('dialog', { name: 'Could not save' })).toBeVisible();
    const shape = await page.evaluate(() => {
      const live = [...document.querySelectorAll('[aria-live]')].filter((el) => el.getAttribute('aria-live') !== 'off');
      const liveRoles = '[role="status"], [role="alert"], [role="log"], [aria-live]';
      return {
        live: live.map((el) => el.getAttribute('aria-live')),
        // A live region or a live role inside a live region is read twice by some screen readers.
        nested: live.flatMap((el) => [...el.querySelectorAll(liveRoles)].filter((n) => n.getAttribute('aria-live') !== 'off').map((n) => n.outerHTML)),
        insideLive: live.filter((el) => el.parentElement?.closest(liveRoles)).length,
        // Each toast's title, and the live regions whose text holds it.
        readBy: Object.fromEntries(
          [...document.querySelectorAll('.toast-title')].map((t) => [t.textContent, live.filter((el) => el.textContent!.includes(t.textContent!)).map((el) => el.getAttribute('aria-live'))]),
        ),
        stack: document.querySelector('.toast-stack')!.getAttribute('aria-live'),
      };
    });
    expect(shape.stack).toBe('off');
    expect(shape.nested).toEqual([]);
    expect(shape.insideLive).toBe(0);
    expect(shape.readBy).toEqual({ Saved: ['polite'], 'Could not save': ['assertive'] });
  });

  test('a toast is a dialog named by its title, with a Close button that a screen reader can see', async ({ page }) => {
    await openStory(page, 'feedback-toast--success-and-error');
    const error = page.getByRole('dialog', { name: 'Could not save' });
    await expect(error).toHaveClass(/toast-error/);
    await expect(error.getByRole('button', { name: 'Close' })).toBeVisible();
    // Nothing a screen reader cannot see takes focus (WCAG 4.1.2). The × glyph is an <svg> hidden
    // on purpose inside the button named Close, and takes no focus.
    await expect(page.locator('.toast-stack [aria-hidden="true"]:not(svg)')).toHaveCount(0);
  });

  test.describe('keys, timers and swipe', () => {
    // The story's toasts close themselves after 1.5 s.
    test.beforeEach(async ({ page }) => {
      await openStory(page, 'feedback-states--toast-keyboard');
    });
    const add = async (page: Page, button = 'Save') => {
      await page.getByRole('button', { name: button }).focus();
      await page.keyboard.press('Enter');
    };

    test('a toast closes itself after its timeout', async ({ page }) => {
      await add(page);
      await expect(page.getByRole('dialog', { name: 'Title updated' })).toBeVisible();
      await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 4000 });
    });

    test('the pointer over the stack pauses the timer, and leaving it starts it again', async ({ page }) => {
      await add(page);
      await page.getByRole('dialog', { name: 'Title updated' }).hover();
      await page.waitForTimeout(2500);
      await expect(page.getByRole('dialog', { name: 'Title updated' })).toBeVisible();
      await page.mouse.move(5, 5);
      await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 4000 });
    });

    test('F6 moves focus to the stack and pauses the timer; Tab reaches the toast and its Close button', async ({ page }) => {
      await add(page);
      await page.keyboard.press('F6');
      await expect(page.getByRole('region', { name: 'Notifications' })).toBeFocused();
      await page.waitForTimeout(2500);
      await expect(page.getByRole('dialog', { name: 'Title updated' })).toBeVisible();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('dialog', { name: 'Title updated' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button', { name: 'Close' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('dialog')).toHaveCount(0);
    });

    test('Shift+Tab from the stack gives focus back to where it was before F6', async ({ page }) => {
      await add(page, 'Fail');
      await page.keyboard.press('F6');
      await expect(page.getByRole('region', { name: 'Notifications' })).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(page.getByRole('button', { name: 'Fail' })).toBeFocused();
    });

    test('Escape closes the focused toast', async ({ page }) => {
      await add(page);
      await page.keyboard.press('F6');
      await page.keyboard.press('Tab');
      await expect(page.getByRole('dialog', { name: 'Title updated' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
    });

    test('a swipe to the right closes a toast', async ({ page }) => {
      await add(page);
      const box = (await page.getByRole('dialog', { name: 'Title updated' }).boundingBox())!;
      await page.mouse.move(box.x + 20, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + 120, box.y + box.height / 2, { steps: 10 });
      await page.mouse.up();
      await page.mouse.move(5, 5);
      await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 700 });
    });
  });
});

test.describe('ListRow and Card with onClick', () => {
  for (const [story, name] of [
    ['lists-states--rows', /SB-042/],
    ['core-states--cards', /Weekly review/],
  ] as const) {
    test(`${story}: Tab reaches it, Enter and Space click it`, async ({ page }) => {
      await openStory(page, story);
      const clicks = () => page.evaluate(() => (window as unknown as { bobClicks?: number }).bobClicks ?? 0);
      const first = page.getByRole('button', { name }).first();
      await page.keyboard.press('Tab');
      await expect(first).toBeFocused();
      await page.keyboard.press('Enter');
      expect(await clicks()).toBe(1);
      await page.keyboard.press(' ');
      expect(await clicks()).toBe(2);
    });
  }
});

test.describe('ListRow and Card focus (DD-041)', () => {
  test('a focused row shows the hover fill and a 1px accent line inside it, no ring', async ({ page }) => {
    await openStory(page, 'lists-states--rows');
    await page.keyboard.press('Tab');
    const row = page.locator(':focus');
    await expect(row).toHaveClass('list-row');
    await expect(row).toHaveCSS('outline-style', 'none');
    await expect(row).toHaveCSS('box-shadow', 'rgb(123, 131, 235) 0px 0px 0px 1px inset');
    await expect(row).toHaveCSS('background-color', 'rgb(32, 33, 35)');
  });

  // axe cannot read a gradient background, so it skips the tinted rows: this reads the colours.
  test('a selected row lifts its meta text: secondary on the panel and a card, primary on a floating surface', async ({ page }) => {
    await openStory(page, 'lists-states--selected-on-surfaces');
    const colour = (title: string) =>
      page.getByRole('button', { name: new RegExp(title) }).locator('.list-row-id').evaluate((e) => getComputedStyle(e).color);
    expect(await colour('The selected row on the panel')).toBe('rgb(158, 159, 162)');
    expect(await colour('The selected row on the card')).toBe('rgb(158, 159, 162)');
    expect(await colour('The selected row on the floating')).toBe('rgb(230, 231, 234)');
    expect(await colour('A row on the floating')).toBe('rgb(144, 145, 147)');
  });

  test('a focused done row is at full opacity, as under the pointer', async ({ page }) => {
    await openStory(page, 'lists-states--rows');
    const done = page.locator('#done-rest .list-row');
    await expect(done).toHaveCSS('opacity', '0.5');
    await done.focus();
    await expect(done).toHaveCSS('opacity', '1');
  });

  test('a focused card shows the ring on its edge, offset 0', async ({ page }) => {
    await openStory(page, 'core-states--cards');
    await page.keyboard.press('Tab');
    const card = page.locator(':focus');
    await expect(card).toHaveCSS('outline-style', 'solid');
    await expect(card).toHaveCSS('outline-width', '1px');
    await expect(card).toHaveCSS('outline-offset', '0px');
  });

  for (const [story, selector] of [
    ['lists-states--rows', '#selected-rest .list-row'],
    ['core-states--cards', '#selected-rest .card'],
  ] as const) {
    test(`${story}: a selected item is aria-current and keeps its tint under the pointer`, async ({ page }) => {
      await openStory(page, story);
      const el = page.locator(selector);
      await expect(el).toHaveAttribute('aria-current', 'true');
      const rest = await el.evaluate((e) => getComputedStyle(e).backgroundColor);
      await el.hover();
      await expect(el).toHaveCSS('background-color', rest);
      await expect(el).toHaveCSS('background-image', /linear-gradient/);
    });
  }
});

test.describe('focus ring', () => {
  for (const story of ['core-button--default', 'core-iconbutton--default', 'core-segtoggle--default', 'forms-searchinput--default', 'lists-navrow--default']) {
    test(`${story}: the first Tab stop shows the 1px accent ring, 2px outside (DD-039)`, async ({ page }) => {
      await openStory(page, story);
      await page.keyboard.press('Tab');
      const el = page.locator(':focus');
      await expect(el).toHaveCSS('outline-style', 'solid');
      await expect(el).toHaveCSS('outline-width', '1px');
      await expect(el).toHaveCSS('outline-color', 'rgb(123, 131, 235)');
      // SegToggle clips its segments, so it draws its ring inside.
      if (story !== 'core-segtoggle--default') await expect(el).toHaveCSS('outline-offset', '2px');
    });
  }
  // A field with an error keeps the ring 2px outside, so its red border still shows.
  for (const field of ['input', 'select', 'textarea', 'search']) {
    test(`forms-states--fields: a ${field} with an error keeps its red border and the ring 2px outside`, async ({ page }) => {
      await openStory(page, 'forms-states--fields');
      const target = page.getByLabel(`${field} error`, { exact: true });
      for (let i = 0; i < 40 && !(await target.evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press('Tab');
      await expect(target).toBeFocused();
      await expect(target).toHaveCSS('outline-style', 'solid');
      await expect(target).toHaveCSS('outline-offset', '2px');
      await expect(target).toHaveCSS('border-top-color', 'rgb(229, 72, 77)');
    });
  }

  // A field's ring sits on its border, offset -1px (DD-041): one line round the field.
  for (const story of ['forms-input--default', 'forms-textarea--default', 'forms-searchinput--live', 'forms-select--default']) {
    test(`${story}: a field's ring sits on its border (DD-041)`, async ({ page }) => {
      await openStory(page, story);
      await page.keyboard.press('Tab');
      const el = page.locator(':focus');
      await expect(el).toHaveCSS('outline-style', 'solid');
      await expect(el).toHaveCSS('outline-width', '1px');
      await expect(el).toHaveCSS('outline-offset', '-1px');
    });
  }
});

test.describe('roles and states', () => {
  test('the active NavRow is the current page, and only it', async ({ page }) => {
    await openStory(page, 'lists-navrow--sidebar');
    await expect(page.locator('[aria-current="page"]')).toHaveCount(1);
    await expect(page.locator('[aria-current="page"]')).toHaveClass(/nav-row-active/);
  });

  test('ProgressBar is a progressbar with its values', async ({ page }) => {
    await openStory(page, 'core-progressbar--default');
    const bar = page.getByRole('progressbar');
    await expect(bar).toHaveAttribute('aria-valuenow', '3');
    await expect(bar).toHaveAttribute('aria-valuemin', '0');
    await expect(bar).toHaveAttribute('aria-valuemax', '7');
  });

  test('FormRow names its field with its label', async ({ page }) => {
    await openStory(page, 'forms-formrow--default');
    await expect(page.getByLabel('Name')).toHaveValue('Weekly review');
  });
});

test.describe('Tooltip', () => {
  // Base UI's Tooltip (SB-038). The Toolbar story holds Search and Filter (toolbar, 370ms) and
  // Calendar (rail, 1000ms). The tooltip renders in a portal at the end of <body>.
  const tip = (page: Page) => page.getByRole('tooltip');
  const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name });

  test.beforeEach(async ({ page }) => {
    await openStory(page, 'core-tooltip--toolbar');
  });

  test('Tab shows it at once and describes the control; focus stays on the control', async ({ page }) => {
    await page.keyboard.press('Tab');
    await expect(button(page, 'Search')).toBeFocused();
    await expect(tip(page)).toBeVisible({ timeout: 100 });
    await expect(tip(page)).toHaveText('Search·⌘K');
    const id = await tip(page).getAttribute('id');
    await expect(button(page, 'Search')).toHaveAttribute('aria-describedby', id!);
    // The dot is hidden, so a screen reader reads "Search ⌘ K".
    await expect(button(page, 'Search')).toHaveAccessibleDescription('Search ⌘ K');
  });

  test('Tab to the next control moves it there; Shift+Tab out of the toolbar hides it', async ({ page }) => {
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(button(page, 'Filter')).toBeFocused();
    await expect(tip(page)).toHaveText('Filter·⇧F', { timeout: 100 });
    await expect(button(page, 'Search')).not.toHaveAttribute('aria-describedby');
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(tip(page)).toBeHidden({ timeout: 100 });
  });

  test('Escape hides it and keeps focus on the control', async ({ page }) => {
    await page.keyboard.press('Tab');
    await expect(tip(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(tip(page)).toBeHidden({ timeout: 100 });
    await expect(button(page, 'Search')).toBeFocused();
  });

  test('hover shows it after the toolbar delay, and leaving hides it at once', async ({ page }) => {
    await button(page, 'Search').hover();
    await page.waitForTimeout(250);
    await expect(tip(page)).toBeHidden({ timeout: 0 });
    await expect(tip(page)).toBeVisible({ timeout: 1000 });
    await page.mouse.move(5, 5);
    await expect(tip(page)).toBeHidden({ timeout: 50 });
  });

  test('a rail control waits about a second', async ({ page }) => {
    await button(page, 'Calendar').hover();
    await page.waitForTimeout(700);
    await expect(tip(page)).toBeHidden({ timeout: 0 });
    await expect(tip(page)).toHaveText('Calendar·⇧C', { timeout: 1500 });
  });

  test('a click hides it and does not bring it back', async ({ page }) => {
    await button(page, 'Search').hover();
    await expect(tip(page)).toBeVisible({ timeout: 1000 });
    await page.mouse.down();
    await page.mouse.up();
    await expect(tip(page)).toBeHidden({ timeout: 100 });
    await page.waitForTimeout(800);
    await expect(tip(page)).toBeHidden({ timeout: 0 });
  });

  test('a mouse press focuses the control but does not show it: focus-visible only', async ({ page }) => {
    // The button stays down on the control, so no leave and no click can hide a tooltip that the
    // focus opened. The press also cancels the hover delay.
    const box = (await button(page, 'Filter').boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect(button(page, 'Filter')).toBeFocused();
    await page.waitForTimeout(600);
    await expect(tip(page)).toBeHidden({ timeout: 0 });
    await page.mouse.up();
  });

  test('a native <button> and a link show it on hover and on Tab', async ({ page }) => {
    await openStory(page, 'core-tooltip--controls');
    await button(page, 'Archive').hover();
    await expect(tip(page)).toHaveText('Archive·E', { timeout: 1000 });
    await page.mouse.move(5, 5);
    await expect(tip(page)).toBeHidden({ timeout: 50 });
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Docs' })).toBeFocused();
    await expect(tip(page)).toHaveText('Open the docs·?', { timeout: 100 });
    await expect(page.getByRole('link', { name: 'Docs' })).toHaveAttribute('aria-describedby', (await tip(page).getAttribute('id'))!);
  });

  test('a disabled control takes no focus and shows nothing on hover', async ({ page }) => {
    await openStory(page, 'core-tooltip--controls');
    await button(page, 'Delete').hover({ force: true });
    await page.waitForTimeout(800);
    await expect(tip(page)).toBeHidden({ timeout: 0 });
  });

  test.describe('on a touch screen', () => {
    test.use({ hasTouch: true });
    test('a tap does not show it', async ({ page }) => {
      await button(page, 'Search').tap();
      await page.waitForTimeout(800);
      await expect(tip(page)).toBeHidden({ timeout: 0 });
    });
  });

  test('in a Modal, one Escape hides the tooltip and keeps the Modal and its draft; a second closes the Modal', async ({ page }) => {
    // SB-042: Base UI's Tooltip and Dialog both took the first Escape, and the draft was lost.
    await openStory(page, 'core-tooltip--in-modal-keyboard');
    const dialog = page.getByRole('dialog', { name: 'New ticket' });
    const field = dialog.getByRole('textbox', { name: 'Title' });
    await field.click();
    await field.fill('Weekly review, with notes');
    await button(page, 'Attach a file').hover();
    await expect(tip(page)).toHaveText('Attach a file·⌘U', { timeout: 1000 });
    await expect(field).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(tip(page)).toBeHidden({ timeout: 100 });
    await page.waitForTimeout(200);
    await expect(dialog).toBeVisible();
    await expect(field).toHaveValue('Weekly review, with notes');
    await expect(field).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 1000 });
  });

  test('over a Modal, the tooltip is on top: the point at its centre is the tooltip', async ({ page }) => {
    await openStory(page, 'core-tooltip--in-modal');
    await expect(tip(page)).toBeVisible();
    const box = (await tip(page).boundingBox())!;
    // The pointer passes through a tooltip (pointer-events: none), so the probe turns that off
    // first; elementFromPoint then finds whatever paints on top.
    const top = await page.evaluate(([x, y]) => {
      const t = document.querySelector<HTMLElement>('[role="tooltip"]')!;
      t.style.pointerEvents = 'auto';
      return document.elementFromPoint(x, y)?.closest('[role="tooltip"]') != null;
    }, [box.x + box.width / 2, box.y + box.height / 2]);
    expect(top).toBe(true);
  });

  test('a NavRow and a ListRow show it on hover and on Tab, and are described by it', async ({ page }) => {
    await openStory(page, 'core-tooltip--on-rows');
    const nav = button(page, 'Inbox 4');
    const row = button(page, /SB-042/);
    await nav.hover();
    await expect(tip(page)).toHaveText('Inbox·GI', { timeout: 1000 });
    await expect(nav).toHaveAttribute('aria-describedby', (await tip(page).getAttribute('id'))!);
    await row.hover();
    await expect(tip(page)).toHaveText('Open SB-042·↵', { timeout: 1000 });
    await expect(row).toHaveAttribute('aria-describedby', (await tip(page).getAttribute('id'))!);
    await page.mouse.move(5, 5);
    await expect(tip(page)).toBeHidden({ timeout: 50 });
    await page.keyboard.press('Tab');
    await expect(nav).toBeFocused();
    await expect(tip(page)).toHaveText('Inbox·GI', { timeout: 100 });
    await page.keyboard.press('Tab');
    await expect(row).toBeFocused();
    await expect(tip(page)).toHaveText('Open SB-042·↵', { timeout: 100 });
  });

  test.describe('on Linux', () => {
    // The Playwright image is Linux. fixtures.ts says Mac unless a test asks for the real one.
    test.use({ platform: 'native' });
    test('⌘ reads Ctrl', async ({ page }) => {
      await page.keyboard.press('Tab');
      await expect(tip(page)).toHaveText('Search·CtrlK', { timeout: 100 });
    });
  });

  // a11y.visual.ts runs axe inside #storybook-root. The tooltip is in a portal outside it, so
  // these run axe on the whole page, open, as for the Select list.
  for (const story of ['core-tooltip--default', 'core-tooltip--description', 'core-tooltip--placements', 'core-tooltip--on-button']) {
    test(`axe finds nothing with the tooltip open (${story})`, async ({ page }) => {
      await openStory(page, story);
      await expect(tip(page).first()).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(TAGS).exclude(FOCUS_GUARDS).analyze();
      expect(violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.html}`))).toEqual([]);
    });
  }
});

test.describe('ListRow hover slots (SB-040)', () => {
  // Rows with a CheckButton, a quiet flag and two IconButtons in actions (lists-states--hover-slots).
  // The first row of the grid is #slots-rest: nothing is forced on it.
  const counts = (page: Page) =>
    page.evaluate(() => {
      const w = window as unknown as { bobClicks?: number; bobActions?: number };
      return { row: w.bobClicks ?? 0, action: w.bobActions ?? 0 };
    });
  const opacity = (page: Page, selector: string) => page.locator(selector).evaluate((e) => getComputedStyle(e).opacity);

  test.beforeEach(async ({ page }) => {
    await openStory(page, 'lists-states--hover-slots');
  });

  test('the controls are hidden at rest, keep their space, and show under the pointer at once', async ({ page }) => {
    const actions = page.locator('#slots-rest .list-row-actions');
    await expect(actions).toHaveCSS('opacity', '0');
    const box = (await actions.boundingBox())!;
    expect(box.width).toBeGreaterThan(40);
    await page.locator('#slots-rest .list-row-title').hover();
    await expect(actions).toHaveCSS('opacity', '1');
    expect((await actions.boundingBox())!.width).toBe(box.width);
    await expect(actions).toHaveCSS('transition-duration', '0s');
  });

  test('Tab reaches the check, the row and each hidden control, and each one shows the controls', async ({ page }) => {
    const actions = page.locator('#slots-rest .list-row-actions');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('checkbox', { name: 'Complete Weekly review' }).first()).toBeFocused();
    expect(await opacity(page, '#slots-rest .list-row-actions')).toBe('1');
    await page.keyboard.press('Tab');
    await expect(page.locator('#slots-rest .list-row-main')).toBeFocused();
    await expect(actions).toHaveCSS('opacity', '1');
    // The row draws the focus line and takes the hover fill; the quiet meta brightens.
    await expect(page.locator('#slots-rest .list-row')).toHaveCSS('box-shadow', 'rgb(123, 131, 235) 0px 0px 0px 1px inset');
    await expect(page.locator('#slots-rest .list-row')).toHaveCSS('background-color', 'rgb(32, 33, 35)');
    await expect(page.locator('#slots-rest .list-row-meta')).toHaveCSS('color', 'rgb(158, 159, 162)');
    await expect(page.locator('#slots-rest .list-row-quiet')).toHaveCSS('opacity', '1');
    await page.keyboard.press('Tab');
    const copy = page.locator('#slots-rest').getByRole('button', { name: 'Copy id' });
    await expect(copy).toBeFocused();
    await expect(actions).toHaveCSS('opacity', '1');
    await page.keyboard.press('Tab');
    await expect(page.locator('#slots-rest').getByRole('button', { name: 'Open in a new tab' })).toBeFocused();
    await expect(actions).toHaveCSS('opacity', '1');
    // Out of the row: hidden again.
    await page.keyboard.press('Tab');
    await expect(actions).toHaveCSS('opacity', '0');
  });

  test('Enter on the row opens it; Enter and a click on a control run the control, not the row', async ({ page }) => {
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    expect(await counts(page)).toEqual({ row: 1, action: 0 });
    // Space opens it too, and does not scroll the page.
    await page.keyboard.press(' ');
    expect(await counts(page)).toEqual({ row: 2, action: 0 });
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    expect(await counts(page)).toEqual({ row: 2, action: 1 });
    await page.locator('#slots-rest .list-row-title').hover();
    await page.locator('#slots-rest').getByRole('button', { name: 'Open in a new tab' }).click();
    expect(await counts(page)).toEqual({ row: 2, action: 2 });
    await page.locator('#slots-rest').getByRole('checkbox').click();
    expect(await counts(page)).toEqual({ row: 2, action: 3 });
  });

  test('at rest the meta is the meta grey and the flag 50%; under the pointer the secondary grey and full', async ({ page }) => {
    await expect(page.locator('#slots-rest .list-row-meta')).toHaveCSS('color', 'rgb(144, 145, 147)');
    await expect(page.locator('#slots-rest .list-row-quiet')).toHaveCSS('opacity', '0.5');
    await page.locator('#slots-rest .list-row-title').hover();
    await expect(page.locator('#slots-rest .list-row-meta')).toHaveCSS('color', 'rgb(158, 159, 162)');
    await expect(page.locator('#slots-rest .list-row-quiet')).toHaveCSS('opacity', '1');
  });

  test('the check is grey at rest, green only under the pointer, and not green on keyboard focus', async ({ page }) => {
    const check = page.locator('#slots-rest .check-btn');
    await expect(check).toHaveCSS('color', 'rgb(144, 145, 147)');
    await page.keyboard.press('Tab');
    await expect(check).toBeFocused();
    // Only the id, meta and age brighten: the check keeps the meta grey, and is not green.
    await expect(check).toHaveCSS('color', 'rgb(144, 145, 147)');
    await expect(page.locator('#slots-rest .list-row-id')).toHaveCSS('color', 'rgb(158, 159, 162)');
    await check.hover();
    await expect(check).toHaveCSS('color', 'rgb(70, 194, 136)');
  });
});

test.describe('ListRow hover slots on a touch screen (SB-040)', () => {
  // A coarse pointer, as on a phone or a laptop with a touch screen: nothing invisible takes a tap.
  test.use({ hasTouch: true });
  test('the controls show at rest', async ({ page }) => {
    await openStory(page, 'lists-states--hover-slots');
    expect(await page.evaluate(() => matchMedia('(any-pointer: coarse)').matches)).toBe(true);
    await expect(page.locator('#slots-rest .list-row-actions')).toHaveCSS('opacity', '1');
  });
});

test.describe('Button keyHint (SB-040)', () => {
  test('Tab to the button shows " · A" and names the key in aria-keyshortcuts', async ({ page }) => {
    await openStory(page, 'core-button--key-hint');
    const add = page.getByRole('button', { name: 'Add task' });
    await expect(add).toHaveAttribute('aria-keyshortcuts', 'A');
    const hint = add.locator('.btn-key-hint');
    await expect(hint).toHaveCSS('opacity', '0');
    await page.keyboard.press('Tab');
    await expect(add).toBeFocused();
    await expect(hint).toHaveCSS('opacity', '1');
    await page.mouse.move(5, 5);
    await page.keyboard.press('Tab');
    await expect(hint).toHaveCSS('opacity', '0');
    await add.hover();
    await expect(hint).toHaveCSS('opacity', '1');
  });
});
