import { PROJECT_SITES, projectSiteUrl } from './projectSites.js';

// Switch only after the subdomain resolves and its HTTPS certificate is ready.
// Until then, all existing portfolio links and research pages remain usable.
export const MISGRAPH_ORIGIN = PROJECT_SITES.misgraph.origin;
export const MISGRAPH_MIGRATION_READY = PROJECT_SITES.misgraph.ready;
export const MISGRAPH_URL = projectSiteUrl('misgraph');
