import { writeFile } from 'node:fs/promises';
import { resolveCname } from 'node:dns/promises';
import { PROJECT_SITES } from '../src/data/projectSites.js';

const probes = {
  osint: [['/', 'text/html', 'OSINT Investigation Bench · Lifan Hu']],
  misgraph: [
    ['/', 'text/html', 'MisGraph'],
    ['/history.html', 'text/html', 'MisGraph'],
    ['/run.html', 'text/html', 'MisGraph'],
    ['/downloads/paper.pdf', 'application/pdf', null],
  ],
  evidence: [
    ['/', 'text/html', 'Evidence Audits'],
    ['/evaluate.html?sample=1', 'text/html', 'Evidence Audits'],
    ['/cases.json', 'application/json', null],
  ],
  shuorenhua: [
    ['/', 'text/html', '说人话'],
    ['/wide/', 'text/html', 'wideNotice'],
    ['/api/report.json', 'application/json', 'schema_version'],
    ['/api/bundle.json', 'application/json', 'schema_version'],
  ],
  radar: [
    ['/', 'text/html', 'data-independent-mirror'],
    ['/leaderboard/', 'text/html', 'Benchmark Radar'],
    ['/mirror/', 'text/html', 'Source and licenses'],
  ],
  recursive: [
    ['/', 'text/html', 'Recursive Web'],
    ['/original/', 'text/html', 'Recursive Web'],
    ['/v2/', 'text/html', 'js/engine.js'],
    ['/v2/catalog.html', 'text/html', 'catalog'],
  ],
};

const results = await Promise.all(Object.entries(PROJECT_SITES).map(async ([id, site]) => {
  const hostname = new URL(site.origin).hostname;
  const result = { project: site.name, hostname, portfolioCutover: site.ready, cname: [], checks: [] };
  try { result.cname = await resolveCname(hostname); } catch (error) { result.dnsError = error.code; }
  if (!result.cname.some(name => name.toLowerCase().replace(/\.$/, '') === 'anormalm.github.io')) {
    return { ...result, ready: false };
  }
  // The public OSINT overview is a single static page without a build manifest.
  const checks = id === 'osint' ? probes[id] : [['/deployment.json', 'application/json', hostname], ...probes[id]];
  for (const [path, type, marker] of checks) {
    try {
      // Ordinary HTTPS validation is intentional: never disable TLS checks or
      // override DNS here. This is the real visitor path, not a staging probe.
      const response = await fetch(site.origin + path, { signal: AbortSignal.timeout(12000) });
      const matchesOrigin = response.url === site.origin + path;
      const matchesType = response.headers.get('content-type')?.includes(type) === true;
      const matchesContent = marker === null || (await response.text()).includes(marker);
      result.checks.push({ path, status: response.status, ready: response.status === 200 && matchesOrigin && matchesType && matchesContent });
    } catch (error) {
      result.checks.push({ path, ready: false, error: error.cause?.code || error.name });
      break;
    }
  }
  result.ready = result.checks.length === checks.length && result.checks.every(check => check.ready);
  return result;
}));
console.log(JSON.stringify(results, null, 2));
if (process.argv.includes('--prepare')) {
  const active = Object.keys(PROJECT_SITES).filter((_, i) => results[i].ready);
  await writeFile(new URL('../src/data/verifiedDomains.js', import.meta.url),
    'export const verifiedDomains = ' + JSON.stringify(active) + ';\n');
} else if (results.some(result => !result.ready)) process.exitCode = 1;
