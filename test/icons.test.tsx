// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { Inbox, Plus } from 'lucide-react';
import * as Bob from '@terjeballestad/bob';
import { renderHtml } from './samples';
import { declarations } from './render.test';

const host = (el: JSX.Element) => {
  const div = document.createElement('div');
  div.innerHTML = renderHtml(el);
  return div;
};

describe('Icon (DD-042)', () => {
  it("draws an app's lucide-react icon at 14px, stroke 2, in currentColor, hidden from screen readers", () => {
    const svg = host(<Bob.Icon icon={Inbox} />).querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('14');
    expect(svg.getAttribute('height')).toBe('14');
    expect(svg.getAttribute('stroke-width')).toBe('2');
    expect(svg.getAttribute('stroke')).toBe('currentColor');
    expect(svg.getAttribute('fill')).toBe('none');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.hasAttribute('role')).toBe(false);
    expect(svg.classList.contains('icon')).toBe(true);
    expect(svg.querySelectorAll('path').length).toBeGreaterThan(0);
  });

  it('md is 16px; a label makes it an image with that name; solid fills it; className comes after Bob\'s', () => {
    const svg = host(<Bob.Icon icon={Inbox} size="md" label="Inbox" solid className="text-accent" />).querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('16');
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe('Inbox');
    expect(svg.hasAttribute('aria-hidden')).toBe(false);
    expect(svg.getAttribute('fill')).toBe('currentColor');
    expect(svg.getAttribute('class')).toMatch(/(^| )icon text-accent$/);
  });

  it('takes any <svg> component with the same props, so Bob does not need lucide-react', () => {
    const Own = ({ size, strokeWidth, ...rest }: Bob.IconSourceProps) => (
      <svg viewBox="0 0 16 16" width={size} height={size} strokeWidth={strokeWidth} {...rest}><path d="M2 2h12" /></svg>
    );
    const svg = host(<Bob.Icon icon={Own} size="md" />).querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('16');
    expect(svg.getAttribute('class')).toBe('icon');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
  });

  it('the icon class keeps it from shrinking in a flex row', () => {
    expect(declarations('.icon')).toContain('flex-shrink:0');
  });

  it('the built package does not import lucide-react', async () => {
    const { readFileSync } = await import('node:fs');
    expect(readFileSync('dist/index.js', 'utf8')).not.toContain('lucide');
  });
});

describe('Button and IconButton take an icon component (DD-042)', () => {
  it('Button draws icon={Plus} through Icon at 14px in its slot, 6px from the label', () => {
    const button = host(<Bob.Button icon={Plus}>Add task</Bob.Button>).querySelector('button')!;
    const slot = button.firstElementChild!;
    expect(slot.className).toBe('btn-icon');
    expect(slot.getAttribute('aria-hidden')).toBe('true');
    const svg = slot.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('14');
    expect(svg.getAttribute('stroke-width')).toBe('2');
    expect(button.textContent).toBe('Add task');
    expect(declarations('.btn')).toContain('gap:6px');
  });

  it('Button still takes an <svg> node, as in 2.1', () => {
    const slot = host(<Bob.Button icon={<svg viewBox="0 0 16 16" id="own" />}>Add</Bob.Button>).querySelector('.btn-icon')!;
    expect(slot.querySelector('svg')!.id).toBe('own');
  });

  it('IconButton draws icon={X} at 14px, named by its aria-label; children still work', () => {
    const button = host(<Bob.IconButton aria-label="Close" icon={Plus} />).querySelector('button')!;
    expect(button.getAttribute('aria-label')).toBe('Close');
    const svg = button.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('14');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(host(<Bob.IconButton aria-label="More">⋯</Bob.IconButton>).querySelector('button')!.textContent).toBe('⋯');
  });
});
