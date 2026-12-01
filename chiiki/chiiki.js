(function () {
  "use strict";
  var body = document.body, page = body.getAttribute("data-page");
  var doc = document.getElementById("doc"), msg = document.getElementById("u-msg");
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function wareki(d, time) {
    var s = "令和" + (d.getFullYear() - 2018) + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日";
    return time ? s + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds()) : s;
  }
  function b64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function decrypt(w, blob, n) {
    var s = crypto.subtle, e = new TextEncoder();
    return s.importKey("raw", e.encode(w), "PBKDF2", false, ["deriveKey"]).then(function (base) {
      return s.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: b64(blob.s), iterations: n }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    }).then(function (key) { return s.decrypt({ name: "AES-GCM", iv: b64(blob.i) }, key, b64(blob.c)); })
      .then(function (buf) { return new TextDecoder().decode(buf); });
  }
  function search(q) {
    msg.textContent = "";
    URA.lookup(q).then(function (hit) {
      if (hit && !URA.ready(hit)) msg.textContent = "受付番号 " + q.trim() + " のご回答は、ただいま準備中です。";
      else if (hit) URA.go(hit, "../");
      else msg.textContent = "該当する文書はありません。";
    });
  }
  document.getElementById("u-search").addEventListener("submit", function (ev) {
    ev.preventDefault();
    search(document.getElementById("u-q").value);
  });
  function found() {
    var TOTAL = 26, NO = { "79d31ee9d0": 9, "5e07053a73": 10, "2340d31fa8": 11, "a9ce6762fe": 12, "f31985fef1": 13, "65361dc838": 14,
      "eb9653ef8e": 15, "dad8026d52": 16, "636d9279a3": 17, "01d3335ad2": 18, "5c38e36017": 19, "af10114a2b": 20,
      "6fb8119726": 21, "186b5bedc2": 22, "19f4c72fd4": 23, "1dec23b32f": 24, "ecae2d60bc": 25, "a2ed2056ba": 26 };
    var n = NO[page]; if (!n) return;
    try { localStorage.setItem("mikaeshi-seen", "1"); } catch (e) {}
    var el = document.createElement("div");
    el.className = "found-count" + (n >= TOTAL ? " done" : "");
    el.textContent = "資料 " + (n < 10 ? "0" : "") + n + "/" + TOTAL;
    document.body.appendChild(el);
  }
  function show(html) {
    doc.innerHTML = html;
    found();
    var d = URA.load();
    var first = d.first || Date.now();
    var inq = URA.inq();
    var code = inq ? inq.no : "R08-0" + (700 + (first % 97));
    doc.querySelectorAll(inq ? "[data-noinq]" : "[data-inq]").forEach(function (el) { el.parentNode.removeChild(el); });
    doc.querySelectorAll("[data-code]").forEach(function (el) { el.textContent = code; });
    if (inq) {
      doc.querySelectorAll("[data-name]").forEach(function (el) { el.textContent = inq.name; });
      doc.querySelectorAll("[data-msg]").forEach(function (el) { el.textContent = inq.msg || "（記載なし）"; });
      doc.querySelectorAll("[data-inqat]").forEach(function (el) { el.textContent = wareki(new Date(inq.at), true); });
    }
    doc.querySelectorAll("[data-today]").forEach(function (el) { el.textContent = wareki(new Date(), false); });
    doc.querySelectorAll("[data-trail]").forEach(function (el) {
      el.textContent = d.t.map(function (x) { return "「" + x.q + "」"; }).join(" → ");
    });
    var nows = doc.querySelectorAll("[data-now]");
    if (nows.length) { var tick = function () { var t = wareki(new Date(), true); nows.forEach(function (el) { el.textContent = t; }); }; tick(); setInterval(tick, 1000); }
    var v = doc.querySelector("[data-voice]");
    if (v) {
      var voice = v.getAttribute("data-voice");
      if (inq) voice = voice.replace(/^閲覧者様/, inq.name + "さん").replace("移住相談により登録", "お問い合わせにより登録");
      try { localStorage.setItem("mikaeshi-voice", voice); } catch (e) {}
      var back = document.createElement("p");
      back.className = "u-back";
      back.innerHTML = '<a href="../sangyo/ijuu.html">移住・定住のご案内に戻る</a>';
      doc.appendChild(back);
    }
  }
  // ログイン：日付は和暦・西暦・漢数字のどれで打っても同じ形（yyyymmdd）にそろえる
  function kansuji(t) {
    var N = { "〇": 0, "零": 0, "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9 };
    return t.replace(/[〇零一二三四五六七八九十]+/g, function (r) {
      if (r.indexOf("十") < 0) return r.split("").map(function (c) { return N[c]; }).join("");
      var a = r.split("十"), hi = a[0] ? N[a[0]] : 1, lo = a[1] ? N[a[1]] : 0;
      return String(hi * 10 + lo);
    });
  }
  function canonDate(v) {
    var t = kansuji(String(v).normalize("NFKC").toUpperCase()).replace(/\s/g, "").replace(/^平成/, "H");
    var m, y, mo, da, two = function (n) { n = parseInt(n, 10); return (n < 10 ? "0" : "") + n; };
    if ((m = t.match(/^H(\d{1,2})\D+(\d{1,2})\D+(\d{1,2})\D*$/)) || (m = t.match(/^H(\d{2})(\d{2})(\d{2})$/))) { y = 1988 + parseInt(m[1], 10); mo = m[2]; da = m[3]; }
    else if ((m = t.match(/^(\d{4})\D+(\d{1,2})\D+(\d{1,2})\D*$/)) || (m = t.match(/^(\d{4})(\d{2})(\d{2})$/))) { y = m[1]; mo = m[2]; da = m[3]; }
    else return t;
    return y + two(mo) + two(da);
  }
  function login(k, D) {
    decrypt(k.w, D.f[k.i], D.n).then(function (form) { doc.innerHTML = form; bind(k, D); },
      function () { msg.textContent = "この文書を表示する権限がありません。"; });
  }
  function bind(k, D) {
    var f = doc.querySelector(".u-login"), err = doc.querySelector(".u-err");
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var cred = URA.norm(document.getElementById("u-id").value) + "/" + canonDate(document.getElementById("u-pw").value);
      err.textContent = "";
      decrypt(k.w + "/" + cred, D.b[k.i], D.n).then(function (html) {
        var dd = URA.load(); dd.cred = cred; URA.save(dd);
        show(html);
      }, function () { err.textContent = "パスワードが違います。"; });
    });
  }
  if (page === "index") return;
  URA.migrated.then(function () {
    var d = URA.load(), k = d.k[page], D = window.URA_DATA;
    if (!k || !D || !D.b[k.i]) { msg.textContent = "この文書を表示する権限がありません。"; return; }
    if (D.l) {
      if (!d.cred) { login(k, D); return; }
      decrypt(k.w + "/" + d.cred, D.b[k.i], D.n).then(show, function () { login(k, D); });
      return;
    }
    decrypt(k.w, D.b[k.i], D.n).then(show, function () { msg.textContent = "この文書を表示する権限がありません。"; });
  });
})();
