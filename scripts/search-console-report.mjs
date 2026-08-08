const required = [
  "SEARCH_CONSOLE_SITE_URL",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GOOGLE_REFRESH_TOKEN",
  "GOOGLE_CLOUD_PROJECT_ID",
];

for (const name of required) {
  if (!process.env[name]) throw new Error(`Missing required environment variable: ${name}`);
}

const siteUrl = process.env.SEARCH_CONSOLE_SITE_URL;
const apiRoot = "https://www.googleapis.com/webmasters/v3/sites";
const dayMs = 24 * 60 * 60 * 1000;

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

function rangeEnding(daysAgo, length) {
  const end = new Date(Date.now() - daysAgo * dayMs);
  const start = new Date(end.getTime() - (length - 1) * dayMs);
  return { startDate: isoDate(start), endDate: isoDate(end) };
}

async function responseJson(response, label) {
  const body = await response.text();
  let parsed;
  try {
    parsed = body ? JSON.parse(body) : {};
  } catch {
    throw new Error(`${label} returned non-JSON (${response.status})`);
  }
  if (!response.ok) {
    const detail = parsed.error?.message || parsed.error_description || `HTTP ${response.status}`;
    throw new Error(`${label} failed: ${detail}`);
  }
  return parsed;
}

async function getAccessToken() {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
  });
  return (await responseJson(response, "OAuth token request")).access_token;
}

async function querySearchConsole(accessToken, range, dimensions = []) {
  const endpoint = `${apiRoot}/${encodeURIComponent(siteUrl)}/searchAnalytics/query`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      authorization: `Bearer ${accessToken}`,
      "content-type": "application/json",
      "x-goog-user-project": process.env.GOOGLE_CLOUD_PROJECT_ID,
    },
    body: JSON.stringify({
      ...range,
      dimensions,
      rowLimit: 25000,
      dataState: "final",
    }),
  });
  return responseJson(response, `Search Console query (${dimensions.join(",") || "summary"})`);
}

function summarize(rows = []) {
  return rows.reduce(
    (totals, row) => ({
      clicks: totals.clicks + (row.clicks || 0),
      impressions: totals.impressions + (row.impressions || 0),
      positionWeighted: totals.positionWeighted + (row.position || 0) * (row.impressions || 0),
    }),
    { clicks: 0, impressions: 0, positionWeighted: 0 },
  );
}

function metrics(rows = []) {
  const totals = summarize(rows);
  return {
    clicks: totals.clicks,
    impressions: totals.impressions,
    ctr: totals.impressions ? totals.clicks / totals.impressions : 0,
    position: totals.impressions ? totals.positionWeighted / totals.impressions : null,
  };
}

function compactRows(rows = [], key) {
  return rows.map((row) => ({
    [key]: row.keys?.[0] || "",
    clicks: row.clicks || 0,
    impressions: row.impressions || 0,
    ctr: row.ctr || 0,
    position: row.position ?? null,
  }));
}

function isLocalQuery(value) {
  return /madeenaguda|miyapur|hafeezpet|chandanagar|serilingampally|hyderabad/i.test(value);
}

function markdown(report) {
  const format = (value, digits = 2) => value == null ? "—" : Number(value).toFixed(digits);
  const period = (label, data) => [
    `### ${label} (${data.startDate} to ${data.endDate})`,
    `- Clicks: ${data.metrics.clicks}`,
    `- Impressions: ${data.metrics.impressions}`,
    `- CTR: ${format(data.metrics.ctr * 100)}%`,
    `- Average position: ${format(data.metrics.position)}`,
  ].join("\n");
  const rows = (items, key) => items.length
    ? items.slice(0, 20).map((item) => `| ${item[key] || "(not set)"} | ${item.clicks} | ${item.impressions} | ${(item.ctr * 100).toFixed(2)}% | ${format(item.position)} |`).join("\n")
    : "| None returned | 0 | 0 | 0.00% | — |";

  return [
    "# Arkley Schools Search Console report",
    "",
    `Generated: ${report.generatedAt}`,
    `Property: \`${report.siteUrl}\``,
    "",
    period("Latest period", report.latest),
    "",
    period("Previous period", report.previous),
    "",
    "## Top queries",
    "",
    "| Query | Clicks | Impressions | CTR | Position |",
    "| --- | ---: | ---: | ---: | ---: |",
    rows(report.topQueries, "query"),
    "",
    "## Top pages",
    "",
    "| Page | Clicks | Impressions | CTR | Position |",
    "| --- | ---: | ---: | ---: | ---: |",
    rows(report.topPages, "page"),
    "",
    "## Local query matches",
    "",
    "| Query | Clicks | Impressions | CTR | Position |",
    "| --- | ---: | ---: | ---: | ---: |",
    rows(report.localQueries, "query"),
    "",
    "This report is read-only. It does not publish website changes, edit Google Business Profile, create reviews, or modify production configuration.",
    "",
  ].join("\n");
}

const accessToken = await getAccessToken();
const latestRange = rangeEnding(3, 28);
const previousRange = rangeEnding(31, 28);
const [latestSummary, previousSummary, queries, pages, devices, countries] = await Promise.all([
  querySearchConsole(accessToken, latestRange),
  querySearchConsole(accessToken, previousRange),
  querySearchConsole(accessToken, latestRange, ["query"]),
  querySearchConsole(accessToken, latestRange, ["page"]),
  querySearchConsole(accessToken, latestRange, ["device"]),
  querySearchConsole(accessToken, latestRange, ["country"]),
]);

const report = {
  generatedAt: new Date().toISOString(),
  siteUrl,
  latest: { ...latestRange, metrics: metrics(latestSummary.rows) },
  previous: { ...previousRange, metrics: metrics(previousSummary.rows) },
  topQueries: compactRows(queries.rows, "query").sort((a, b) => b.impressions - a.impressions),
  topPages: compactRows(pages.rows, "page").sort((a, b) => b.impressions - a.impressions),
  localQueries: compactRows(queries.rows, "query").filter((row) => isLocalQuery(row.query)),
  devices: compactRows(devices.rows, "device"),
  countries: compactRows(countries.rows, "country"),
};

const outputDir = new URL("../reports/search-console/", import.meta.url);
await (await import("node:fs/promises")).mkdir(outputDir, { recursive: true });
await (await import("node:fs/promises")).writeFile(new URL("latest.json", outputDir), `${JSON.stringify(report, null, 2)}\n`);
await (await import("node:fs/promises")).writeFile(new URL("latest.md", outputDir), `${markdown(report)}\n`);
console.log(`Search Console report written for ${siteUrl}: ${latestRange.startDate} to ${latestRange.endDate}`);
