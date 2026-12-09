// Two real Optics runs on two devices, replayed from what Optics wrote: each device's
// screenshots and boxes, the device of each step, the values the devices share, the
// terminal output and the time each device spent on each step.
// The data comes from runs/devices-run.js, which scripts/devices-run.py writes.
(function () {
  var DATA = window.DEVICES_RUN;
  var host = document.querySelector("[data-devices]");
  if (!DATA || !host) return;
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5.5h3.6v13H7zM13.4 5.5H17v13h-3.6z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5.5L8.5 12l6.5 6.5"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5.5l6.5 6.5L9 18.5"/></svg>',
  };
  var TITLE = { turns: "Two shoppers, one test", pool: "One suite, two devices" };
  var PACE = { turns: 1900, pool: 700 };

  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function el(parent, tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    if (parent) parent.appendChild(n);
    return n;
  }
  function secs(s) { return s < 0.01 ? "<0.01 s" : s.toFixed(s < 1 ? 2 : 1) + " s"; }
  function base() { return host.dataset.base || ""; }
  function src(path) { return path ? base() + path : ""; }
  function elements(project) {
    var out = {};
    DATA.suites[project]["test_data/elements.csv"].trim().split("\n").slice(1).forEach(function (line) {
      var i = line.indexOf(",");
      out[line.slice(0, i)] = line.slice(i + 1);
    });
    return out;
  }

  var S = { run: 0, i: -1, playing: false, real: false, timers: [], seen: false };
  var runs = DATA.runs;
  host.innerHTML = "";
  el(host, "p", "play-tag label", "<span>Two real runs.</span> <em>Step through them.</em>").setAttribute("aria-hidden", "true");

  var bar = el(host, "div", "rp-bar");
  var rel = el(bar, "div", "rp-rel");
  rel.setAttribute("role", "group");
  rel.setAttribute("aria-label", "Run");
  var relBtns = runs.map(function (r, n) {
    var b = el(rel, "button", "rp-relb", esc(TITLE[r.id]) + ' <span class="rp-exit' + (r.exit ? " bad" : "") + '">exit ' + r.exit + "</span>");
    b.type = "button";
    b.addEventListener("click", function () { choose(n, true); });
    return b;
  });
  var ctl = el(bar, "div", "rp-ctl");
  button(ctl, "rp-icon", ICON.prev, "Previous step", function () { stop(); go(Math.max(0, S.i - 1)); });
  var play = button(ctl, "rp-icon rp-play", ICON.play, "Play", function () { S.playing ? stop() : start(); });
  button(ctl, "rp-icon", ICON.next, "Next step", function () { stop(); go(Math.min(steps().length, S.i + 1)); });
  var speed = el(ctl, "label", "rp-speed label", '<input type="checkbox"> Real speed');
  speed.querySelector("input").addEventListener("change", function (e) { S.real = e.target.checked; if (S.playing) { stop(); start(); } });
  var clock = el(ctl, "span", "rp-clock label");

  var main = el(host, "div", "dv-main");
  var phones = {};
  var middle;
  Object.keys(runs[0].devices).forEach(function (name, k) {
    if (k === 1) middle = el(main, "div", "dv-mid");
    var col = el(main, "div", "dv-dev");
    var head = el(col, "p", "dv-name label");
    var phone = el(col, "div", "rp-phone dv-phone", '<i class="rp-cut" aria-hidden="true"></i>');
    var scr = el(phone, "div", "rp-scr");
    var blank = el(scr, "div", "rp-blank");
    var img = el(scr, "img", "rp-img");
    var found = el(scr, "img", "rp-img rp-found");
    [img, found].forEach(function (im) { im.alt = ""; im.decoding = "async"; });
    var ret = el(scr, "div", "rp-ret", "<b></b><b></b><b></b><b></b><em></em>");
    var vals = el(col, "dl", "dv-vals");
    phones[name] = { col: col, head: head, phone: phone, scr: scr, blank: blank, img: img, found: found, ret: ret, vals: vals };
  });
  var step = el(middle, "div", "dv-step");
  step.setAttribute("aria-live", "polite");
  var board = el(middle, "div", "dv-board");

  var time = el(host, "div", "dv-time");
  var term = el(host, "div", "rp-term dv-term");
  var termHead = el(term, "div", "rp-termhead");
  var pre = el(term, "pre", "rp-tree");
  pre.tabIndex = 0;
  pre.setAttribute("aria-label", "Terminal output of the run");
  var proof = el(host, "div", "rp-proof");

  function button(parent, cls, html, label, fn) {
    var b = el(parent, "button", cls, html);
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.addEventListener("click", fn);
    return b;
  }
  function run() { return runs[S.run]; }
  function steps() { return run().steps; }
  function end(st) { return st.at + st.elapsed; }
  function total() { return Math.max.apply(null, steps().map(end)); }
  function names() { return Object.keys(run().devices); }

  function choose(n, user) {
    stop();
    S.run = n;
    S.elements = elements(run().project);
    relBtns.forEach(function (b, k) { b.setAttribute("aria-pressed", String(k === n)); });
    host.dataset.run = run().id;
    names().forEach(function (d) {
      var dev = run().devices[d], p = phones[d];
      p.head.innerHTML = '<b data-dev="' + esc(d) + '">' + esc(d) + "</b> " + esc(dev.label);
      p.scr.style.aspectRatio = dev.size[0] + " / " + dev.size[1];
    });
    termHead.innerHTML = '<span class="rp-dim">~ $</span> ' + esc(run().command) + " --output plain";
    pre.innerHTML = run().lines.map(function (l, k) {
      var cls = /\bFAIL\b/.test(l.text) ? " fail" : /test case|^\d+ test case runs|^Differs/.test(l.text) ? " case" : "";
      return '<span class="rp-ln' + cls + '" data-ln="' + k + '">' + esc(l.text || " ") + "</span>";
    }).join("\n");
    drawTime();
    drawProof();
    preload();
    go(user ? 0 : -1);
    if (user) start();
  }

  // One lane for each device on one clock: the turns of one test, or two devices at once.
  function drawTime() {
    var t = total();
    time.innerHTML = "";
    names().forEach(function (d) {
      var lane = el(time, "div", "dv-lane");
      el(lane, "span", "dv-lname label", esc(d)).dataset.dev = d;
      var track = el(lane, "div", "dv-track");
      steps().forEach(function (st) {
        if (st.device !== d) return;
        var seg = el(track, "button", "dv-seg");
        seg.type = "button";
        seg.dataset.n = st.n;
        seg.dataset.dev = d;
        if (st.status !== "PASS") seg.classList.add("bad");
        seg.style.left = st.at / t * 100 + "%";
        seg.style.width = "max(3px, " + st.elapsed / t * 100 + "%)";
        seg.setAttribute("aria-label", "Step " + (st.n + 1) + " on " + d + ": " + st.keyword + ", " + secs(st.elapsed));
        seg.addEventListener("click", function () { stop(); go(st.n); });
      });
    });
    el(time, "div", "dv-ticks label", "<span>0 s</span><span>" + secs(t) + "</span>");
    S.cursor = el(el(time, "div", "dv-over"), "i", "dv-cursor");
  }

  function drawProof() {
    var r = run();
    var files = r.files.map(function (f) { return '<a href="' + base() + "runs/devices/" + esc(r.id) + "/" + esc(f) + '">' + esc(f) + "</a>"; }).join("");
    proof.innerHTML =
      '<div class="rp-cmd"><code>' + esc(r.command) + '</code><button class="copy" type="button">Copy</button></div>' +
      '<p class="rp-meta label"><span>Optics main ' + esc(DATA.commit.slice(0, 8)) + "</span><span>Playwright " + esc(DATA.playwright) + "</span><span>" + esc(DATA.platform) + "</span></p>" +
      '<p class="rp-files">' + files + "</p>";
    var copy = proof.querySelector(".copy");
    copy.addEventListener("click", function () {
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(r.command).then(function () {
        copy.textContent = "Copied";
        setTimeout(function () { copy.textContent = "Copy"; }, 1600);
      }, function () {});
    });
  }

  function preload() {
    if (!S.seen) return;
    steps().forEach(function (st) { [st.pre, st.found].forEach(function (p) { if (p) new Image().src = src(p); }); });
  }

  // What device d showed at step n: its last screenshot by then, or, before its first one,
  // the screenshot its next step took as it began.
  function screenAt(d, n) {
    var s = steps();
    for (var k = Math.min(n, s.length - 1); k >= 0; k--) if (s[k].device === d && (s[k].found || s[k].pre)) return s[k].found || s[k].pre;
    for (k = Math.max(n, 0); k < s.length; k++) if (s[k].device === d && s[k].pre) return s[k].pre;
    return "";
  }

  function setImg(im, path) {
    var want = src(path);
    if (im.getAttribute("src") !== want) { if (want) im.src = want; else im.removeAttribute("src"); }
    im.hidden = !want;
  }

  // The values each device reads: its own from config.yaml, and those any step kept by then.
  function stored(n, d) {
    var out = {};
    steps().forEach(function (st) {
      if (st.n > n || (d && run().id === "pool" && st.device !== d)) return;
      Object.keys(st.stored).forEach(function (k) { out[k] = { value: st.stored[k], by: st.device, n: st.n }; });
    });
    return out;
  }
  function value(name, d, n) {
    var kept = stored(n, d)[name];
    if (kept) return kept.value;
    if (run().devices[d].values[name] != null) return run().devices[d].values[name];
    return S.elements[name];
  }

  function argHtml(a, st) {
    var html = esc(a).replace(/\$\{(\w+)\}/g, function (m, name) {
      var v = value(name, st.device, st.n - 1);
      return v == null ? '<span class="rp-var">' + m + "</span>" : '<span class="rp-var" title="' + esc(m) + '">' + esc(v) + "</span>";
    });
    return '<span class="rp-lit">' + html + "</span>";
  }

  function go(n) {
    clearTimers();
    S.i = n;
    var s = steps(), last = n >= s.length;
    Array.prototype.forEach.call(time.querySelectorAll(".dv-seg"), function (seg) {
      var k = +seg.dataset.n;
      seg.classList.toggle("on", k === n);
      seg.classList.toggle("done", k < n || last);
    });
    S.cursor.style.left = (n < 0 ? 0 : last ? 100 : end(s[n]) / total() * 100) + "%";
    Array.prototype.forEach.call(pre.children, function (ln) {
      var l = run().lines[ln.dataset.ln];
      ln.classList.toggle("on", l.step === n || (last && l.step >= s.length));
      ln.classList.toggle("later", n < s.length && l.step > n);
    });
    var on = pre.querySelectorAll(".rp-ln.on");
    if (on.length) pre.scrollTop = Math.max(0, on[on.length - 1].offsetTop - pre.clientHeight * 0.6);
    clock.textContent = secs(n < 0 ? 0 : last ? total() : end(s[n])) + " / " + secs(total());
    names().forEach(function (d) { drawDevice(d, n); });
    drawBoard(n);
    if (n < 0) return idle();
    if (last) return finish();
    show(s[n]);
  }

  function drawDevice(d, n) {
    var p = phones[d], s = steps(), last = n >= s.length;
    var mine = n >= 0 && !last && s[n].device === d;
    p.col.classList.toggle("active", mine);
    p.col.classList.toggle("idle", n >= 0 && !last && !mine);
    var shot = last ? (run().failure[d] || run().end[d]) : mine && s[n].pre ? s[n].pre : screenAt(d, n);
    setImg(p.img, shot);
    p.blank.hidden = !!shot;
    p.blank.textContent = shot ? "" : "Opening Birch";
    if (!mine) {
      setImg(p.found, "");
      p.found.classList.remove("in");
      p.ret.classList.remove("in", "lock");
    }
    p.phone.classList.toggle("bad", last && !!run().failure[d]);
    var own = run().devices[d].values, kept = stored(n, d);
    var rows = Object.keys(own).map(function (k) { return [k, own[k], ""]; });
    Object.keys(kept).forEach(function (k) {
      rows.push([k, kept[k].value, kept[k].n === n ? "new" : "kept"]);
    });
    p.vals.innerHTML = rows.map(function (r) { return '<div class="' + r[2] + '"><dt>${' + esc(r[0]) + "}</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("");
  }

  function show(st) {
    var p = phones[st.device];
    drawStep(st);
    setImg(p.found, st.found || "");
    p.found.classList.remove("in");
    p.ret.classList.remove("in", "lock");
    var pace = S.real ? Math.max(40, (next(st) - end(st)) * 1000) : PACE[run().id];
    if (st.found) {
      if (S.playing && !reduced && !S.real) later(function () { reveal(p, st); }, Math.min(650, pace / 2));
      else reveal(p, st);
    }
    if (S.playing) later(function () { go(S.i + 1); }, pace);
  }
  function next(st) {
    var s = steps();
    return st.n + 1 < s.length ? end(s[st.n + 1]) : end(st) + 0.6;
  }

  function reveal(p, st) {
    p.found.classList.add("in");
    if (!st.box) return;
    var w = run().devices[st.device].size[0], h = run().devices[st.device].size[1];
    p.ret.style.left = st.box[0] / w * 100 + "%";
    p.ret.style.top = st.box[1] / h * 100 + "%";
    p.ret.style.width = (st.box[2] - st.box[0]) / w * 100 + "%";
    p.ret.style.height = (st.box[3] - st.box[1]) / h * 100 + "%";
    p.ret.classList.toggle("below", st.box[1] < 60);
    p.ret.querySelector("em").textContent = secs(st.elapsed);
    p.ret.classList.add("in", "lock");
  }

  function drawStep(st) {
    var keeps = Object.keys(st.stored);
    var reads = st.args.join(" ").match(/\$\{(\w+)\}/g) || [];
    var shared = reads.map(function (r) { return r.slice(2, -1); }).filter(function (k) {
      var kept = stored(st.n - 1)[k];
      return kept && kept.by !== st.device;
    });
    var note = keeps.length
      ? '<p class="dv-note"><b data-dev="' + esc(st.device) + '">' + esc(st.device) + "</b> keeps <code>${" + esc(keeps[0]) + "}</code>" + (run().id === "turns" ? ". Every device can read it now." : ".") + "</p>"
      : shared.length
        ? '<p class="dv-note"><b data-dev="' + esc(st.device) + '">' + esc(st.device) + "</b> reads <code>${" + esc(shared[0]) + "}</code>, which <b data-dev=\"" + esc(stored(st.n - 1)[shared[0]].by) + '">' + esc(stored(st.n - 1)[shared[0]].by) + "</b> kept.</p>"
        : "";
    step.innerHTML =
      '<p class="rp-kicker label"><b class="dv-chip" data-dev="' + esc(st.device) + '">' + esc(st.device) + "</b> " + (st.n + 1) + " / " + steps().length + " · " + esc(st.case) + "</p>" +
      '<p class="dv-mod label">' + esc(st.module) + "</p>" +
      '<h3 class="rp-kw">' + esc(st.keyword) + '</h3><p class="rp-args">' + st.args.map(function (a) { return argHtml(a, st); }).join('<span class="rp-dim">, </span>') + "</p>" +
      (st.status === "PASS" ? "" : '<p class="dv-fail">' + esc(st.message || st.status) + "</p>") + note;
  }

  // The pool's test cases by device, or the turns of the one test case.
  function drawBoard(n) {
    var s = steps(), r = run();
    if (r.id !== "pool") {
      var order = [];
      s.forEach(function (st) {
        var last = order[order.length - 1];
        if (!last || last.module !== st.module || last.device !== st.device) order.push({ module: st.module, device: st.device, from: st.n, to: st.n });
        else last.to = st.n;
      });
      board.innerHTML = '<p class="label">test_cases.csv</p><ol class="dv-turns">' + order.map(function (o) {
        var cls = n > o.to || n >= s.length ? "done" : n >= o.from ? "on" : "";
        return '<li class="' + cls + '"><span>' + esc(o.module) + '</span><b data-dev="' + esc(o.device) + '">' + esc(o.device) + "</b></li>";
      }).join("") + "</ol>";
      return;
    }
    var cases = [], cell = {};
    s.forEach(function (st) {
      if (/^Setup \(/.test(st.case)) return;
      if (cases.indexOf(st.case) < 0) cases.push(st.case);
      var c = cell[st.case + "|" + st.device] = cell[st.case + "|" + st.device] || { from: st.n, to: st.n, bad: false };
      c.to = st.n;
      if (st.status !== "PASS") c.bad = true;
    });
    board.innerHTML = '<table class="dv-grid"><thead><tr><th></th>' + names().map(function (d) { return '<th><b data-dev="' + esc(d) + '">' + esc(d) + "</b></th>"; }).join("") + "</tr></thead><tbody>" +
      cases.map(function (c) {
        return "<tr><th>" + esc(c) + "</th>" + names().map(function (d) {
          var x = cell[c + "|" + d];
          var st = !x || n < x.from ? ["", "·"] : n < x.to ? ["run", "running"] : x.bad ? ["bad", "fail"] : ["ok", "pass"];
          return '<td class="' + st[0] + '">' + st[1] + "</td>";
        }).join("") + "</tr>";
      }).join("") + "</tbody></table>";
  }

  function idle() {
    step.innerHTML = '<p class="rp-kicker label">' + steps().length + " steps on " + names().length + ' devices</p><h3 class="rp-kw">Press play</h3>' +
      '<p class="rp-note">' + (run().id === "pool" ? "Both devices run every test case at the same time." : "The devices take turns, and a value one device reads, the other types.") + "</p>";
  }

  function finish() {
    var r = run(), failed = names().filter(function (d) { return r.failure[d]; });
    step.innerHTML = '<p class="rp-kicker label">End of run</p><p class="rp-stamp' + (r.exit ? " bad" : "") + '">exit ' + r.exit + "</p>" +
      (failed.length
        ? '<p class="rp-note">Release 2.2 of Birch signs <b data-dev="' + esc(failed[0]) + '">' + esc(failed[0]) + "</b> out at checkout, so “Order placed” never shows on his screen. The same test case passed on the other device.</p>"
        : '<p class="rp-note">Ben found the shoe that Ava picked, and the run passed.</p>' + nextRun());
    var nb = step.querySelector(".rp-next");
    if (nb) nb.addEventListener("click", function () { choose(S.run + 1, true); relBtns[S.run].focus(); });
    stop();
  }

  function nextRun() {
    var r = runs[S.run + 1];
    return r ? '<button class="btn btn-solid btn-sm rp-next" type="button">' + ICON.play + esc(TITLE[r.id]) + "</button>" : "";
  }

  function later(fn, ms) { S.timers.push(setTimeout(fn, ms)); }
  function clearTimers() { S.timers.forEach(clearTimeout); S.timers = []; }

  function start() {
    if (S.i < 0 || S.i >= steps().length) S.i = 0;
    S.playing = true;
    host.classList.add("playing");
    play.innerHTML = ICON.pause;
    play.setAttribute("aria-label", "Pause");
    go(S.i);
  }

  function stop() {
    clearTimers();
    S.playing = false;
    host.classList.remove("playing");
    play.innerHTML = ICON.play;
    play.setAttribute("aria-label", "Play");
  }

  host.addEventListener("keydown", function (e) {
    if (e.target.closest("input, a, pre")) return;
    if (e.key === "ArrowRight") { stop(); go(Math.min(steps().length, S.i + 1)); e.preventDefault(); }
    if (e.key === "ArrowLeft") { stop(); go(Math.max(0, S.i - 1)); e.preventDefault(); }
  });

  choose(0, false);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting || S.seen) return;
      S.seen = true;
      preload();
      if (reduced) go(0);
      else start();
    }, { threshold: 0.3 }).observe(host);
  } else {
    S.seen = true;
    preload();
  }
})();
