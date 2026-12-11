# Standalone project domains

The portfolio remains the personal hub. Active research and creative projects
have separate deployment targets, while the existing URLs remain usable.

| Project | Intended domain | Deployment repository | Authoritative source |
| --- | --- | --- | --- |
| MisGraph | `misgraph.anormalm.com` | `Anormalm/misgraph-site` | `site/` in that repository |
| Evidence Audits | `evidence.anormalm.com` | `Anormalm/evidence-audits-site` | `Anormalm/evidence-audits`, `codex/demo-site` |
| Recursive Web | `recursive.anormalm.com` | `Anormalm/recursive-web-site` | Original and archive game repositories, both `main` |

Evidence Audits and Recursive Web deployment workflows refresh hourly from
their public source repositories, with manual dispatch for immediate releases.
They verify artifacts before publishing. No cross-repository write credential
is required. Game source repositories and their original Pages endpoints stay
enabled. Source revisions are recorded in each new site's `deployment.json`.

## DNS and activation

At GoDaddy, add these records without changing apex, `www`, email, or any other
existing records. GitHub Pages must already be configured for each hostname.

| Type | Name | Value |
| --- | --- | --- |
| CNAME | `misgraph` | `anormalm.github.io` |
| CNAME | `evidence` | `anormalm.github.io` |
| CNAME | `recursive` | `anormalm.github.io` |

After DNS resolves, wait for certificates and enable Enforce HTTPS on each
deployment. Run `npm run check:domains`; it uses real DNS and normal TLS
verification, validates expected page content, and never makes model calls.
Set each `ready` flag independently in `src/data/projectSites.js` only once that
domain passes. Build, run the full test suite, and deploy the portfolio.

Before activation, all portfolio links still point to working old addresses.
Evidence Audits is now included in the research catalog; Recursive Web exposes
both the original game and archive game, even while DNS is pending.

## Old links and saves

- MisGraph HTML redirects are gated with the portfolio cutover. They retain
  paths, queries, and fragments; PDFs, data and release downloads remain at the
  old `/misgraph/` and `/groundlm/` URLs. See [MisGraph details](misgraph-subdomain.md).
- Evidence Audits keeps its original `/evidence-audits/` deployment, including
  `evaluate.html?sample=1` and the public data/downloads. It is not replaced by
  an unready redirect or copied into this portfolio's build output.
- Recursive Web keeps both `/recursive-web/` and `/recursive-web-2/` playable.
  The new host serves a selector at `/`, the original at `/original/`, and the
  archive at `/v2/`. Do not force archive players across origins: their local
  progress, notes and QR receipts do not automatically follow. The hub explains
  the existing save export/import procedure and links to the original address.
  No save is read or transmitted by the hub. Physical QR links remain intact.
- OSINT presentation paths remain offline. This change does not restore them.
  Mochizuki's `/ip/` user guide, shuorenhua's Vercel deployment, and Benchmark
  Radar's independent domain are unchanged.

Rollback: set the affected portfolio flag to `false` and redeploy. Existing
project endpoints continue serving their original content and saved sessions.
