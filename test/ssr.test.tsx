import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import * as Bob from '@terjeballestad/bob';
import { samples } from './samples';

// Server rendering, in Node with no DOM. render.test.tsx and tailwind.test.tsx render in
// happy-dom, because Modal's dialog is a portal. This file keeps server rendering covered:
// every sample renders to a string without throwing. A closed or open Modal renders nothing on
// the server (Base UI mounts the portal in the browser).
describe('server rendering', () => {
  for (const [name, sample] of Object.entries(samples)) {
    it(`${name} renders to a string in Node`, () => {
      expect(typeof document).toBe('undefined');
      const html = renderToString(sample());
      expect(typeof html).toBe('string');
      if (name !== 'Modal') expect(html.length).toBeGreaterThan(0);
    });
  }
});

// The server renders the keys as written, so a hydrated page matches it; the browser then shows
// Ctrl off a Mac. Node has a navigator of its own: here it says Linux, and Kbd must not read it.
it('Kbd renders ⌘ as written on the server, whatever the server runs on (2.4)', () => {
  vi.stubGlobal('navigator', { platform: 'Linux x86_64', userAgent: 'Node' });
  try {
    expect(renderToString(<Bob.Kbd>⌘K</Bob.Kbd>)).toBe('<kbd class="kbd">⌘K</kbd>');
  } finally {
    vi.unstubAllGlobals();
  }
});
