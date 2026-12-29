// The /playground/devices page and its Markdown twin, filled from the data of the last real runs
// of the two Birch device projects (site/runs/devices-run.js, written by scripts/devices-run.py).
import { readFileSync, statSync } from "node:fs";

const FILES = ["config.yaml", "test_cases/test_cases.csv", "modules/modules.csv", "test_data/elements.csv"];
const INSTALL = 'pip install "optics-framework[playwright] @ git+https://github.com/mozarkai/optics-framework.git@main" && python -m playwright install chromium';

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const date = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const kb = (bytes) => (bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`);
const fetchCommand = (origin, project) => `for f in ${FILES.join(" ")}; do curl -fsSL --create-dirs -o "${project}/$f" "${origin}/${project}/$f"; done`;

export function loadDevicesRun(file = "site/runs/devices-run.js") {
  const text = readFileSync(file, "utf8");
  return JSON.parse(text.slice(text.indexOf("=") + 1).trim().replace(/;$/, ""));
}

function suiteHtml(data) {
  return Object.entries(data.suites)
    .flatMap(([project, files]) =>
      Object.entries(files).map(([name, text]) => `        <figure class="code"><figcaption><a href="${project}/${name}">${esc(project)}/${esc(name)}</a></figcaption><pre><code>${esc(text.trimEnd())}</code></pre></figure>`),
    )
    .join("\n");
}

function outputsHtml(data) {
  return data.runs
    .map((r) => {
      const rows = r.files.map((f) => `<li><a href="runs/devices/${r.id}/${esc(f)}">${esc(f)}</a><span>${kb(statSync(`site/runs/devices/${r.id}/${f}`).size)}</span></li>`).join("");
      return `        <div><h3 class="label">${esc(r.project)} · exit ${r.exit}</h3><ul>${rows}</ul></div>`;
    })
    .join("\n");
}

function cmd(text, label) {
  return `<div class="cmd" data-copy="${esc(text)}"><code><span class="prompt">$</span> ${esc(text)}</code><button class="copy" type="button" aria-label="${esc(label)}">Copy</button></div>`;
}

export function devicesBody(html, data, origin) {
  const values = {
    date: date(data.runs[0].date),
    commit: esc(data.commit.slice(0, 8)),
    install: cmd(INSTALL, "Copy install command"),
    fetch: data.runs.map((r) => cmd(fetchCommand(origin, r.project), `Copy the download command of ${r.project}`)).join("\n          "),
    execute: data.runs.map((r) => cmd(r.command, `Copy the run command of ${r.project}`)).join("\n          "),
    suite: suiteHtml(data),
    outputs: outputsHtml(data),
    trees: data.runs.map((r) => `            <figure class="code"><figcaption>${esc(r.project)}</figcaption><pre><code>${esc([`$ ${r.command} --output plain`, ...r.lines.map((l) => l.text)].join("\n"))}</code></pre></figure>`).join("\n"),
  };
  return html.replace(/\{\{dev:(\w+)\}\}/g, (_, key) => values[key]);
}

export function devicesMarkdown(data, origin) {
  const lines = [
    "# Test on two phones at once",
    "",
    "Unreleased: on the `main` branch of Optics, not in a release yet.",
    "",
    `Birch is a real web app at ${origin}/birch/. On ${date(data.runs[0].date)}, Optics from main (commit ${data.commit.slice(0, 8)}, Playwright ${data.playwright}, ${data.platform}) ran two projects against it. Each device is a Chromium browser: ava as a Pixel 7, ben as an iPhone 15.`,
    "",
    "- `birch-devices`: one test case where Ava reads a shoe name and Ben searches for it. The steps take turns, and the value passes from one device to the other.",
    "- `birch-shoppers`: one suite on both devices at once with `--on`. Ben's Birch is release 2.2, which signs him out at checkout, so only his checkout fails.",
    "",
    "## Run it yourself",
    "",
    "```shell",
    INSTALL,
    ...data.runs.map((r) => fetchCommand(origin, r.project)),
    ...data.runs.map((r) => r.command),
    "```",
  ];
  for (const r of data.runs) {
    lines.push("", `## ${r.command}`, "", `Exit ${r.exit}. ${r.steps.length} steps.`, "", "| # | Device | Test case | Keyword | Params | Status | Time |", "|---|---|---|---|---|---|---|");
    for (const s of r.steps) {
      const params = s.args.map((a) => `\`${a}\``).join(", ");
      lines.push(`| ${s.n + 1} | ${s.device} | ${s.case} | ${s.keyword} | ${params} | ${s.status}${s.message ? `: ${s.message}` : ""} | ${s.elapsed.toFixed(2)} s |`);
    }
    lines.push("", "```text", ...r.lines.map((l) => l.text), "```", "", "Files: " + r.files.map((f) => `[${f}](${origin}/runs/devices/${r.id}/${f})`).join(", "));
  }
  return lines.join("\n") + "\n";
}
