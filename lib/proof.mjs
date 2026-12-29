// "Built in the open" on /releases and the star count in the menu: real numbers from content/proof.json, written by
// scripts/proof.mjs, each shown with the date it was read and a link to its source.
import { readFileSync } from "node:fs";
import { CLICKHOUSE, REAL_INSTALLERS, REPO, json } from "../edge/snapshot.js";

const LINE = /^\*\s+(\w+)(?:\(([^)]*)\))?!?:\s+(.+?)\s+by\s+@\S+\s+in\s+(\S+)\s*$/;
const REPO_URL = `https://github.com/${REPO}`;
export const SOURCES = {
  pypi: "https://clickpy.clickhouse.com/dashboard/optics-framework",
  bigquery: "https://docs.pypi.org/api/bigquery/",
  stars: REPO_URL,
  releases: `${REPO_URL}/releases`,
};
const MIRRORS = ["bandersnatch", "Nexus", "devpi", "Artifactory"];

export function releaseNotes(body) {
  const changes = body.split(/\r?\n/).map((line) => LINE.exec(line)).filter(Boolean);
  return {
    added: changes
      .filter(([, type]) => type === "feat")
      .map(([, , scope = "", text, pr]) => ({ scope, text: text[0].toUpperCase() + text.slice(1), pr })),
    fixes: changes.filter(([, type]) => type === "fix").length,
  };
}

const TABLE = "pypi.pypi_downloads_per_day_by_version_by_installer_by_type";

async function pypi(agent) {
  const query = (sql) => json(CLICKHOUSE, { method: "POST", body: `${sql} FORMAT JSONCompact`, headers: { "user-agent": agent } }).then((r) => r.data);
  const where = `project = 'optics-framework'`;
  const installers = REAL_INSTALLERS.map((i) => `'${i}'`).join(", ");
  const [[[from, to]], byInstaller, months] = await Promise.all([
    query(`SELECT toString(min(date)), toString(max(date)) FROM ${TABLE} WHERE ${where}`),
    query(`SELECT installer, sum(count) AS n FROM ${TABLE} WHERE ${where} GROUP BY installer ORDER BY n DESC`),
    query(`SELECT formatDateTime(toStartOfMonth(date), '%Y-%m') AS m, sum(count) FROM ${TABLE} WHERE ${where} AND installer IN (${installers}) GROUP BY m ORDER BY m`),
  ]);
  return {
    from,
    to,
    installers: Object.fromEntries(byInstaller.map(([name, n]) => [name || "unknown", Number(n)])),
    months: months.map(([month, n]) => [month, Number(n)]),
  };
}

async function github(agent, token) {
  const auth = token ? { authorization: `Bearer ${token}` } : {};
  const get = (path) => json(`https://api.github.com/repos/${REPO}${path}`, { headers: { "user-agent": agent, accept: "application/vnd.github+json", ...auth } });
  const [repo, list] = await Promise.all([get(""), get("/releases?per_page=100")]);
  const releases = list
    .filter((r) => !r.draft && !r.prerelease)
    .map((r) => ({ tag: r.tag_name.replace(/^v/, ""), date: r.published_at.slice(0, 10), url: r.html_url, ...releaseNotes(r.body || "") }));
  return { stars: repo.stargazers_count, forks: repo.forks_count, releases };
}

export async function collectProof({ today, agent, token }) {
  const [downloads, repo] = await Promise.all([pypi(agent), github(agent, token)]);
  return { pypi: { retrieved: today, ...downloads }, github: { retrieved: today, ...repo } };
}

export function loadProof(file = "content/proof.json") {
  const proof = JSON.parse(readFileSync(file, "utf8"));
  const { pypi, github } = proof;
  const day = /^\d{4}-\d{2}-\d{2}$/;
  if (![pypi.retrieved, pypi.from, pypi.to, github.retrieved].every((d) => day.test(d))) throw new Error(`${file}: every date must be YYYY-MM-DD`);
  if (!github.releases.length) throw new Error(`${file}: no releases`);
  return proof;
}

export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const num = (n) => n.toLocaleString("en-US");
export const date = (iso, opts = { day: "numeric", month: "short", year: "numeric" }) =>
  new Date(`${iso.length === 7 ? `${iso}-01` : iso}T00:00:00Z`).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });
export const time = (iso) => `<time datetime="${iso}">${date(iso)}</time>`;
const share = (part, all) => `${Math.round((100 * part) / all)}%`;
const and = (words) => (words.length > 1 ? `${words.slice(0, -1).join(", ")} and ${words.at(-1)}` : words.join(""));
const sum = (list) => list.reduce((a, b) => a + b, 0);

function figures({ pypi, github }) {
  const count = (names) => sum(names.map((n) => pypi.installers[n] ?? 0));
  const all = sum(Object.values(pypi.installers));
  const installs = count(REAL_INSTALLERS);
  const mirrors = count(MIRRORS);
  const browsers = count(["Browser"]);
  const since = new Date(Date.parse(github.retrieved) - 90 * 864e5).toISOString().slice(0, 10);
  const names = and(REAL_INSTALLERS.filter((n) => pypi.installers[n]));
  return {
    all,
    installs,
    names,
    clients: [
      ["installers", names, installs],
      ["mirrors", "Mirrors", mirrors],
      ["browsers", "Browsers", browsers],
      ["unnamed", "No name", all - installs - mirrors - browsers],
    ],
    recent: github.releases.filter((r) => r.date >= since).length,
    latest: github.releases[0],
  };
}

// The line a release is known by: its headline from site/release.json, else its first feature.
export function releaseLead(r, headlines) {
  return headlines[r.tag]?.headline ?? r.added[0]?.text ?? `${r.fixes} ${r.fixes === 1 ? "fix" : "fixes"}`;
}

// The mark and the star count in every page's top menu. The number comes from the committed
// file: the site asks no other server.
const MARK = "M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.31.76-1.61-2.66-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .32.21.7.82.58A12 12 0 0 0 12 .3";
const short = (n) => (n < 1000 ? String(n) : `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`);
export function starLink({ github }) {
  return `<a class="nav-stars" href="${REPO_URL}" aria-label="Optics on GitHub, ${num(github.stars)} stars"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${MARK}"/></svg>${short(github.stars)}</a>`;
}

// The numbers and how each is counted, at the foot of /releases.
export function proofSection(proof) {
  const { pypi, github } = proof;
  const f = figures(proof);
  return `<section class="proof" id="proof" aria-labelledby="proof-h">
        <h2 class="h2" id="proof-h">Built in the open</h2>
        <dl class="figs">
          <div><dt>PyPI downloads since ${date(pypi.from, { month: "long", year: "numeric" })}</dt><dd>${num(f.installs)}</dd></div>
          <div><dt>GitHub stars</dt><dd>${num(github.stars)}</dd></div>
          <div><dt>GitHub forks</dt><dd>${num(github.forks)}</dd></div>
          <div><dt>Releases in 90 days</dt><dd>${f.recent}</dd></div>
        </dl>
        <details class="sources">
          <summary class="label">Sources and method</summary>
          <div class="sources-body">
            <div class="mix" role="img" aria-label="${f.clients.map(([, name, n]) => `${name} ${share(n, f.all)}`).join(", ")} of ${num(f.all)} PyPI downloads">
              ${f.clients.map(([key, , n]) => `<i class="mix-${key}" style="flex-grow:${n}"></i>`).join("")}
            </div>
            <ul class="mix-key label">
              ${f.clients.map(([key, name, n]) => `<li><i class="mix-${key}"></i>${name} ${num(n)} <span>${share(n, f.all)}</span></li>`).join("\n              ")}
            </ul>
            <dl class="method">
              <div><dt>Downloads</dt><dd>Daily download counts for the <a href="https://pypi.org/project/optics-framework/">optics-framework</a> package from PyPI's <a href="${SOURCES.bigquery}">public download logs</a>, read through <a href="${SOURCES.pypi}">ClickPy</a>. We count downloads by ${and(REAL_INSTALLERS)}, the tools that fetch a package to use it. We leave out mirrors (${MIRRORS.join(", ")}), browsers and clients that send no name. One person can download many times, for example in CI, so downloads are not people.</dd></div>
              <div><dt>Stars and forks</dt><dd>The counts on the <a href="${REPO_URL}">GitHub repository</a> on the day we read them.</dd></div>
              <div><dt>Releases</dt><dd>Published <a href="${SOURCES.releases}">GitHub releases</a>.</dd></div>
              <div><dt>Updates</dt><dd>PyPI read ${time(pypi.retrieved)}, with downloads up to ${time(pypi.to)}. GitHub read ${time(github.retrieved)}. This page makes no requests to these sources. A script reads them and the result is committed with the site, so the numbers change only when the site is rebuilt.</dd></div>
            </dl>
          </div>
        </details>
      </section>`;
}

export function proofMarkdown(proof) {
  const { pypi, github } = proof;
  const f = figures(proof);
  return `## Built in the open

- ${num(f.installs)} downloads from PyPI by ${f.names}, ${date(pypi.from)} to ${date(pypi.to)}, out of ${num(f.all)} downloads in all (the rest are mirrors, browsers and unnamed clients). Source: PyPI public download logs via ClickPy, ${SOURCES.pypi}.
- ${num(github.stars)} stars and ${num(github.forks)} forks on GitHub, read ${date(github.retrieved)}. Source: ${SOURCES.stars}.
- ${f.recent} releases in the 90 days to ${date(github.retrieved)}. Source: ${SOURCES.releases}.`;
}
