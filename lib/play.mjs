// The four things a tester needs to see. The other playgrounds (live, devices, hard-targets, explain)
// keep their addresses for the docs and old links, and show this row with no tab current.
export const PLAY_TABS = [
  { path: "playground", label: "Run a test" },
  { path: "ship", label: "App changes" },
  { path: "popups", label: "Popups" },
  { path: "run", label: "A real run" },
];

export const playUrl = (path) => (path === "playground" ? "playground" : `playground/${path}`);

export function playTabs(current) {
  const href = (path) => (current === "playground" ? playUrl(path) : path === "playground" ? "../playground" : path);
  const links = PLAY_TABS.map((t) => `<a href="${href(t.path)}"${t.path === current ? ' aria-current="page"' : ""}>${t.label}</a>`);
  return `<nav class="play-tabs" aria-label="Playground">${links.join("")}</nav>\n`;
}

// A page one folder down: its own relative URLs climb back to the site root.
export function nested(html) {
  return html.replace(/(\s(?:href|src|poster)=")(?!#|[a-z][\w+.-]*:|\/|\.\.\/|\{\{)([^"]*")/g, "$1../$2");
}
