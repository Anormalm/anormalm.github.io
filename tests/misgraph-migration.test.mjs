import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { relative, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { MISGRAPH_MIGRATION_READY, MISGRAPH_ORIGIN, MISGRAPH_URL } from '../src/data/misgraph.js';
import { projects, publications } from '../src/data/portfolio.js';

const source = new URL('../public/misgraph/', import.meta.url);
const dist = new URL('../dist/', import.meta.url);
const pages = (await readdir(source)).filter(file => file.endsWith('.html'));

test('the portfolio serves every canonical page without a redirect loop', async () => {
  assert.equal(MISGRAPH_URL, MISGRAPH_MIGRATION_READY ? MISGRAPH_ORIGIN + '/' : '/misgraph/');
  assert.equal(projects.find(p => p.title === 'MisGraph').live, MISGRAPH_URL);
  assert.equal(publications.find(p => p.title.startsWith('Graph Evidence')).link, MISGRAPH_URL);
  for (const file of pages) {
    const html = await readFile(new URL('misgraph/' + file, dist), 'utf8');
    if (MISGRAPH_MIGRATION_READY) {
      const target = MISGRAPH_URL + (file === 'index.html' ? '' : file);
      assert.ok(html.includes('location.replace(' + JSON.stringify(target) + ' + location.search + location.hash)'));
      assert.ok(html.includes('rel="canonical" href="' + target + '"'));
      continue;
    }
    assert.equal(html, await readFile(new URL(file, source), 'utf8'));
    assert.doesNotMatch(html, /misgraph\.anormalm\.com|data-misgraph-migration/);
    assert.ok(html.includes('rel="canonical" href="https://anormalm.com/misgraph/' + (file === 'index.html' ? '' : file) + '"'), file);
  }
});

test('all GroundLM pages preserve filters, encoded values and bookmarks', async () => {
  for (const file of pages) {
    const html = await readFile(new URL('groundlm/' + file, dist), 'utf8');
    const target = MISGRAPH_URL + (file === 'index.html' ? '' : file);
    assert.ok(html.includes('<noscript><meta http-equiv="refresh" content="0;url=' + target + '"'));
    const script = html.match(/<script>(.*?)<\/script>/s)[1];
    for (const [search, hash] of [['', ''], ['?status=all&model=A%2FB', '#leaderboard'], ['?q=%3Cscript%3E', '#cite']]) {
      let actual;
      runInNewContext(script, { location: { search, hash, replace: url => { actual = url; } } });
      assert.equal(actual, target + search + hash, file);
    }
  }
});

test('old direct downloads and data still return the original bytes', async () => {
  for (const file of await readdir(source, {recursive:true, withFileTypes:true})) {
    if (!file.isFile() || file.name.endsWith('.html')) continue;
    const path = relative(fileURLToPath(source), join(file.parentPath, file.name));
    assert.deepEqual(await readFile(new URL('groundlm/' + path, dist)), await readFile(new URL(path, source)), path);
  }
});

import { renderMisgraphRedirect } from '../scripts/build-misgraph-redirects.mjs';

test('every legacy page redirects to its matching path with queries and fragments intact', async () => {
  for (const file of (await readdir(source)).filter(file => file.endsWith('.html'))) {
    const original = await readFile(new URL(file, source), 'utf8');
    const rendered = renderMisgraphRedirect(original, file);
    const target = `${MISGRAPH_ORIGIN}/${file === 'index.html' ? '' : file}`;
    assert.ok(rendered.includes(`rel="canonical" href="${target}"`), file);
    assert.match(rendered, /<noscript><p>MisGraph has moved/);
    assert.ok(rendered.includes(original.slice(original.indexOf('<main'))), file);
    const script = rendered.match(/<script data-misgraph-migration>(.*?)<\/script>/s)[1];
    for (const [search, hash] of [['', ''], ['?status=all&model=A%2FB', '#leaderboard'], ['?q=%3Cscript%3E', '#cite']]) {
      let actual;
      runInNewContext(script, { location: { search, hash, replace: url => { actual = url; } } });
      assert.equal(actual, target + search + hash, file);
    }
  }
});
