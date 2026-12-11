# MisGraph subdomain cutover

The standalone website source and GitHub Pages deployment now live in
<https://github.com/Anormalm/misgraph-site>. Its custom domain is
`misgraph.anormalm.com`. The evaluation-code repository is unchanged.

The cutover is deliberately gated by `PROJECT_SITES.misgraph.ready` in
`src/data/projectSites.js` (re-exported as `MISGRAPH_MIGRATION_READY`). Leave it
`false` until DNS and HTTPS are verified. See [all project domains](project-domains.md).

## Activate

1. At GoDaddy, add `CNAME misgraph → anormalm.github.io`. Do not change apex,
   `www`, mail, or other existing records.
2. Wait for DNS and the GitHub Pages certificate, enable HTTPS enforcement, and
   check the new home, history, evaluation page, methodology, and PDF downloads.
3. Set `PROJECT_SITES.misgraph.ready` to `true`, build, run all tests, and deploy this
   repository. Portfolio project/publication links and the `/groundlm/` aliases
   switch together. The old MisGraph pages are removed from the portfolio's
   sitemap; the standalone site has its own sitemap.
4. Verify `/misgraph/`, `/misgraph/history.html`, and a URL containing both a
   query and fragment. Every HTML path redirects to the equivalent new path.

## Compatibility and rollback

GitHub Pages does not provide configurable server-side redirects here, so HTML
pages use `location.replace`, preserving `location.search` and `location.hash`.
Without JavaScript, the complete archived page and a link to the new location
remain available. Downloads and data remain byte-for-byte available at the old
`/misgraph/` and `/groundlm/` paths. Do not remove those directories.

To roll back the cutover, set the flag to `false` and redeploy. The preserved
`public/misgraph/` source restores the former pages and links without relying on
the new domain. Future research-site changes belong in `misgraph-site/site/`.
