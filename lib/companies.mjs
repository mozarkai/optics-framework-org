// The companies under the hero, from content/companies.json. `lead` and `label` are one line above
// the logos, so it has to be true of every company listed. An empty label hides the strip.
// A logo is one colour on a transparent ground; `size` is how large it shows, set by eye so
// that a stacked mark and a wide wordmark carry the same weight.
import { readFileSync } from "node:fs";
import { esc } from "./proof.mjs";

export function companyStrip({ lead = "", label, companies } = JSON.parse(readFileSync("content/companies.json", "utf8"))) {
  if (!label || !companies.length) return "";
  const tiles = companies.map(({ name, logo, size }) => `<li>${logo ? `<img src="media/companies/${esc(logo)}" alt="${esc(name)}" width="${size[0]}" height="${size[1]}">` : esc(name)}</li>`);
  return `<div class="strip"><p class="strip-line"><span class="soft">${esc(lead)}</span> ${esc(label)}</p><ul>${tiles.join("")}</ul></div>`;
}
