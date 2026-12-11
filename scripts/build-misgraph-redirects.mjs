import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { MISGRAPH_MIGRATION_READY, MISGRAPH_ORIGIN } from '../src/data/misgraph.js';

export function renderMisgraphRedirect(html, file) {
  const target = `${MISGRAPH_ORIGIN}/${file === 'index.html' ? '' : file}`;
  const redirect = `<script data-misgraph-migration>location.replace(${JSON.stringify(target)} + location.search + location.hash);</script>`;
  // Preserve the complete old page as a no-JavaScript fallback. Downloads, data,
  // and assets are never replaced with redirect HTML.
  return html
    .replace(/(<link rel="canonical" href=")[^"]*("\s*\/?>)/, `$1${target}$2`)
    .replace('</head>', `${redirect}</head>`)
    .replace(/(<body\b[^>]*>)/, `$1<noscript><p>MisGraph has moved. <a href="${target}">Open this page on misgraph.anormalm.com</a>. The archived page remains available below.</p></noscript>`);
}

export async function buildMisgraphRedirects({
  enabled = MISGRAPH_MIGRATION_READY,
  directory = new URL('../dist/misgraph/', import.meta.url),
} = {}) {
  if (!enabled) return;
  for (const file of await readdir(directory)) {
    if (!file.endsWith('.html')) continue;
    const path = new URL(file, directory);
    await writeFile(path, renderMisgraphRedirect(await readFile(path, 'utf8'), file));
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  await buildMisgraphRedirects();
}
