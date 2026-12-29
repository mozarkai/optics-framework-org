// Plays a real Optics run back from the files it wrote: its screenshots on the phone, the box it drew,
// and its steps in plain words. OPTICS_PLAYER plays any run; the Birch run (runs/birch-run.js, written by
// scripts/birch-run.py) is set up at the end, and devices.js sets up the runs on two devices.
(function () {
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var T = window.OPTICS_PLAIN;

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function el(parent, tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    if (parent) parent.appendChild(n);
    return n;
  }

  // runs: [{ label, hint, pace, phones: [{ id, name, size }], steps: [{ phone, pre, found, box, say }],
  //          rows: [{ title, group, phone, steps: [n], note, bad }], end: { phone: image }, ok, title, text }]
  function player(host, runs) {
    var S = { run: 0, i: -1, playing: false, seen: false, timers: [] };
    var base = host.dataset.base || "";
    host.innerHTML = "";

    var pick = el(host, "div", "eng-try");
    pick.setAttribute("role", "group");
    pick.setAttribute("aria-label", "Choose a run");
    var picks = runs.map(function (r, n) {
      var b = el(pick, "button", "", esc(r.label));
      b.type = "button";
      b.addEventListener("click", function () { choose(n); go(0); start(); });
      return b;
    });
    var hint = el(host, "p", "eng-hint");
    var lab = el(host, "div", "eng-lab");
    lab.dataset.state = "ready";
    var dev = el(lab, "div", "eng-dev rp-dev");
    var out = el(lab, "div", "eng-out");
    var bar = el(out, "div", "eng-bar");
    var say = el(bar, "p", "eng-say");
    say.setAttribute("role", "status");
    var play = el(el(bar, "div", "eng-go"), "button", "eng-btn eng-btn-main rp-play", "Play");
    play.type = "button";
    play.addEventListener("click", function () { S.playing ? stop() : start(); });
    var list = el(out, "ol", "eng-steps");
    var phones = {}, rows = [];

    function run() { return runs[S.run]; }
    function count() { return run().steps.length; }
    function status(title, text, cls) {
      say.className = "eng-say" + (cls ? " " + cls : "");
      say.innerHTML = "<b>" + esc(title) + "</b><span>" + esc(text || "") + "</span>";
    }

    function choose(n) {
      stop();
      S.run = n;
      S.i = -1;
      var r = run(), group = null;
      picks.forEach(function (b, k) { b.setAttribute("aria-pressed", String(k === n)); });
      hint.textContent = r.hint;
      dev.innerHTML = "";
      dev.classList.toggle("two", r.phones.length > 1);
      phones = {};
      r.phones.forEach(function (p) {
        var col = el(dev, "div", "rp-col");
        if (p.name) el(col, "p", "rp-who", esc(p.name)).dataset.phone = p.id;
        var body = el(col, "div", "rp-phone", '<i class="rp-cut" aria-hidden="true"></i>');
        var scr = el(body, "div", "rp-scr");
        scr.style.aspectRatio = p.size[0] + " / " + p.size[1];
        var img = el(scr, "img", "rp-img"), found = el(scr, "img", "rp-img rp-found");
        [img, found].forEach(function (im) { im.alt = ""; im.decoding = "async"; im.hidden = true; });
        phones[p.id] = { size: p.size, col: col, img: img, found: found, ret: el(scr, "div", "rp-ret", "<b></b><b></b><b></b><b></b>") };
      });
      list.innerHTML = "";
      rows = r.rows.map(function (row) {
        if (row.group && row.group !== group) el(list, "li", "eng-part", esc(row.group));
        group = row.group;
        var li = el(list, "li", "", '<i class="eng-dot" aria-hidden="true"></i>');
        var b = el(li, "button", "rp-jump", (row.who ? '<span class="rp-who" data-phone="' + esc(row.phone) + '">' + esc(row.who) + "</span> " : "") + "<b>" + esc(row.title) + "</b>" + (row.note ? '<span class="eng-why" hidden>' + esc(row.note) + "</span>" : ""));
        b.type = "button";
        b.addEventListener("click", function () { stop(); go(row.steps[row.steps.length - 1]); });
        return { li: li, why: b.querySelector(".eng-why"), first: row.steps[0], last: row.steps[row.steps.length - 1], bad: row.bad };
      });
      if (S.seen) preload();
      status("Ready", "Press Play to watch it.");
    }

    function preload() {
      run().steps.forEach(function (st) { [st.pre, st.found].forEach(function (p) { if (p) new Image().src = base + p; }); });
    }

    // What a phone showed at step n: its last screenshot by then, or the first one it took after.
    function screenAt(id, n) {
      var s = run().steps, k;
      for (k = Math.min(n, s.length - 1); k >= 0; k--) if (s[k].phone === id && (s[k].found || s[k].pre)) return s[k].found || s[k].pre;
      for (k = Math.max(n, 0); k < s.length; k++) if (s[k].phone === id && s[k].pre) return s[k].pre;
      return "";
    }
    function setImg(im, path) {
      if (path && im.getAttribute("src") !== base + path) im.src = base + path;
      im.hidden = !path;
    }

    // Step n on the screen; n === count() is the end of the run.
    function go(n) {
      clearTimers();
      S.i = n;
      var r = run(), end = n >= count(), st = end ? null : r.steps[n];
      Object.keys(phones).forEach(function (id) {
        var p = phones[id], mine = st && st.phone === id;
        setImg(p.img, end ? r.end[id] : mine && st.pre ? st.pre : screenAt(id, n));
        setImg(p.found, mine ? st.found : "");
        p.found.classList.remove("in");
        p.ret.classList.remove("in");
        p.col.classList.toggle("on", !!mine);
      });
      var now = null;
      rows.forEach(function (row) {
        var done = n > row.last || (end && row.last >= count());
        var on = !done && n >= row.first && n <= row.last;
        row.li.className = done ? (row.bad ? "fail" : "pass") : on ? "run" : "";
        if (row.why) { row.why.hidden = !done; row.why.classList.toggle("bad", !!row.bad); }
        if (on || (done && end)) now = row.li;
      });
      if (now) list.scrollTo({ top: now.offsetTop - list.clientHeight / 2, behavior: reduced ? "auto" : "smooth" });
      if (end) {
        status(r.title, r.text, r.ok ? "ok" : "bad");
        return stop();
      }
      status(S.playing ? "Testing…" : "Step " + (n + 1) + " of " + count(), st.say);
      var wait = r.pace;
      if (st.found) {
        if (S.playing && !reduced) later(function () { reveal(st); }, wait * 0.35);
        else reveal(st);
      }
      if (S.playing) later(function () { go(S.i + 1); }, wait);
    }

    function reveal(st) {
      var p = phones[st.phone], b = st.box;
      p.found.classList.add("in");
      if (!b) return;
      p.ret.style.left = b[0] / p.size[0] * 100 + "%";
      p.ret.style.top = b[1] / p.size[1] * 100 + "%";
      p.ret.style.width = (b[2] - b[0]) / p.size[0] * 100 + "%";
      p.ret.style.height = (b[3] - b[1]) / p.size[1] * 100 + "%";
      p.ret.classList.add("in");
    }

    function later(fn, ms) { S.timers.push(setTimeout(fn, ms)); }
    function clearTimers() { S.timers.forEach(clearTimeout); S.timers = []; }
    function start() {
      if (S.i < 0 || S.i >= count()) S.i = 0;
      S.playing = true;
      play.textContent = "Pause";
      document.dispatchEvent(new CustomEvent("optics:play", { detail: "replay" }));
      go(S.i);
    }
    function stop() {
      clearTimers();
      S.playing = false;
      play.textContent = S.i >= count() ? "Play again" : "Play";
    }

    host.addEventListener("keydown", function (e) {
      var by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!by) return;
      e.preventDefault();
      stop();
      go(Math.min(count(), Math.max(0, S.i + by)));
    });

    choose(0);
    // Until the lab is in view, each phone shows the first screen of the run.
    Object.keys(phones).forEach(function (id) { setImg(phones[id].img, screenAt(id, 0)); });
    new IntersectionObserver(function (e, seen) {
      if (!e[0].isIntersecting) return;
      seen.disconnect();
      S.seen = true;
      preload();
      if (S.playing || S.i >= 0) return;
      if (reduced) go(count());
      else start();
    }, { threshold: 0.3 }).observe(lab);
  }
  window.OPTICS_PLAYER = player;

  var DATA = window.BIRCH_RUN, host = document.querySelector("[data-replay]");
  if (!DATA || !host) return;
  player(host, DATA.runs.map(function (r) {
    var error = r.errors[0], rows = [];
    var steps = r.steps.map(function (st, n) {
      var hit = st.found_by.filter(function (f) { return f.ok; })[0], title = T.step(st.keyword, st.args) || st.keyword;
      // The first step only reads the address to open, so it belongs to "Open the app".
      if (st.keyword !== "Read Data") rows.push({ title: title, steps: n === 1 ? [0, 1] : [n], note: hit && /OCR|Image/.test(hit.rung) ? "Found " + T.HOW[hit.rung] + "." : "" });
      return { phone: "p", pre: st.pre, found: st.found, box: st.box, say: title };
    });
    rows.push({ title: "Look for errors on the last screen", steps: [steps.length], bad: !!error, note: error ? "The app says “" + error.match_string + "”." : "" });
    return {
      label: "Version " + r.release,
      hint: error ? "The new version signs the shopper out at checkout. Optics catches it." : "A shopper signs in, finds a shoe and checks out. Everything works.",
      pace: 1500,
      phones: [{ id: "p", size: [412, 839] }],
      steps: steps,
      rows: rows,
      end: { p: r.end },
      ok: !error,
      title: error ? "Problem found" : "Passed",
      text: error ? "The shopper was signed out at checkout." : "All " + rows.length + " steps worked.",
    };
  }));
})();
