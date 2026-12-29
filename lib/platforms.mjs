// The logos in "Runs on every screen" on the homepage, from content/platforms.json, grouped by
// kind of screen. Each links to its docs page. A path with no colour takes the logo's `color`,
// `dark` replaces that in the dark theme, and a logo with neither takes the text colour.
// The shapes come from Simple Icons (CC0), except Chrome, which is drawn in its own colours.
import { readFileSync } from "node:fs";
import { esc } from "./proof.mjs";

function logo({ paths, color, dark, wide }) {
  const style = [color && `--logo:${color}`, dark && `--logo-dark:${dark}`].filter(Boolean).join(";");
  const shapes = paths.map(([fill, d]) => `<path${fill ? ` fill="${fill}"` : ""} d="${d}"/>`).join("");
  return `<svg${wide ? ' class="plat-wide"' : ""} viewBox="${wide ? "0 6 24 12" : "0 0 24 24"}"${style ? ` style="${style}"` : ""} aria-hidden="true">${shapes}</svg>`;
}

export function platformLogos({ groups } = JSON.parse(readFileSync("content/platforms.json", "utf8"))) {
  return `<div class="plats">${groups.map(({ name, items }) =>
    `<div><span class="plat-h">${esc(name)}</span><ul class="plat-row">${items.map((p) =>
      `<li><a class="plat" href="${esc(p.href)}">${logo(p)}${esc(p.name)}</a></li>`).join("")}</ul></div>`).join("")}</div>`;
}
