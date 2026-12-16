import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { PROJECT_SITES, projectSiteUrl } from '../src/data/projectSites.js';
import { projects, researchProjects } from '../src/data/portfolio.js';

test('each domain is independently gated and supports both pending and ready URLs', () => {
  assert.deepEqual(Object.keys(PROJECT_SITES), ['misgraph', 'evidence', 'shuorenhua', 'radar', 'recursive', 'osint']);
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
  assert.equal(projects.find(project => project.title === 'shuorenhua Bench').live, projectSiteUrl('shuorenhua'));
});

test('all six public projects link to the matching verified origin or working fallback', async () => {
  const html = await readFile(new URL('../dist/projects/index.html', import.meta.url), 'utf8');
  for (const [id, title] of Object.entries({
    misgraph: 'MisGraph', evidence: 'Evidence Audits', recursive: 'Recursive Web',
    shuorenhua: 'shuorenhua Bench', radar: 'Benchmark Radar', osint: 'OSINT Investigation Bench',
  })) {
    const entry = projects.find(p => p.title === title);
    assert.equal(entry.live, projectSiteUrl(id));
    assert.ok(html.includes(`href="${entry.live}"`), title);
  }
  const overview = projects.find(p => p.title === 'OSINT Investigation Bench');
  assert.equal(overview.link, 'https://github.com/Anormalm/osint-site');
  assert.equal(projectSiteUrl('osint', 'home', true), 'https://osint.anormalm.com/');
  const radar = projects.find(p => p.title === 'Benchmark Radar');
  assert.ok(!researchProjects.includes(radar));
  assert.match(radar.description, /independent mirror.*Koutian Wu/);
  assert.ok(html.includes('href="https://benchmark-radar.org/"'));
});
