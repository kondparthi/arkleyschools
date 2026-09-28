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

/**
 * `aggregationType` must be explicit. Google defaults the page dimension to
 * byPage and everything else to byProperty, which made page rows sum to ~3x the
 * headline totals and look like a bug. byPage counts each URL that appeared in
 * a search; byProperty counts the search once. Both are correct; they are not
 * comparable, so we label which one produced each table.
 */
async function querySearchConsole(accessToken, range, dimensions = [], aggregationType = "byProperty") {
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
      aggregationType,
      rowLimit: 25000,
      dataState: "final",
    }),
  });
  return responseJson(response, `Search Console query (${dimensions.join(",") || "summary"}/${aggregationType})`);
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

/**
 * `hasData` distinguishes "this window genuinely had no traffic" from "this
 * window is before the property existed". Rendering the second as 0 clicks /
 * 0.00% CTR made a brand-new property read like a turnaround.
 */
function metrics(rows = []) {
  const totals = summarize(rows);
  return {
    hasData: rows.length > 0,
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

/**
 * The catchment, including the spelling variants search traffic actually
 * splits across. The previous list omitted Bachupally, which meant a real
 * local-intent query ("schools in bachupally") was dropped from the local
 * table it existed to track.
 */
const LOCAL_AREA = new RegExp(
  [
    "madeenaguda", "madinaguda", "madhinaguda", "madeenguda",
    "miyapur", "hafeezpet", "hafizpet", "chandanagar", "chanda nagar",
    "bachupally", "bachupalli", "nizampet", "kukatpally", "serilingampally",
    "gopanpally", "tellapur", "beeramguda", "lingampally", "kondapur",
    "manikonda", "nallagandla", "patancheru", "pragathi nagar",
    "vishali nagar", "manjeera", "jntu", "hyderabad", "telangana",
  ].join("|"),
  "i",
);

/**
 * Searches for a school rather than for Arkley by name.
 *
 * Deliberately does NOT include a bare "school": that matched "ackley school",
 * a different school entirely, and promoted it into the page-one count at
 * position 1. A query only counts as discovery if it names somewhere in the
 * catchment or asks for a specific kind of school.
 */
const SCHOOL_INTENT =
  /near me|nearby|pre.?school|play.?school|nursery|kindergarten|montessori|day.?care|playgroup|\blkg\b|\bukg\b|\bpp1\b|\bpp2\b|admission|fees|screen.?free/i;

/**
 * Other people's schools that we rank for by accident of spelling. These are
 * permanently unconvertible and must never be counted toward the goal.
 * "tadika" is Malay for kindergarten and pulls in Malaysian searches.
 */
const COLLISION = /ardsley|ackley|panthers|tadika|barnet|ekya|arya school|kriya school|aero kids|aki international|aprs schools/i;

/** Queries that are not prospective parent searches. */
const NON_PROSPECT = /teacher jobs?|school jobs?|vacanc(?:y|ies)|recruitment|today schools? (?:are )?open|school(?:s)? open(?:ing)? (?:today|tomorrow)|open or not/i;

/** Arkley or the previous identity the school traded under. */
const BRAND = /arkley|arkely|paatashala|pathashala/i;

function isLocalQuery(value) {
  return LOCAL_AREA.test(value);
}

function classify(query) {
  if (BRAND.test(query)) return "brand";
  if (NON_PROSPECT.test(query)) return "unrelated";
  if (COLLISION.test(query)) return "collision";
  if (LOCAL_AREA.test(query) || SCHOOL_INTENT.test(query)) return "discovery";
  return "unrelated";
}

/**
 * The goal is page-one visibility for people searching for a school near us,
 * not for people already searching our name. Brand terms are excluded here on
 * purpose — they flatter the average and measure nothing we are trying to move.
 */
function goalMetrics(queryRows = []) {
  const discovery = queryRows.filter((row) => classify(row.query) === "discovery");
  const onFrontPage = discovery.filter((row) => row.position != null && row.position <= 10);
  const striking = discovery.filter((row) => row.position != null && row.position > 10 && row.position <= 20);
  return {
    discoveryQueries: discovery.length,
    discoveryImpressions: discovery.reduce((total, row) => total + row.impressions, 0),
    discoveryClicks: discovery.reduce((total, row) => total + row.clicks, 0),
    onFrontPage: onFrontPage.length,
    onFrontPageQueries: onFrontPage,
    strikingDistance: striking,
    bestPosition: discovery.length
      ? Math.min(...discovery.map((row) => row.position ?? Infinity))
      : null,
  };
}

function markdown(report) {
  const format = (value, digits = 2) => value == null ? "—" : Number(value).toFixed(digits);
  const period = (label, data) => data.metrics.hasData
    ? [
        `### ${label} (${data.startDate} to ${data.endDate})`,
        `- Clicks: ${data.metrics.clicks}`,
        `- Impressions: ${data.metrics.impressions}`,
        `- CTR: ${format(data.metrics.ctr * 100)}%`,
        `- Average position: ${format(data.metrics.position)}`,
      ].join("\n")
    : [
        `### ${label} (${data.startDate} to ${data.endDate})`,
        "- No data returned for this window. The property has no history before",
        "  its first collecting date, so this is absence of data, not zero traffic.",
        "  Do not read a period-over-period change against it.",
      ].join("\n");

  const goal = report.goal;
  const goalBlock = [
    "## Goal: page-one visibility for discovery searches",
    "",
    "Brand searches are excluded. This tracks only people looking for a school,",
    "not people already looking for Arkley by name.",
    "",
    `- Discovery queries seen: ${goal.discoveryQueries}`,
    `- Discovery impressions: ${goal.discoveryImpressions} (${goal.discoveryClicks} clicks)`,
    `- **On page one (position <= 10): ${goal.onFrontPage}**`,
    `- Best discovery position: ${format(goal.bestPosition)}`,
    "",
    goal.onFrontPageQueries.length
      ? ["On page one:", "", ...goal.onFrontPageQueries.map(
          (row) => `- \`${row.query}\` — position ${format(row.position)}, ${row.clicks} clicks`,
        )].join("\n")
      : "_Nothing on page one yet._",
    "",
    goal.strikingDistance.length
      ? ["Striking distance (positions 11–20, closest to breaking through):", "", ...goal.strikingDistance.map(
          (row) => `- \`${row.query}\` — position ${format(row.position)}`,
        )].join("\n")
      : "_Nothing in striking distance yet._",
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
    goalBlock,
    "",
    "## Top queries",
    "",
    "Aggregated by property. Google withholds query text on low-volume searches,",
    "so these will always sum to less than the headline impressions.",
    "",
    "| Query | Type | Clicks | Impressions | CTR | Position |",
    "| --- | --- | ---: | ---: | ---: | ---: |",
    report.topQueries.length
      ? report.topQueries.slice(0, 20).map((item) =>
          `| ${item.query || "(not set)"} | ${classify(item.query)} | ${item.clicks} | ${item.impressions} | ${(item.ctr * 100).toFixed(2)}% | ${format(item.position)} |`,
        ).join("\n")
      : "| None returned | — | 0 | 0 | 0.00% | — |",
    "",
    "## Top pages",
    "",
    "Aggregated **by page**, unlike every other table here. One search showing two",
    "Arkley URLs is one property impression but two page impressions, so these",
    "figures are deliberately larger than the headline and are not comparable to it.",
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
  querySearchConsole(accessToken, latestRange, ["page"], "byPage"),
  querySearchConsole(accessToken, latestRange, ["device"]),
  querySearchConsole(accessToken, latestRange, ["country"]),
]);

const queryRows = compactRows(queries.rows, "query").sort((a, b) => b.impressions - a.impressions);

const report = {
  generatedAt: new Date().toISOString(),
  siteUrl,
  aggregation: { summary: "byProperty", queries: "byProperty", pages: "byPage" },
  latest: { ...latestRange, metrics: metrics(latestSummary.rows) },
  previous: { ...previousRange, metrics: metrics(previousSummary.rows) },
  goal: goalMetrics(queryRows),
  topQueries: queryRows,
  topPages: compactRows(pages.rows, "page").sort((a, b) => b.impressions - a.impressions),
  localQueries: queryRows.filter((row) => isLocalQuery(row.query)),
  devices: compactRows(devices.rows, "device"),
  countries: compactRows(countries.rows, "country"),
};

const fs = await import("node:fs/promises");
const outputDir = new URL("../reports/search-console/", import.meta.url);
const archiveDir = new URL("history/", outputDir);
await fs.mkdir(archiveDir, { recursive: true });

const serialized = `${JSON.stringify(report, null, 2)}\n`;
await fs.writeFile(new URL("latest.json", outputDir), serialized);
await fs.writeFile(new URL("latest.md", outputDir), `${markdown(report)}\n`);

// Dated archive. Without this every run overwrote the last and no trend could
// ever be computed — the only history was whatever git happened to retain.
await fs.writeFile(new URL(`${latestRange.endDate}.json`, archiveDir), serialized);

console.log(
  `Search Console report written for ${siteUrl}: ${latestRange.startDate} to ${latestRange.endDate}\n` +
  `Discovery queries on page one: ${report.goal.onFrontPage} of ${report.goal.discoveryQueries}`,
);
