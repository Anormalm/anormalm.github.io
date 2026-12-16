import { verifiedDomains } from './verifiedDomains.js';

// Enable each cutover only after checking its DNS, valid HTTPS certificate,
// deployment content, and legacy URLs. Pending sites keep working old links.
export const PROJECT_SITES = {
  misgraph: {
    name: 'MisGraph',
    origin: 'https://misgraph.anormalm.com',
    ready: verifiedDomains.includes('misgraph'),
    paths: { home: '' },
    legacyUrls: { home: '/misgraph/' },
  },
  evidence: {
    name: 'Evidence Audits',
    origin: 'https://evidence.anormalm.com',
    ready: verifiedDomains.includes('evidence'),
    paths: { home: '' },
    legacyUrls: { home: 'https://anormalm.com/evidence-audits/' },
  },
  shuorenhua: {
    name: 'shuorenhua Bench',
    origin: 'https://shuorenhua.anormalm.com',
    ready: verifiedDomains.includes('shuorenhua'),
    paths: { home: '', sweep: 'wide/' },
    legacyUrls: { home: 'https://human-bench-sandy.vercel.app/', sweep: 'https://human-bench-sandy.vercel.app/wide' },
  },
  radar: {
    name: 'Benchmark Radar mirror',
    origin: 'https://radar.anormalm.com',
    ready: verifiedDomains.includes('radar'),
    paths: { home: '' },
    legacyUrls: { home: 'https://benchmark-radar.org/' },
  },
  recursive: {
    name: 'Recursive Web',
    origin: 'https://recursive.anormalm.com',
    ready: verifiedDomains.includes('recursive'),
    paths: { home: '', original: 'original/', archive: 'v2/' },
    legacyUrls: {
      home: 'https://anormalm.com/recursive-web/',
      original: 'https://anormalm.com/recursive-web/',
      archive: 'https://anormalm.com/recursive-web-2/',
    },
  },
  osint: {
    name: 'OSINT Investigation Bench',
    origin: 'https://osint.anormalm.com',
    ready: verifiedDomains.includes('osint'),
    paths: { home: '' },
    legacyUrls: { home: 'https://github.com/Anormalm/osint-site#readme' },
  },
};

export function projectSiteUrl(id, page = 'home', ready = PROJECT_SITES[id]?.ready) {
  const site = PROJECT_SITES[id];
  if (!site || !Object.hasOwn(site.paths, page)) throw new Error('Unknown project site or page');
  return ready ? `${site.origin}/${site.paths[page]}` : site.legacyUrls[page];
}
