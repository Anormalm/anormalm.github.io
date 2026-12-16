# MisGraph links

[MisGraph](https://anormalm.com/misgraph/) lives in `public/misgraph/`. Keep
the portfolio, citations and sitemap pointed here. Never redirect this directory
back to the subdomain.

The portfolio build maps each old `/groundlm/` page to its matching page under
`/misgraph/`. The [standalone build](https://github.com/Anormalm/misgraph-site)
does the same for the GitHub project URL and any hostname attached to it.
The redirects keep query parameters and fragments in the browser. Downloads
and data remain available as files at each address.

For example, `/groundlm/results.html?size=32#performance` should end at
`/misgraph/results.html?size=32#performance`. Verify the same path on the
standalone site and check that the paper and dataset still download directly.
