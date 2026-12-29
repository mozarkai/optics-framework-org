// Two real Optics runs on two phones, played by replay.js: two people in one test, and one test on both phones.
// The data comes from runs/devices-run.js, which scripts/devices-run.py writes.
(function () {
  var DATA = window.DEVICES_RUN, T = window.OPTICS_PLAIN;
  var host = document.querySelector("[data-devices]");
  if (!DATA || !host) return;
  var NAME = { ava: "Ava", ben: "Ben" };
  var COPY = {
    turns: { label: "Two people, one test", hint: "Ava picks a shoe on one phone. Ben finds the same shoe on the other.", title: "Passed", text: "Ben found the shoe that Ava picked.", pace: 1300 },
    pool: { label: "One test, two phones", hint: "The same tests run on both phones at once. Ben has the newer version of the app.", title: "Problem found", text: "Checkout works for Ava, but not for Ben.", pace: 340 },
  };

  window.OPTICS_PLAYER(host, DATA.runs.map(function (r) {
    var kept = {}, rows = [], copy = COPY[r.id];
    var steps = r.steps.map(function (st) {
      // A step names a value, such as ${email}. Show the value itself.
      var args = st.args.map(function (a) {
        return a.replace(/\$\{(\w+)\}/g, function (all, name) { return kept[name] || r.devices[st.device].values[name] || all; });
      });
      Object.assign(kept, st.stored);
      var title = st.keyword === "Check Across Devices" ? "Check that both phones match" : T.step(st.keyword, args) || st.keyword;
      return { phone: st.device, pre: st.pre, found: st.found, box: st.box, say: NAME[st.device] + ": " + title, title: title, ok: st.status === "PASS" };
    });
    if (r.id === "turns") {
      steps.forEach(function (st, n) { rows.push({ title: st.title, who: NAME[st.phone], phone: st.phone, steps: [n] }); });
    } else {
      Object.keys(r.devices).forEach(function (d) {
        var tests = {};
        r.steps.forEach(function (st, n) {
          if (st.device !== d) return;
          var name = st.case.replace(/^Setup \((.*)\)$/, "$1");
          if (!tests[name]) rows.push(tests[name] = { title: name, group: NAME[d] + "’s phone", phone: d, steps: [] });
          tests[name].steps.push(n);
          if (st.status !== "PASS") { tests[name].bad = true; tests[name].note = "The app never said “Order placed”."; }
        });
      });
    }
    return {
      label: copy.label, hint: copy.hint, pace: copy.pace, title: copy.title, text: copy.text, ok: !r.exit,
      phones: Object.keys(r.devices).map(function (d) { return { id: d, name: NAME[d], size: r.devices[d].size }; }),
      steps: steps, rows: rows, end: Object.assign({}, r.end, r.failure),
    };
  }));
})();
