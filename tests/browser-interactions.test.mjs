import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import postcss from 'postcss';
import { cursorIsPositioned, keepItemVisible, resizeCanvas, scrollToPageSection } from '../src/lib/browserInteractions.js';

test('canvas resizing reapplies the pixel ratio after BOTH dimension resets', () => {
  let transform;
  const ctx = { setTransform: (...values) => { transform = values; } };
  const canvas = {
    style: {},
    set width(value) { this.bufferWidth = value; transform = [1, 0, 0, 1, 0, 0]; },
    set height(value) { this.bufferHeight = value; transform = [1, 0, 0, 1, 0, 0]; },
    getContext: () => ctx,
  };
  for (const [width, height, ratio] of [[900, 500, 2], [390, 320, 2], [1200, 500, 1.5]]) {
    assert.equal(resizeCanvas(canvas, { width, height }, ratio), ratio);
    assert.equal(canvas.bufferWidth, Math.floor(width * ratio));
    assert.equal(canvas.bufferHeight, Math.floor(height * ratio));
    assert.deepEqual(transform, [ratio, 0, 0, ratio, 0, 0]);
    assert.equal(canvas.style.width, `${width}px`);
    assert.equal(canvas.style.height, `${height}px`);
  }
});

test('canvas uses a safe ratio and tolerates an unavailable drawing context', () => {
  const canvas = { style: {}, getContext: () => null };
  assert.equal(resizeCanvas(canvas, { width: 300, height: 200 }, 0), 1);
  assert.equal(canvas.width, 300);
  assert.equal(canvas.height, 200);
});

test('keyboard selection scrolls the command list, not the document', () => {
  const list = { scrollTop: 0, getBoundingClientRect: () => ({ top: 100, bottom: 400 }) };
  keepItemVisible(list, { getBoundingClientRect: () => ({ top: 900, bottom: 970 }) });
  assert.equal(list.scrollTop, 570);
  keepItemVisible(list, { getBoundingClientRect: () => ({ top: -470, bottom: -400 }) });
  assert.equal(list.scrollTop, 0);
  keepItemVisible(list, { getBoundingClientRect: () => ({ top: 200, bottom: 270 }) });
  assert.equal(list.scrollTop, 0);
  keepItemVisible(list, null);
});

test('direct and reloaded fragments scroll to their section, never back to the page top', () => {
  const calls = [];
  const document = { getElementById: (id) => id === 'selected-work' && { scrollIntoView: (options) => calls.push(options) } };
  const window = { scrollTo: () => assert.fail('A valid hash must not reset scrolling') };
  assert.equal(scrollToPageSection(document, window, '#selected-work', 'instant'), true);
  assert.deepEqual(calls, [{ block: 'start', behavior: 'instant' }]);
});

test('fragments decode safely and missing targets restore ordinary route navigation', () => {
  const requested = [];
  const calls = [];
  const document = { getElementById: (id) => { requested.push(id); return null; } };
  const window = { scrollTo: (options) => calls.push(options) };
  for (const hash of ['', '#%E4%B8%AD%E6%96%87', '#%invalid']) {
    assert.equal(scrollToPageSection(document, window, hash), false);
  }
  assert.deepEqual(requested, ['中文', '%invalid']);
  assert.equal(calls.length, 3);
  assert.ok(calls.every(call => call.top === 0 && call.behavior === 'instant'));
});

test('native cursor is eligible to hide only when its replacement is on target', () => {
  const viewport = { innerWidth: 1280, innerHeight: 720 };
  const cursor = { isConnected: true, getBoundingClientRect: () => ({ left: 425, top: 290 }) };
  assert.equal(cursorIsPositioned(cursor, 425, 290, viewport), true);
  cursor.getBoundingClientRect = () => ({ left: 425, top: 5534 });
  assert.equal(cursorIsPositioned(cursor, 425, 290, viewport), false);
  assert.equal(cursorIsPositioned(null, 425, 290, viewport), false);
  cursor.isConnected = false;
  assert.equal(cursorIsPositioned(cursor, 425, 290, viewport), false);
  assert.equal(cursorIsPositioned(cursor, -1, 290, viewport), false);
});

test('layout CSS retains fixed overlays and never broadly repositions app children', async () => {
  const css = postcss.parse(await readFile(new URL('../src/index.css', import.meta.url), 'utf8'));
  const fixed = new Set();
  css.walkRules(rule => {
    rule.walkDecls('position', declaration => {
      if (declaration.value === 'fixed') fixed.add(rule.selector);
      if (declaration.value === 'relative') {
        assert.ok(!rule.selectors.includes('.site-nav'));
        assert.ok(!rule.selectors.includes('.app-shell > div'));
      }
    });
    rule.walkDecls('cursor', declaration => {
      if (declaration.value === 'none') {
        assert.ok(rule.selectors.every(selector => selector.includes(':not(:has(dialog[open]))')),
          'Top-layer dialogs need the native pointer, not a hidden cursor behind them');
      }
    });
  });
  for (const selector of ['.signal-cursor', '.command-backdrop', '.scroll-progress', '.ambient-field']) {
    assert.ok(fixed.has(selector), selector);
  }
});
