(function () {
  "use strict";
  var root = document.documentElement;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }

  // 資料番号（物語に入るページごとに固定の番号）。8月号を見るまでは表に出さない。
  (function () {
    var TOTAL = 26, NO = { "sangyo/ijuu.html": 1, "chosei/kouhou.html": 2, "chosei/kouhou/oshirase0727.html": 3, "chosei/kouhou/r08-08.html": 4,
      "chosei/kaigiroku/r08-09.html": 5, "chosei/kaigiroku/r07-12.html": 6, "chosei/kaigiroku/r08-06.html": 7, "chosei/login.html": 8 };
    var n = 0, path = location.pathname;
    Object.keys(NO).forEach(function (k) { if (path.slice(-k.length - 1) === "/" + k) n = NO[k]; });
    if (!n) return;
    if (n === 3) set("mikaeshi-seen", "1");
    if (get("mikaeshi-seen") !== "1" && (get("mikaeshi-found") || "").indexOf("r0808") < 0) return;
    var el = document.createElement("div");
    el.className = "found-count";
    el.textContent = "資料 " + (n < 10 ? "0" : "") + n + "/" + TOTAL;
    document.body.appendChild(el);
  })();

  // 文字サイズ
  function syncFs() {
    var cur = root.dataset.fs === "l" ? "l" : "m";
    document.querySelectorAll("[data-fs]").forEach(function (b) {
      if (b === root) return;
      b.setAttribute("aria-pressed", String(b.getAttribute("data-fs") === cur));
    });
  }
  document.querySelectorAll("button[data-fs]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-fs");
      if (v === "l") { root.dataset.fs = "l"; set("mikaeshi-fs", "l"); }
      else { delete root.dataset.fs; set("mikaeshi-fs", null); }
      syncFs();
    });
  });
  syncFs();

  // 背景色
  function syncBg() {
    var cur = root.dataset.bg || "white";
    document.querySelectorAll("button[data-bg]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-bg") === cur));
    });
  }
  document.querySelectorAll("button[data-bg]").forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-bg");
      if (v === "white") { delete root.dataset.bg; set("mikaeshi-bg", null); }
      else { root.dataset.bg = v; set("mikaeshi-bg", v); }
      syncBg();
    });
  });
  syncBg();

  // 移住者の声（掲載予定の方）
  var vl = document.querySelector(".voices");
  var vv = get("mikaeshi-voice");
  if (vl && vv) {
    var parts = vv.split("|");
    var tpl = vl.querySelector(".voice");
    if (tpl && parts.length === 3) {
      var li = tpl.cloneNode(true);
      var av = li.querySelector(".avatar");
      if (av) av.outerHTML = '<svg class="avatar" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="32" fill="currentColor" opacity=".12"/><circle cx="32" cy="25" r="11" fill="currentColor" opacity=".35"/><path d="M12 56c3-12 11-18 20-18s17 6 20 18" fill="currentColor" opacity=".35"/></svg>';
      var nm = li.querySelector(".v-name");
      nm.textContent = parts[0];
      var meta = document.createElement("span"); meta.className = "muted small"; meta.textContent = "（" + parts[1] + "）";
      nm.appendChild(meta);
      li.querySelector(".v-name + p").textContent = parts[2];
      vl.appendChild(li);
    }
  }

  // アンケート（送信はしない）
  document.querySelectorAll(".fb-form").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      f.querySelectorAll("fieldset, button[type=submit]").forEach(function (el) { el.hidden = true; });
      f.querySelector(".fb-done").hidden = false;
    });
  });

  // サイト内検索
  var results = document.getElementById("search-results");
  if (results && window.SEARCH_INDEX) {
    var q = (new URLSearchParams(location.search).get("q") || "").trim();
    var input = document.getElementById("q2");
    if (input) input.value = q;
    var run = function () {
    var summary = document.getElementById("search-summary");
    if (!q) { summary.textContent = "キーワードを入力して検索してください。"; return; }
    var words = q.split(/[\s　]+/).filter(Boolean);
    var qn = q.normalize("NFKC").replace(/\s/g, "");
    var hits = window.SEARCH_INDEX.map(function (p) {
      if (p.h) return { p: p, s: p.k.normalize("NFKC") === qn ? 100 : 0 };
      var score = 0;
      words.forEach(function (w) {
        if (p.t.indexOf(w) >= 0) score += 5;
        if (p.k.indexOf(w) >= 0) score += 3;
        if (p.x.indexOf(w) >= 0) score += 1;
      });
      var ok = words.every(function (w) { return (p.t + p.k + p.x).indexOf(w) >= 0; });
      return { p: p, s: ok ? score : 0 };
    }).filter(function (h) { return h.s > 0; }).sort(function (a, b) { return b.s - a.s; });
    summary.textContent = "「" + q + "」の検索結果：" + hits.length + "件";
    if (!hits.length) {
      summary.textContent += "　該当するページは見つかりませんでした。別のキーワードでお試しください。";
      return;
    }
    hits.forEach(function (h) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = h.p.u; a.textContent = h.p.t;
      li.appendChild(a);
      if (h.p.d) { var d = document.createElement("span"); d.className = "muted small"; d.textContent = "更新日：" + h.p.d; li.appendChild(d); }
      if (h.p.x) {
        var x = document.createElement("p");
        var i = Math.max(0, h.p.x.indexOf(words[0]) - 20);
        x.textContent = (i > 0 ? "…" : "") + h.p.x.slice(i, i + 80) + "…";
        li.appendChild(x);
      }
      results.appendChild(li);
    });
    };
    if (window.URA && URA.pending) URA.pending.then(function (h) { if (!h) run(); }, run); else run();
  }
})();
