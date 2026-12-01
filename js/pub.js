// 検索でしかたどり着けない表のページ。中身は data/ に暗号化してあり、検索で開いた言葉で読む。
(function () {
  "use strict";
  var id = document.body.getAttribute("data-pub"), main = document.getElementById("main"), D = window.URA_DATA;
  function none() {
    main.innerHTML = '<h1 class="page">このページは、現在掲載を見合わせております。</h1><div class="article"><p>お手数ですが、<a href="../../index.html">トップページ</a>からお探しください。</p></div>';
  }
  if (!id || !window.URA || !D) return none();
  URA.migrated.then(function () {
    var k = URA.load().k[id];
    if (!k || !D.b[k.i]) return none();
    return URA.decrypt(k.w, D.b[k.i], D.n).then(function (s) {
      var p = JSON.parse(s);
      main.innerHTML = p.h;
      document.title = p.T;
      var c = document.querySelector('.crumb [aria-current="page"]');
      if (c) c.textContent = p.t;
      document.dispatchEvent(new Event("pub-ready"));
    }, none);
  });
})();
