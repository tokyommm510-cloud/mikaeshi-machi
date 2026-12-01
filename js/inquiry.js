// お問い合わせフォーム（広報の欠番）。送信はしない。名前と受付番号はこのブラウザの中にだけ保存する。
(function () {
  "use strict";
  var KEY = "mikaeshi-inq";
  function init() {
  var form = document.getElementById("inq-form"), done = document.getElementById("inq-done");
  if (!form || !done || form.getAttribute("data-on")) return;
  form.setAttribute("data-on", "1");
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function wareki(t) {
    var d = new Date(t);
    return "令和" + (d.getFullYear() - 2018) + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日 " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function show(r) {
    form.hidden = true;
    done.hidden = false;
    done.querySelector("[data-inq-no]").textContent = r.no;
    done.querySelector("[data-inq-at]").textContent = wareki(r.at);
    done.querySelector("[data-inq-name]").textContent = r.name + " 様";
  }
  var r = load();
  if (r && r.no) show(r);
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = document.getElementById("inq-name").value.trim().slice(0, 40);
    if (!name) return;
    var msg = document.getElementById("inq-msg").value.trim().slice(0, 400);
    var rec = { name: name, msg: msg, no: "R08-0" + (700 + Math.floor(Math.random() * 97)), at: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) {}
    show(rec);
  });
  }
  init();
  document.addEventListener("pub-ready", init);
})();
