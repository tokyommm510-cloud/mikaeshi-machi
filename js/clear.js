(function () {
  "use strict";
  // 検索窓の右に、入力をまとめて消す×ボタンを置く
  var css = document.createElement("style");
  css.textContent = ".qwrap{position:relative;display:flex;flex:1;min-width:0}" +
    ".qwrap input{flex:1;min-width:0;padding-right:2em!important}" +
    ".qwrap input::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none}" +
    ".qwrap .qclear{position:absolute!important;right:6px;top:50%;transform:translateY(-50%);width:1.5em;height:1.5em;border:0!important;border-radius:50%!important;" +
    "background:transparent!important;color:#888!important;font:inherit;font-weight:400!important;font-size:1.05em;line-height:1;padding:0!important;margin:0;cursor:pointer;display:none}" +
    ".qwrap .qclear:hover{color:inherit!important;background:rgba(128,128,128,.18)!important}" +
    ".qwrap.has .qclear{display:block}";
  document.head.appendChild(css);
  var inputs = document.querySelectorAll('input[type="search"]');
  Array.prototype.forEach.call(inputs, function (inp) {
    var wrap = document.createElement("span");
    wrap.className = "qwrap";
    inp.parentNode.insertBefore(wrap, inp);
    wrap.appendChild(inp);
    var b = document.createElement("button");
    b.type = "button";
    b.className = "qclear";
    b.setAttribute("aria-label", "入力を消す");
    b.textContent = "×";
    wrap.appendChild(b);
    function sync() { wrap.classList.toggle("has", inp.value.length > 0); }
    inp.addEventListener("input", sync);
    b.addEventListener("click", function () { inp.value = ""; sync(); inp.focus(); });
    sync();
    setTimeout(sync, 300);
  });
})();
