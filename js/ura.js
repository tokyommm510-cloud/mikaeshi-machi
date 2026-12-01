(function () {
  "use strict";
  var KEY = "mikaeshi-ura";
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { k: {}, t: [] }; } catch (e) { return { k: {}, t: [] }; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  function norm(s) { return String(s).normalize("NFKC").toUpperCase().replace(/[\s\-‐‑‒–—―−_・,.、。「」『』（）()〔〕［］\[\]"'“”‘’!?！？:：;；]/g, ""); }
  function sha(s) {
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return (x < 16 ? "0" : "") + x.toString(16); }).join("");
    });
  }
  function b64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function decrypt(w, blob, n) {
    var s = crypto.subtle, e = new TextEncoder();
    return s.importKey("raw", e.encode(w), "PBKDF2", false, ["deriveKey"]).then(function (base) {
      return s.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: b64(blob.s), iterations: n }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    }).then(function (key) { return s.decrypt({ name: "AES-GCM", iv: b64(blob.i) }, key, b64(blob.c)); })
      .then(function (buf) { return new TextDecoder().decode(buf); });
  }
  // 前の版で保存した鍵の名前を、いまのページ番号に置きかえる
  var migrated = (function () {
    var d = load(), old = Object.keys(d.k).filter(function (k) { return !/^[0-9a-f]{10}$/.test(k); });
    if (!old.length || !window.crypto || !crypto.subtle) return Promise.resolve();
    return Promise.all(old.map(function (k) { return sha("mikaeshi-id/" + k).then(function (h) { return [k, h.slice(0, 10)]; }); }))
      .then(function (r) {
        var d = load();
        r.forEach(function (x) { if (d.k[x[0]]) { if (!d.k[x[1]]) d.k[x[1]] = d.k[x[0]]; delete d.k[x[0]]; } });
        save(d);
      }, function () {});
  })();
  function lookup(q) {
    var w = norm(q || "");
    if (!w || !window.URA_MAP || !window.crypto || !crypto.subtle) return Promise.resolve(null);
    return migrated.then(function () { return sha("mikaeshi/" + w); }).then(function (h) {
      var e = window.URA_MAP[h.slice(0, 24)];
      return e ? { p: e[0], i: e[1], u: e[2], w: w, q: q } : null;
    });
  }
  function keep(hit) { var d = load(); d.k[hit.p] = { w: hit.w, i: hit.i }; return d; }
  function fade(cb) {
    var o = document.createElement("div");
    o.className = "ura-fade";
    document.body.appendChild(o);
    setTimeout(cb, 600);
  }
  function go(hit, root) {
    var d = keep(hit);
    if (hit.u) { save(d); location.href = root + hit.u; return; }
    d.t.push({ q: String(hit.q).trim(), at: Date.now() });
    if (!d.first) d.first = Date.now();
    save(d);
    fade(function () { location.href = root + "chiiki/" + hit.p + ".html"; });
  }
  // 表のページのデータを読み込む
  function data(src) {
    return new Promise(function (ok, ng) {
      var s = document.createElement("script");
      s.src = src; s.onload = function () { ok(window.URA_DATA); }; s.onerror = ng;
      document.head.appendChild(s);
    });
  }
  function open(hit, root) {
    var dir = hit.u.slice(0, hit.u.lastIndexOf("/") + 1);
    return data(root + dir + "data/" + hit.p + ".js").then(function (D) { return decrypt(hit.w, D.b[hit.i], D.n); })
      .then(function (s) { save(keep(hit)); return JSON.parse(s); });
  }
  // 問い合わせフォームの控え（このブラウザの中だけ）
  function inq() { try { var r = JSON.parse(localStorage.getItem("mikaeshi-inq")); return r && r.no ? r : null; } catch (e) { return null; } }
  // 回答は、照会記録を開いてから
  function ready(hit) { return hit.p !== "a2ed2056ba" || !!load().k.ecae2d60bc; }
  window.URA = { norm: norm, lookup: lookup, go: go, load: load, save: save, inq: inq, ready: ready, decrypt: decrypt, migrated: migrated };

  // 表のサイト内検索から
  var css = document.createElement("style");
  css.textContent = ".ura-fade{position:fixed;inset:0;z-index:9999;background:#000;animation:ura-in .5s ease-in forwards}@keyframes ura-in{from{opacity:0}to{opacity:1}}";
  document.head.appendChild(css);
  var res = document.getElementById("search-results");
  if (res && !document.body.hasAttribute("data-page")) {
    var q = new URLSearchParams(location.search).get("q");
    if (q) URA.pending = lookup(q).then(function (hit) {
      if (!hit) return false;
      var sum = document.getElementById("search-summary");
      if (hit.u) return open(hit, "").then(function (p) {
        if (sum) sum.textContent = "「" + q + "」の検索結果：1件";
        res.innerHTML = "";
        var li = document.createElement("li"), a = document.createElement("a");
        a.href = hit.u; a.textContent = p.t;
        li.appendChild(a);
        if (p.d) { var d = document.createElement("span"); d.className = "muted small"; d.textContent = "更新日：" + p.d; li.appendChild(d); }
        res.appendChild(li);
        return true;
      }, function () { return false; });
      if (ready(hit)) { go(hit, ""); return true; }
      if (sum) sum.textContent = "「" + q + "」の検索結果：1件";
      res.innerHTML = "";
      var li = document.createElement("li");
      li.textContent = "受付番号 " + q.trim() + "　お問い合わせへのご回答は、ただいま準備中です。しばらくしてから、もう一度ご確認ください。";
      res.appendChild(li);
      return true;
    }, function () { return false; });
  }
})();
