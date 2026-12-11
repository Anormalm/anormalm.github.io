import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { PROJECT_SITES, projectSiteUrl } from '../src/data/projectSites.js';
import { projects, researchProjects } from '../src/data/portfolio.js';
import { MISGRAPH_ORIGIN, MISGRAPH_MIGRATION_READY, MISGRAPH_URL } from '../src/data/misgraph.js';

test('each domain is independently gated and supports both pending and ready URLs', () => {
  assert.deepEqual(Object.keys(PROJECT_SITES), ['misgraph', 'evidence', 'recursive']);
  for (const [id, site] of Object.entries(PROJECT_SITES)) {
    assert.equal(new URL(site.origin).protocol, 'https:');
    assert.equal(typeof site.ready, 'boolean');
    for (const page of Object.keys(site.paths)) {
      assert.equal(projectSiteUrl(id, page, false), site.legacyUrls[page]);
      assert.equal(projectSiteUrl(id, page, true), `${site.origin}/${site.paths[page]}`);
      assert.equal(projectSiteUrl(id, page), projectSiteUrl(id, page, site.ready));
    }
  }
  assert.throws(() => projectSiteUrl('missing'));
  assert.throws(() => projectSiteUrl('recursive', 'missing'));
  assert.equal(MISGRAPH_ORIGIN, PROJECT_SITES.misgraph.origin);
  assert.equal(MISGRAPH_MIGRATION_READY, PROJECT_SITES.misgraph.ready);
  assert.equal(MISGRAPH_URL, projectSiteUrl('misgraph'));
});

test('Evidence Audits and both Recursive Web versions are discoverable in the portfolio', async () => {
  const evidence = projects.find(project => project.title === 'Evidence Audits');
  const recursive = projects.find(project => project.title === 'Recursive Web');
  assert.ok(researchProjects.includes(evidence));
  assert.equal(evidence.live, projectSiteUrl('evidence'));
  assert.equal(recursive.live, projectSiteUrl('recursive'));
  assert.equal(recursive.additionalLinks[0].href, projectSiteUrl('recursive', 'archive'));
  const html = await readFile(new URL('../dist/projects/index.html', import.meta.url), 'utf8');
  for (const url of [evidence.live, recursive.live, recursive.additionalLinks[0].href]) assert.ok(html.includes(`href="${url}"`), url);
  assert.match(html, /Archive game/);
});

test('the migration does not recreate retired OSINT presentations or absorb independent project sites', async () => {
  for (const path of ['osint-1', 'osint-intro', 'ip', 'recursive-web', 'recursive-web-2', 'evidence-audits']) {
    await assert.rejects(stat(new URL(`../dist/${path}/`, import.meta.url)), { code: 'ENOENT' });
  }
  assert.equal(projects.find(project => project.title === 'shuorenhua Bench').live, 'https://human-bench-sandy.vercel.app');
});
