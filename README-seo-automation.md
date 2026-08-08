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
