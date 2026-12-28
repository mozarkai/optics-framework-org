// The /run page and its Markdown twin, filled from the data of the last real run
// (site/runs/birch-run.js, written by scripts/birch-run.py).
import { readFileSync, statSync } from "node:fs";

const SUITE = "site/birch-tests";
const FILES = ["config.yaml", "test_cases/test_cases.csv", "modules/modules.csv", "test_data/elements.csv", "test_data/error_definitions.csv", "test_data/cart.png"];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const date = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const kb = (bytes) => (bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`);

export function loadRun(file = "site/runs/birch-run.js") {
  const text = readFileSync(file, "utf8");
  return JSON.parse(text.slice(text.indexOf("=") + 1).trim().replace(/;$/, ""));
}

export function fetchCommand(origin) {
  return `for f in ${FILES.join(" ")}; do curl -fsSL --create-dirs -o "birch-tests/$f" "${origin}/birch-tests/$f"; done`;
}

function suiteHtml(run) {
  return Object.entries(run.suite)
    .map(([name, text]) => `        <figure class="code"><figcaption><a href="birch-tests/${name}">${esc(name)}</a></figcaption><pre><code>${esc(text.trimEnd())}</code></pre></figure>`)
    .concat(`        <figure class="code run-tpl"><figcaption><a href="birch-tests/test_data/cart.png">test_data/cart.png</a></figcaption><img src="birch-tests/test_data/cart.png" alt="The cart icon that the suite finds by image" width="28" height="26"></figure>`)
    .join("\n");
}

function outputsHtml(run) {
  return run.runs
    .map((r) => {
      const folder = `runs/birch-${r.release}`;
      const rows = r.files.map((f) => `<li><a href="${folder}/${esc(f)}">${esc(f)}</a><span>${kb(statSync(`site/${folder}/${f}`).size)}</span></li>`).join("");
      return `        <div><h3 class="label">Birch ${esc(r.release)} · exit ${r.exit}</h3><ul>${rows}</ul></div>`;
    })
    .join("\n");
}

export function runBody(html, run, origin) {
  const values = {
    origin: esc(origin),
    optics: esc(run.optics),
    date: date(run.runs[0].date),
    fetch: esc(fetchCommand(origin)),
    suite: suiteHtml(run),
    outputs: outputsHtml(run),
    trees: run.runs.map((r) => `            <figure class="code"><figcaption>Birch ${esc(r.release)}</figcaption><pre><code>${esc(`$ ${r.command}\n${r.tree}`)}</code></pre></figure>`).join("\n"),
  };
  return html.replace(/\{\{run:(\w+)\}\}/g, (_, key) => values[key]);
}

function stepRow(s) {
  const found = s.found_by.find((f) => f.ok);
  return `| ${s.case} | ${s.keyword} | ${s.args.join(", ").replace(/\|/g, "\\|")} | ${found ? found.rung : ""} | ${s.elapsed.toFixed(3)} s | ${s.status} |`;
}

export function runMarkdown(run, origin) {
  const parts = [
    "# Same test, two versions of an app",
    `Birch is a real web app at ${origin}/birch/. On ${date(run.runs[0].date)}, Optics ${run.optics} (Playwright ${run.playwright}, Chromium as Pixel 7, ${run.platform}) ran the Birch suite at ${origin}/birch-tests/ against two releases of it. Every step passed both times. Release 2.2 shows "Session expired" at checkout, and on-screen error detection failed the run.`,
    "## Run it yourself",
    [
      "```shell",
      `pip install optics-framework==${run.optics} && optics setup --install playwright easyocr`,
      fetchCommand(origin),
      `BIRCH_URL=${origin}/birch/ optics execute birch-tests`,
      `BIRCH_URL='${origin}/birch/?release=2.2' optics execute birch-tests`,
      "```",
    ].join("\n"),
  ];
  for (const r of run.runs) {
    parts.push(
      `## Birch ${r.release}: exit ${r.exit}`,
      `Command: \`${r.command}\``,
      "| Test case | Keyword | Parameters | Found by | Took | Status |\n|---|---|---|---|---|---|\n" + r.steps.map(stepRow).join("\n"),
      "```terminal\n" + r.tree + "\n```",
    );
    if (r.errors.length) parts.push("Detected errors:\n\n```json\n" + JSON.stringify(r.errors, null, 2) + "\n```");
    parts.push("Files: " + r.files.map((f) => `[${f}](${origin}/runs/birch-${r.release}/${f})`).join(", "));
  }
  return parts.join("\n\n") + "\n";
}

// The homepage hero: you ask, the agent uses the app and the YAML is written, then Optics runs it.
// Steps, screens, element boxes and times come from the passing run; the request and the writing are an example.
// site/home.js plays it; without it the finished test and its last screen are shown.
const STAGE_MODULES = ["Sign In", "Find A Shoe", "Add To Cart"];

const yamlArg = (arg) => (arg.startsWith("${") ? `<i class="c-var">${esc(arg)}</i>` : `<i class="c-lit">${esc(/[\s:#]/.test(arg) || /^\d+$/.test(arg) ? `"${arg}"` : arg)}</i>`);

const SHOT = [412, 839];
const pct = (px, of) => `${((px / of) * 100).toFixed(1)}%`;
const place = ([x1, y1, x2, y2]) => `--x:${pct(x1, SHOT[0])};--y:${pct(y1, SHOT[1])};--w:${pct(x2 - x1, SHOT[0])};--h:${pct(y2 - y1, SHOT[1])}`;

export function heroStage(run) {
  const all = run.runs.find((r) => r.exit === 0).steps;
  const steps = all.filter((s) => STAGE_MODULES.includes(s.module));
  // A check saves no screen of its own before it looks, so it uses the next step's.
  const screen = (s) => esc(all.slice(all.indexOf(s)).find((n) => n.pre).pre);
  const lines = steps.flatMap((s, i) => {
    const act = s.keyword.startsWith("Assert") ? "check" : "tap";
    const step = `<li class="st-step" data-act="${act}" data-shot="${screen(s)}" data-place="${place(s.box)}"><span>    - ${esc(s.keyword)} ${s.args.map(yamlArg).join(" ")}</span></li>`;
    return s.module === steps[i - 1]?.module ? [step] : [`<li class="st-mod"><span>- <b>${esc(s.module)}:</b></span></li>`, step];
  });
  const last = steps.at(-1);
  const took = steps.reduce((sum, s) => sum + s.elapsed, 0).toFixed(1);
  return `<figure class="stage" data-phase="run" aria-label="Demo: you ask for a test, your agent uses the app and writes it in YAML, and Optics runs it">
        <div class="st-panel">
          <ol class="st-rail">
            <li data-part="ask"><b>You ask</b><p class="st-ask"><q>Check that a shopper can sign in and add trail shoes to the cart.</q></p></li>
            <li data-part="write"><b>Your agent writes the test</b><p>It uses the app and saves each step.</p></li>
            <li data-part="run"><b>Optics runs it</b><p>The same test, on every build.</p></li>
          </ol>
          <div class="st-code">
            <p class="st-head"><span>shop.yaml</span><span class="st-status"><span data-on="write">Agent writing</span><span data-on="run">Optics running</span><span data-on="passed">${steps.length} steps passed in ${took} s</span></span></p>
            <ol class="st-yaml">${lines.join("")}</ol>
          </div>
          <div class="st-view"><div class="st-phone" style="${place(last.box)}"><img src="${screen(last)}" alt="The Birch demo shop after the shoes were added to the cart" width="412" height="839"><span class="st-find" aria-hidden="true"><i></i><i></i><i></i><i></i></span><svg class="st-cursor" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2.5v17l4.6-4.4 3 6.6 3-1.4-3-6.4h6.4z"/></svg></div></div>
        </div>
      </figure>`;
}

// The two pictures in "Built for apps that keep changing": a screen of the run beside what Optics did.
// The changed ID is an example. "Session expired" is what release 2.2 really shows, and EXPIRED is where.
const EXPIRED = [72, 340, 340, 499];

function whyPicture({ shot, box, alt, tag, bad, rows }) {
  const list = rows.map(([state, title, note]) => `<li class="${state}"><i aria-hidden="true"></i><span><b>${title}</b>${note ? `<small>${note}</small>` : ""}</span></li>`).join("");
  return `<div class="why-pic${bad ? " bad" : ""}"><div class="st-view"><div class="st-phone" style="${place(box)}"><img src="${esc(shot)}" alt="${alt}" width="412" height="839" loading="lazy"><span class="st-find" aria-hidden="true"><i></i><i></i><i></i><i></i><em>${tag}</em></span></div></div><ol class="why-list">${list}</ol></div>`;
}

export function whyPictures(run) {
  const tap = run.runs.find((r) => r.exit === 0).steps.find((s) => s.keyword === "Press Element" && s.args[0] === "Sign in");
  const broke = run.runs.find((r) => r.errors.length);
  return {
    found: whyPicture({
      shot: tap.pre, box: tap.box, tag: "Found", alt: "The sign-in screen of the Birch demo shop, with the Sign in button marked as found",
      rows: [
        ["miss", "ID", "The developers changed it"],
        ["pass", "Text", "The button still says “Sign in”"],
        ["next", "OCR", "Reads the words on the screen"],
        ["next", "Picture", "Looks for a matching image"],
        ["next", "AI self-heal", "Asks AI to find it, if you turn it on"],
      ],
    }),
    broke: whyPicture({
      shot: broke.end, box: EXPIRED, tag: "Problem", bad: true, alt: "The cart of the Birch demo shop, covered by a message that the session expired",
      rows: [["pass", "Sign in"], ["pass", "Find a shoe"], ["fail", "Check out", `The app says “${esc(broke.errors[0].match_string)}”`]],
    }),
  };
}
