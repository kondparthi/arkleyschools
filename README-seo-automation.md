# Arkley SEO automation

This workflow collects read-only Google Search Console data and stores the latest report in `reports/search-console/`.

## Required GitHub Actions secrets

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_REFRESH_TOKEN`
- `SEARCH_CONSOLE_SITE_URL`

For the domain property shown in Search Console, use:

```
SEARCH_CONSOLE_SITE_URL=sc-domain:arkleyschools.com
```

Do not use `https://arkleyschools.com/` for this domain-property value. The workflow runs at 14:00 UTC every Monday and can also be started with **Run workflow**. The fixed UTC schedule is 9:00 AM during Central Daylight Time and 8:00 AM during Central Standard Time.

The collector intentionally uses only read-only Search Console access. It does not publish website changes, edit Google Business Profile, create reviews, or modify production configuration.

## What the report tracks

The goal is page-one visibility for people searching for a school near us — not
for people already searching "Arkley" by name. Every run classifies each query:

| Type | Meaning |
| --- | --- |
| `brand` | Contains Arkley, or The Paatashala (the previous identity) |
| `discovery` | Names somewhere in the catchment, or asks for a kind of school. **This is the goal.** |
| `collision` | Another school we rank for by accident of spelling — Ardsley, Ackley, tadika. Permanently unconvertible. |
| `unrelated` | Everything else |

The headline goal number is **discovery queries at position 10 or better**.
Baseline at 7 Aug 2026: **0 of 2**, best position 53. Queries in positions
11–20 are reported separately as striking distance — those are the ones closest
to breaking through.

## Reading the numbers carefully

Three things that previously made the report misleading, now handled:

- **Page totals are aggregated `byPage`; everything else is `byProperty`.** One
  search showing two Arkley URLs is one property impression but two page
  impressions, so the page table sums higher than the headline on purpose. Both
  figures are correct and they are not comparable. Each table says which it uses.
- **An empty previous period means no history, not no traffic.** The property
  collected nothing before roughly 9 July 2026. The report now says so rather
  than printing `0 clicks / 0.00% CTR`, which read like a turnaround.
- **Every run archives a dated snapshot** to `reports/search-console/history/`.
  Before this, each run overwrote the last and the only history was whatever git
  happened to retain — two snapshots whose windows overlapped by 26 of 28 days.
