export const MISGRAPH_ORIGIN = 'https://misgraph.anormalm.com';

// Switch only after the subdomain resolves and its HTTPS certificate is ready.
// Until then, all existing portfolio links and research pages remain usable.
export const MISGRAPH_MIGRATION_READY = false;
export const MISGRAPH_URL = MISGRAPH_MIGRATION_READY ? `${MISGRAPH_ORIGIN}/` : '/misgraph/';
