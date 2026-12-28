// The hero demo in three parts: you ask, the agent uses the app while the YAML is written,
// then Optics runs the finished test. Plays only while visible. Under reduced motion the
// finished test stays on show.
(function () {
  var stage = document.querySelector(".stage");
  if (!stage || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  var phone = stage.querySelector(".st-phone");
  var img = phone.querySelector("img");
  var ask = stage.querySelector(".st-ask q");
  var request = ask.textContent;
  var lines = Array.prototype.slice.call(stage.querySelectorAll(".st-yaml li"));
  var steps = lines.filter(function (l) { return l.classList.contains("st-step"); });
  var timer = 0, queue = [], loading = null, visible = false;
  var LOOK = 520, WRITE = 780, RUN = 280;

  function each(list, name, on) { list.forEach(function (l) { l.classList.toggle(name, on); }); }
  function current(step) { steps.forEach(function (s) { s.classList.toggle("on", s === step); }); }
  function phase(name, ms) { stage.style.setProperty("--part", ms + "ms"); stage.dataset.phase = name; }
  function show(step) { img.src = step.dataset.shot; phone.style.cssText = step.dataset.place; }
  // The text still to come keeps its place, so the bubble never changes size.
  function type(n) {
    var rest = document.createElement("span");
    rest.className = "rest";
    rest.textContent = request.slice(n);
    ask.replaceChildren(request.slice(0, n), rest);
  }

  // The whole demo as a list of [what to do, how long to wait after it].
  function script() {
    var q = [[function () {
      phase("ask", 300);
      stage.classList.remove("passed");
      each(lines, "written", false); each(steps, "done", false); current(null);
      show(steps[0]); type(0);
    }, 400]];
    for (var n = 2; n < request.length + 2; n += 2) q.push([type.bind(null, n), 34]);
    q.push([function () {}, 700]);
    steps.forEach(function (s, i) {
      var before = lines[lines.indexOf(s) - 1];
      q.push([function () {
        if (!i) phase("write", steps.length * (LOOK + WRITE));
        phone.classList.remove("tap");
        show(s);
      }, LOOK]);
      q.push([function () {
        if (s.dataset.act === "tap") phone.classList.add("tap");
        if (before && before.classList.contains("st-mod")) before.classList.add("written");
        s.classList.add("written"); current(s);
      }, WRITE]);
    });
    q.push([function () { current(null); }, 600]);
    steps.forEach(function (s, i) {
      q.push([function () {
        if (!i) phase("run", steps.length * RUN);
        phone.classList.remove("tap");
        show(s); s.classList.add("done"); current(s);
      }, RUN]);
    });
    q.push([function () { current(null); stage.classList.add("passed"); }, 5500]);
    return q;
  }
  function tick() {
    if (!queue.length) queue = script();
    var next = queue.shift();
    next[0]();
    timer = setTimeout(tick, next[1]);
  }
  function load() {
    return Promise.all(steps.map(function (s) {
      var shot = new Image();
      shot.src = s.dataset.shot;
      return shot.decode().catch(function () {});
    }));
  }
  new IntersectionObserver(function (entries) {
    visible = entries[entries.length - 1].isIntersecting;
    clearTimeout(timer);
    if (!visible) return;
    (loading = loading || load()).then(function () {
      if (!visible) return;
      clearTimeout(timer);
      stage.classList.add("playing");
      tick();
    });
  }, { threshold: 0.2 }).observe(stage);
})();

// "Install MCP" opens the prompts in a dialog. Without this script the links lead to the docs page.
(function () {
  var dialog = document.getElementById("agents");
  if (!dialog || !dialog.showModal) return;
  function open() {
    if (dialog.open) return;
    dialog.showModal();
    dialog.querySelector(".prompt-card .copy").focus({ focusVisible: false });
  }
  document.querySelectorAll("[data-mcp]").forEach(function (a) {
    a.setAttribute("aria-haspopup", "dialog");
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open();
    });
  });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  // Old links to #agents still land on the prompts.
  function fromHash() { if (location.hash === "#agents") open(); }
  addEventListener("hashchange", fromHash);
  fromHash();
})();
