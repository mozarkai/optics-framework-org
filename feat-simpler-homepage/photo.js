// Takes a picture of an element: its own HTML and this page's styles, drawn by the browser onto a canvas.
// The playground hands these pictures to Optics as the phone's screenshots.
(function () {
  var sheet = null;

  function dataUrl(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error(url + " answered " + r.status);
      return r.blob();
    }).then(function (blob) {
      return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onload = function () { resolve(reader.result); };
        reader.onerror = function () { reject(reader.error); };
        reader.readAsDataURL(blob);
      });
    });
  }
  // The picture is its own small document, so a media query must be answered for this page before it goes in.
  function flat(rules, base, fonts) {
    return Array.prototype.map.call(rules, function (rule) {
      if (rule instanceof CSSMediaRule) return matchMedia(rule.conditionText).matches ? flat(rule.cssRules, base, fonts) : "";
      if (rule instanceof CSSFontFaceRule) {
        var src = /url\("?([^")]+)"?\)/.exec(rule.cssText);
        if (src && /Mona Sans/.test(rule.cssText)) fonts.push(dataUrl(new URL(src[1], base)).then(function (data) { return rule.cssText.replace(src[1], data); }));
        return "";
      }
      return rule.cssText;
    }).join("\n");
  }
  function styles() {
    if (!sheet) {
      var fonts = [], css = Array.prototype.map.call(document.styleSheets, function (s) { return flat(s.cssRules, s.href || location.href, fonts); }).join("\n");
      sheet = Promise.all(fonts).then(function (faces) {
        // With no transitions or animations, everything is drawn where it comes to rest.
        return faces.join("\n") + css + "\n*, *::before, *::after { animation: none !important; transition: none !important; }";
      });
      sheet.catch(function () { sheet = null; });
    }
    return sheet;
  }

  function canvas(width, height) {
    var c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    return c;
  }

  window.OPTICS_PHOTO = {
    // Resolves to the RGBA pixels of `node`, without the parts that match `leaveOut`.
    take: function (node, scale, leaveOut) {
      return styles().then(function (css) {
        var w = node.offsetWidth, h = node.offsetHeight, copy = node.cloneNode(true);
        copy.querySelectorAll(leaveOut).forEach(function (n) { n.remove(); });
        copy.style.cssText = "position: relative; width: " + w + "px; height: " + h + "px; border-radius: 0;";
        // Selectors look at the ancestors, so keep their classes and data without their boxes.
        for (var up = node.parentElement; up; up = up.parentElement) {
          var shell = document.createElement("div");
          shell.className = up.className;
          Object.assign(shell.dataset, up.dataset);
          shell.style.setProperty("display", "contents", "important");
          shell.appendChild(copy);
          copy = shell;
        }
        var style = document.createElement("style");
        style.textContent = css;
        copy.prepend(style);
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w * scale + '" height="' + h * scale + '" viewBox="0 0 ' + w + " " + h + '"><foreignObject width="100%" height="100%">' +
          new XMLSerializer().serializeToString(copy) + "</foreignObject></svg>";
        var img = new Image();
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
        return img.decode().then(function () {
          var pen = canvas(w * scale, h * scale).getContext("2d", { willReadFrequently: true });
          pen.drawImage(img, 0, 0);
          return pen.getImageData(0, 0, w * scale, h * scale);
        });
      });
    },
    // Encodes RGBA bytes as an image file, in base64.
    encode: function (bytes, width, height, type) {
      var c = canvas(width, height);
      c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(bytes), width, height), 0, 0);
      return c.toDataURL(type, .85).split(",")[1];
    },
  };
})();
