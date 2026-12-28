// Optics steps in plain words: "Press Element ${sign_in}" becomes 'Tap “Sign in”'. The playgrounds share it.
window.OPTICS_PLAIN = (function () {
  // How Optics found something, for a reader who has never seen an XPath.
  var HOW = { XPath: "by its ID", Text: "by its words", OCR: "by reading the screen", Image: "by its picture", AI: "with AI" };
  var FIELD = /_?(field|box|input|bar)$/;
  function words(name) { var s = name.replace(/[_-]+/g, " ").trim(); return s.charAt(0).toUpperCase() + s.slice(1); }
  function quote(s) { return "“" + s + "”"; }
  function name(target) {
    var t = String(target == null ? "" : target).replace(/^\[?['"]|['"]\]?$/g, ""), v = /^\$\{(\w+)\}$/.exec(t);
    if (v) return v[1];
    var id = /@(?:resource-)?id=\\?['"](?:[^'"]*\/)?([\w-]+)/.exec(t) || /^(?:css=)?#([\w-]+)$/.exec(t);
    return id ? id[1] : null;
  }
  // What a step points at: “Sign in”, or the email box.
  function thing(target, typed) {
    var n = name(target);
    if (typed || (n && FIELD.test(n))) return "the " + (n ? n.replace(FIELD, "").replace(/_/g, " ") : quote(target)) + " box";
    if (/\.(png|jpe?g)$/i.test(target)) return "the " + target.replace(/\.\w+$/, "").replace(/_/g, " ") + " picture";
    if (!n) return quote(target);
    return /_button$/.test(n) ? "the " + n.replace(/_/g, " ") : quote(words(n));
  }
  // “Hi ${first_name}!” reads “Hi first name!”.
  function plainText(s) { return String(s).replace(/\$\{(\w+)\}/g, function (_, v) { return v.replace(/_/g, " "); }); }
  // A Condition reads: test, what to do, test, what to do, and what to do otherwise.
  function condition(a) {
    if (a.length < 2) return "Choose what to do next";
    var ask = a[0].replace(/^!/, ""), not = a[0] !== ask, other = a.length % 2 ? a[a.length - 1] : null;
    if (/[=<>$]/.test(ask)) return "Choose: " + a.filter(function (_, i) { return i % 2 || i === a.length - 1; }).join(", ").replace(/, ([^,]*)$/, " or $1");
    return "If " + (not ? "not " : "") + quote(ask) + ", do " + quote(a[1]) + (other ? ". If not, do " + quote(other) : "");
  }
  function step(keyword, args) {
    var a = (args || []).filter(function (x) { return !/^(timeout_str|rule|event_name|fail)=/.test(x); });
    switch (keyword) {
      case "Launch App": return "Open the app";
      case "Read Data": return "Look up the test data";
      case "Enter Text": return /password/.test(a[0]) ? "Type the password" : "Type " + quote(plainText(a[1])) + " in " + thing(a[0], true);
      case "Press Element": return "Tap " + thing(a[0]);
      case "Assert Presence": return "Check that " + thing(a[0]) + " shows";
      case "Assert Equality": return "Check that the values match";
      case "Swipe": case "Scroll": case "Scroll Until Element Appears": case "Swipe Until Element Appears": return "Scroll" + (a[0] ? " to " + thing(a[0]) : "");
      case "Sleep": return "Wait " + a[0] + " seconds";
      case "Close And Terminate App": return "Close the app";
      case "Enter Text Direct": return "Type " + quote(plainText(a[0]));
      case "Detect And Press": return "Tap " + thing(a[0]) + " if it shows";
      case "Press By Percentage": case "Press By Coordinates": return "Tap one spot on the screen";
      case "Run Loop": return /\|/.test(a[2]) ? "Do “" + a[0] + "” for each: " + a[2].split("|").join(", ") : "Do “" + a[0] + "” " + a[1] + " times";
      case "Condition": return condition(a);
      case "Invoke API": return "Ask the server: " + String(a[0]).split(".").pop().replace(/_/g, " ");
      case "Get Text": return "Read " + thing(a[0]);
    }
    return null;
  }
  // The steps of a YAML suite, in the order Optics runs them.
  function parse(line) {
    var m = /^([A-Z][a-z]+(?: [A-Z][a-z]+)*)\s*(.*)$/.exec(line);
    if (!m) return { keyword: line, args: [] };
    return { keyword: m[1], args: (m[2].match(/(?:\w+=)?"[^"]*"|\S+/g) || []).map(function (s) { return s.replace(/^"|"$/g, ""); }) };
  }
  function suite(yaml) {
    var part = "", head = "", cases = [], modules = {};
    yaml.split("\n").forEach(function (line) {
      var top = /^([A-Z][\w ]*):\s*$/.exec(line), group = /^\s*-\s+([^"$]+):\s*$/.exec(line), item = /^\s*-\s+(.+?)\s*$/.exec(line);
      if (/^\s*(#|$)/.test(line)) return;
      if (top) part = top[1];
      else if (part === "Test Cases" && group) cases.push({ name: group[1], modules: [] });
      else if (part === "Test Cases" && item && cases.length) cases[cases.length - 1].modules.push(item[1]);
      else if (part === "Modules" && group) modules[head = group[1]] = [];
      else if (part === "Modules" && item && head) modules[head].push(parse(item[1]));
    });
    return cases.map(function (c) {
      return { name: c.name, steps: c.modules.reduce(function (all, m) { return all.concat(modules[m] || []); }, []) };
    });
  }
  return { HOW: HOW, step: step, thing: thing, suite: suite, quote: quote };
})();
