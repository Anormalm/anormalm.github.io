import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';
import { buildMisgraphRedirects, renderMisgraphRedirect } from '../scripts/build-misgraph-redirects.mjs';
import { MISGRAPH_MIGRATION_READY, MISGRAPH_ORIGIN, MISGRAPH_URL } from '../src/data/misgraph.js';
import { projects, publications } from '../src/data/portfolio.js';

const source = new URL('../public/misgraph/', import.meta.url);
const dist = new URL('../dist/misgraph/', import.meta.url);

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

test('redirect builder is gated and never rewrites downloads or data', async () => {
  const directoryPath = await mkdtemp(join(tmpdir(), 'misgraph-redirect-test-'));
  const directory = pathToFileURL(`${directoryPath}/`);
  try {
    const original = await readFile(new URL('index.html', source), 'utf8');
    const bytes = Buffer.from('%PDF-original-download');
    await writeFile(new URL('index.html', directory), original);
    await writeFile(new URL('paper.pdf', directory), bytes);
    await writeFile(new URL('results.json', directory), '{"unchanged":true}');
    await buildMisgraphRedirects({ directory, enabled: false });
    assert.equal(await readFile(new URL('index.html', directory), 'utf8'), original);
    await buildMisgraphRedirects({ directory, enabled: true });
    assert.match(await readFile(new URL('index.html', directory), 'utf8'), /data-misgraph-migration/);
    assert.deepEqual(await readFile(new URL('paper.pdf', directory)), bytes);
    assert.equal(await readFile(new URL('results.json', directory), 'utf8'), '{"unchanged":true}');
  } finally {
    await rm(directoryPath, { recursive: true, force: true });
  }
});

test('portfolio links and built legacy pages share the same cutover state', async () => {
  assert.equal(MISGRAPH_URL, MISGRAPH_MIGRATION_READY ? `${MISGRAPH_ORIGIN}/` : '/misgraph/');
  assert.equal(projects.find(project => project.title === 'MisGraph').live, MISGRAPH_URL);
  assert.equal(publications.find(publication => publication.title.startsWith('Graph Evidence')).link, MISGRAPH_URL);
  for (const file of (await readdir(source)).filter(file => file.endsWith('.html'))) {
    const html = await readFile(new URL(file, dist), 'utf8');
    assert.equal(html.includes('data-misgraph-migration'), MISGRAPH_MIGRATION_READY, file);
  }
  for (const file of ['downloads/paper.pdf', 'downloads/poster.pdf', 'downloads/hard-v1/groundlm_hard_v1.zip']) {
    assert.deepEqual(await readFile(new URL(file, dist)), await readFile(new URL(file, source)), file);
  }
});
