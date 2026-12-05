# Organic growth operations — 2026-12-06

The preparation kit is kept outside the public repository as a separate local growth kit. It contains public community research, approval drafts and 15 real app demonstrations. No community posts, messages, reviews or invitations have been sent. No advertising or paid services were purchased.

## Feedback

`#feedback` provides a seven-language form with an explicit preview. It opens a prefilled **public GitHub issue** only after the learner chooses the link; GitHub requires an account and a separate Submit action. The app does not transmit the text or automatically include progress, answers, device identifiers or contact information. A text download works offline, but is **not delivery** to the developer. GitHub Issues is enabled for this repository. The issue template reminds reporters to omit personal data and textbook excerpts.

Triage: acknowledge a valid report, reproduce against the material ID, check the original explanation, fix and test, then reference the release in the issue. Do not automatically accept proposed language corrections. Public reporters should avoid identifying details; maintainers should redact accidentally exposed personal information.

## Campaign attribution

Links use `utm_campaign=first1000`, `utm_medium=community|video|partner`, a fixed source from `public/campaign-attribution.js`, and `utm_content=c001…c150|v01…v15`. Code `c150` is reserved for technical QA and must be excluded from acquisition reports. Only these public codes are accepted. Unknown sources, campaigns, content codes, arbitrary URL parameters and fragments are never forwarded to Umami. No campaign visitor ID is generated.

Before consent there is no attribution storage or analytics request. Valid nonpersonal campaign codes are carried on internal landing links. After consent they are kept in sessionStorage with a 30-minute inactivity expiry and included as `campaign`, `campaign_source`, `campaign_medium`, `campaign_content` event properties. Revoking consent clears this storage. DNT/GPC still prevents tracking. The same consent gate applies to landing and app pages.

In Umami use event/property filters for `campaign=first1000`, then group by `campaign_content` or `campaign_source`. URLs are deliberately normalized, so do **not** expect arbitrary UTM query strings in standard URL reports. `exam_completed` is a completed test/exam, not a donation. A learning-section page view is a practice-entry proxy, not proof of study. Unique visitors are consented browser estimates, not an exact count of distinct humans; blocked analytics and cross-device visits prevent an exact user census. Never add per-channel unique counts to claim a deduplicated total.

## Search ownership

Google Search Console can use the URL-prefix property `https://kuretao.github.io/BoyaExamPrep/`. A Domain property would require DNS control over `github.io`, which this project does not have. Use Google's HTML **meta tag** method, then install only the public content value:

```sh
node scripts/configure-search-verification.mjs google PUBLIC_META_CONTENT
```

Bing Webmaster Tools supports meta-tag verification or importing an already verified Search Console property. For an independent Bing tag:

```sh
node scripts/configure-search-verification.mjs bing PUBLIC_META_CONTENT
```

Build, deploy and verify the tag on the public app root; then click Verify in the owner's provider account. Submit `https://kuretao.github.io/BoyaExamPrep/sitemap.xml`. Leave tags installed. No invented verification tokens are shipped. No ownership, sitemap submission, indexing or search impressions are claimed: the required authenticated owner setup has not been completed. The project-level robots.txt does not control the host-root robots.txt; sitemap submission is therefore useful.

Sources checked 2026-12-06:
- https://support.google.com/webmasters/answer/9008080
- https://blogs.bing.com/webmaster/2025/6/Start-Using-Bing-Webmaster-Tools-to-Improve-Your-Site-Visibility/
- https://www2.bing.com/webmasters/help/add-and-verify-site-12184f8b

## Hosting and voluntary support

GitHub Pages prohibits using its free hosting for an online business, e-commerce or a site primarily facilitating commercial transactions or commercial SaaS. The published limits do **not** establish a blanket exemption for voluntary donations. The current educational app is free, with payment feature flags disabled. This review is not legal/provider approval to enable WeChat Pay, Alipay, Boosty or other payment links. GitHub Sponsors exists for eligible contributors, but that does not override Pages terms or confirm this owner's eligibility.

Current Pages limits include a 1 GB published-site limit and a soft 100 GB/month bandwidth limit. The repository deploys through GitHub Actions; the 10 builds/hour soft limit described for native Pages builds does not apply to a custom Actions workflow. No domain purchase is necessary.

**Commercial fallback: Cloudflare Pages Free**, subject to its self-serve terms and acceptable-use restrictions. Its published offer does not impose the Vercel Hobby personal/noncommercial-only condition. Free Pages includes 500 builds/month, one concurrent build, 20,000 files/site, 25 MiB/file and unlimited static requests/bandwidth. The optional Workers/Functions products have separate quotas; this app does not need them. Use the included pages.dev hostname and GitHub integration, and keep the account on Free with no paid add-ons. There is no deployment or billing configuration in Cloudflare yet.

Migration checklist: connect only this GitHub repository and `main`; use `npm ci && npm run build`, output `dist`, and `BOYA_BASE_PATH=/`; update canonical/OG/sitemap origin in `scripts/build-public.mjs` and root HTML, analytics domain, links and QR. Validate PWA scope, routes and assets before switching promotion links. Export progress on the old origin and import on the new one; localStorage cannot move across domains automatically. Keep the old public link with migration instructions until users can export. Never silently reset progress. Test the chosen hostname from actual mainland-China networks: free pages.dev reachability is not guaranteed, and this run did not perform a China-network probe.

Vercel Hobby is not the commercial fallback: its documentation explicitly restricts it to personal noncommercial use.

Sources checked 2026-12-06:
- https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- https://docs.github.com/en/sponsors/getting-started-with-github-sponsors/about-github-sponsors
- https://developers.cloudflare.com/pages/platform/limits/
- https://www.cloudflare.com/products/pages/
- https://www.cloudflare.com/terms/
- https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/
- https://vercel.com/docs/plans/hobby
