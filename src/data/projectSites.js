// Enable each cutover only after checking its DNS, valid HTTPS certificate,
// deployment content, and legacy URLs. Pending sites keep working old links.
export const PROJECT_SITES = {
  misgraph: {
    name: 'MisGraph',
    origin: 'https://misgraph.anormalm.com',
    ready: false,
    paths: { home: '' },
    legacyUrls: { home: '/misgraph/' },
  },
  evidence: {
    name: 'Evidence Audits',
    origin: 'https://evidence.anormalm.com',
    ready: false,
    paths: { home: '' },
    legacyUrls: { home: 'https://anormalm.com/evidence-audits/' },
  },
  recursive: {
    name: 'Recursive Web',
    origin: 'https://recursive.anormalm.com',
    ready: false,
    paths: { home: '', original: 'original/', archive: 'v2/' },
    legacyUrls: {
      home: 'https://anormalm.com/recursive-web/',
      original: 'https://anormalm.com/recursive-web/',
      archive: 'https://anormalm.com/recursive-web-2/',
    },
  },
};

export function projectSiteUrl(id, page = 'home', ready = PROJECT_SITES[id]?.ready) {
  const site = PROJECT_SITES[id];
  if (!site || !Object.hasOwn(site.paths, page)) throw new Error('Unknown project site or page');
  return ready ? `${site.origin}/${site.paths[page]}` : site.legacyUrls[page];
}
