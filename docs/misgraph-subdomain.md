# MisGraph compatibility

The [subdomain deployment](https://github.com/Anormalm/misgraph-domain) reads
the public source in [misgraph-site](https://github.com/Anormalm/misgraph-site).
Its separate deployment lets both old project URLs work before DNS is ready.

Until the [domain checks](project-domains.md) pass, /misgraph/ serves all
16 pages and /groundlm/ opens the equivalent path. A verified build switches
portfolio links and HTML redirects to https://misgraph.anormalm.com/ while
preserving searches, fragments and a no-JavaScript fallback. PDFs, datasets
and other assets remain files at their earlier locations. The project alias
/misgraph-site/ continues through /misgraph/ without a redirect loop.

For updates, sync the public site source with public/misgraph/ and dispatch
the subdomain build. Keep private research material out of both deployments.
