# Project domains

Each subdomain uses one GoDaddy CNAME pointing to `anormalm.github.io`.
Only add the five names below. Preserve the apex, www, nameservers and mail records.
Each repository must have its own Pages custom domain configured before DNS is added.

| Name | Deployment under Anormalm | Existing address |
| --- | --- | --- |
| misgraph | misgraph-domain | https://anormalm.com/misgraph/ |
| evidence | evidence-audits-site | https://anormalm.com/evidence-audits/ |
| recursive | recursive-web-site | https://anormalm.com/recursive-web/ and https://anormalm.com/recursive-web-2/ |
| shuorenhua | shuorenhua-site | https://human-bench-sandy.vercel.app/ |
| radar | benchmark-radar-site | https://benchmark-radar.org/ |

## Activation

Run `npm run check:domains` for a read-only report. After DNS and certificate
issuance, enable HTTPS enforcement on the five Pages projects, then dispatch
the portfolio's Deploy to GitHub Pages workflow. Every build checks each host
independently. The CNAME, TLS, build metadata and page-specific checks must
all pass before a portfolio link can switch. Pending sites keep working links.
The build writes verification results in the runner only. Do not commit those
generated changes. Rebuilding without the prepare step restores old destinations.

## Compatibility

- [MisGraph](misgraph-subdomain.md) keeps the GroundLM and GitHub project aliases.
- Evidence Audits keeps the original evaluation UI, reports and data downloads.
- The two Recursive Web games remain available at the old addresses for saved
  progress and QR receipts. The subdomain has a selector, /original/ and /v2/.
- The shuorenhua public workbench uses the same demo files and local imports.
  The Vercel address remains available to export earlier annotations.
- Radar is an independent noncommercial snapshot with the original attribution
  and source. The upstream website remains independent. It is not a portfolio
  authorship claim. Refresh the mirror only with a verified upstream release.

These checks never use model inference, transmit saves or access private data.
