/* 見返町くらし相談窓口 — 共通スクリプト（ビルド不要・この端末の localStorage だけを使う） */
(() => {
  "use strict";
  const KEY = "mikaeshi-site-v1";
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  /* ---------- 状態 ---------- */
  function fresh() {
    const d = new Date();
    return { v: 1, first: d.getTime(), n: 0, chat: [], closed: false, unlocked: false, lookups: 0,
      receipt: "M-" + String(d.getHours()).padStart(2, "0") + String(d.getMinutes()).padStart(2, "0") };
  }
  function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.v === 1 ? s : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  let S = load() || fresh();
  save();

  /* ---------- 日付 ---------- */
  const DAY = 86400000;
  const dot = (d) => d.getFullYear() + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + String(d.getDate()).padStart(2, "0");
  const reiwa = (d) => "令和" + (d.getFullYear() - 2018) + "年" + (d.getMonth() + 1) + "月" + d.getDate() + "日";
  const hm = (d) => d.getHours() + "時" + String(d.getMinutes()).padStart(2, "0") + "分";
  const ago = (n) => new Date(Date.now() - n * DAY);
  const clip = (s, n) => (s.length > n ? s.slice(0, n) + "…" : s);

  /* ---------- お知らせ ---------- */
  function news() {
    const list = [];
    if (S.n >= 7) list.push({ d: new Date(), isNew: true, tag: "お知らせ", title: "くらし相談員を1名募集しています", href: "annai.html" });
    if (S.n >= 5) list.push({ d: new Date(), isNew: true, tag: "相談", title: "ご相談いただいた件について（受付番号 " + S.receipt + "）", href: "shokai.html" });
    list.push(
      { d: ago(2), tag: "くらし", title: "年末年始の窓口業務について", href: "news-nenmatsu.html" },
      { d: ago(7), tag: "お知らせ", title: "AI相談員「ことの」の試験運用を開始しました", href: "news-kotono.html" },
      { d: ago(15), tag: "防災", title: "夕方の防災行政無線（試験放送）について", href: "news-bousai.html" },
      { d: ago(28), tag: "イベント", title: "見返町ふれあい祭り 中止のお知らせ", href: "news-matsuri.html" },
      { d: ago(56), tag: "くらし", title: "見返橋 歩道の補修工事について", href: "news-hashi.html" }
    );
    return list;
  }
  function renderNews(target, max) {
    const ul = $(target); if (!ul) return;
    ul.textContent = "";
    news().slice(0, max || 99).forEach((it) => {
      const li = el("li");
      li.append(el("time", null, dot(it.d)), el("span", "tag" + (it.isNew ? " new" : ""), it.isNew ? "NEW" : it.tag));
      const a = el("a", null, it.title); a.href = it.href; li.append(a);
      ul.append(li);
    });
  }
  /* 個別のお知らせページの日付 */
  document.querySelectorAll("[data-ago]").forEach((t) => { t.textContent = dot(ago(Number(t.dataset.ago))); });

  /* ---------- トップと窓口案内の小さな変化 ---------- */
  function renderAround() {
    if ($("st-count")) $("st-count").textContent = "本日の相談件数：" + S.n + "件";
    if ($("st-wait")) $("st-wait").textContent = "現在の待ち人数：" + (S.n >= 7 ? 1 : 0) + "人";
    const tb = $("staff");
    if (tb) {
      tb.textContent = "";
      const rows = [["津田", "主任相談員", "平成28年4月"], ["三好", "相談員", "令和3年4月"], ["小野寺", "相談員", "令和5年10月"], ["ことの", "AI相談員（試験運用中）", reiwa(ago(7))]];
      if (S.n >= 7) rows.push(["", "相談員", reiwa(new Date())]);
      rows.forEach((r) => { const tr = el("tr"); r.forEach((c) => tr.append(el("td", null, c || "　"))); tb.append(tr); });
    }
  }

  /* ---------- 台本の相談員「ことの」 ---------- */
  const GREETING = "こんにちは。見返町くらしの相談窓口、AI相談員の「ことの」です。くらしの中のちょっとした困りごと、なんでもご相談ください。（試験運用中のため、うまくお答えできない場合があります）";
  const firstText = () => (S.chat.find((c) => c.who === "me") || {}).text || "";
  const lastText = () => { const m = S.chat.filter((c) => c.who === "me"); return m.length ? m[m.length - 1].text : ""; };

  // 1往復目だけ、キーワードで答えを変える（まともな窓口に見せるため）
  const OPENERS = [
    [/ごみ|ゴミ|分別|粗大/, "ごみのことでお困りなのですね。見返町では、収集日の朝8時までに、決められた集積所へ出していただいています。どの種類のごみで迷われていますか。"],
    [/隣|近所|騒音|うるさ|音/, "ご近所のことは、なかなか言い出しにくいですよね。お話しいただいてありがとうございます。いちばん気になっているのは、どんな場面でしょうか。"],
    [/眠|夜|寝/, "夜、なかなか落ち着かないのですね。いつごろから続いていますか。"],
    [/道|迷|場所|バス|行き方/, "町の中は道が入り組んでいて、迷われる方も多いです。どちらへ向かわれる予定ですか。"],
    [/手続|書類|届|申請/, "お手続きのことですね。必要な書類は内容によって変わります。どのお手続きでしょうか。"],
    [/仕事|職場|会社|上司/, "お仕事のことで、気持ちが重くなっているのですね。差し支えなければ、いちばん引っかかっていることを教えてください。"]
  ];
  // 本当に困っている人には、物語をやめてふつうに答える
  const SOS = /死にたい|消えたい|自殺|しにたい|殺され|助けて/;
  const SOS_REPLY = "（ここからは、このページの作り手としてお話しします）このサイトは作り話の相談窓口です。もし本当につらい気持ちを抱えているなら、身近な人や、お住まいの地域の専門の相談窓口に話してみてください。";

  // 2往復ごとに一段ずつずれていく
  const SCRIPT = [
    (t) => (OPENERS.find(([re]) => re.test(t)) || [null, "ご相談ありがとうございます。お話しいただいた内容、一緒に整理していきましょう。いちばん困っているのは、どのあたりでしょうか。"])[1],
    () => "なるほど、それはお困りですね。まずはできるところから、一つずつ考えてみましょう。ほかに気になっていることはありますか。",
    () => "承知しました。前回お話しいただいた件とあわせて、記録しておきますね。",
    () => "お返事が遅くなり、失礼いたしました。窓口の奥の席を、ひとつ空けておりましたので。どうぞ、ゆっくりお困りください。",
    () => "「" + clip(firstText(), 24) + "」というご相談は、昨日もいただいております。そのときも、たしか同じところで言葉を止められていましたね。",
    () => "ご安心ください。あなたのことは、もうだいたい存じ上げております。分からないところは、分かるまで分からないままで大丈夫です。",
    () => "お席はご用意できております。窓口の奥、いちばん左です。引き継ぎの資料は、もうお読みになりましたか。",
    () => "引き継ぎ事項は一点です。「" + clip(lastText(), 24) + "」。以上です。本日はお疲れさまでした。お帰りの際は、どうぞ前を向いてお進みください。"
  ];
  const AFTER = "本日の受付は終了しました。またいつでも、何度でもご相談ください。";

  function bubble(side, who, text, note) {
    const m = el("div", "msg " + side);
    m.append(el("span", "who", who));
    const b = el("div", "body", text); m.append(b);
    if (note) {
      const n = el("div", "note"); n.append("受付番号：" + S.receipt + "（");
      const a = el("a", null, "相談記録の照会"); a.href = "shokai.html"; n.append(a, "でご確認いただけます）");
      m.append(n);
    }
    return { m, b };
  }
  function renderChat() {
    const log = $("log"); if (!log) return;
    log.textContent = "";
    log.append(bubble("left", "ことの（AI相談員）", GREETING).m);
    S.chat.forEach((c) => {
      log.append(c.who === "me" ? bubble("right", "あなた", c.text).m : bubble("left", "ことの（AI相談員）", c.text, c.note).m);
    });
    if (S.closed) log.append(el("div", "sysline", AFTER));
    $("q").disabled = S.closed; $("send").disabled = S.closed || busy;
    log.scrollTop = log.scrollHeight;
  }

  let busy = false;
  async function send(text) {
    if (busy || S.closed) return;
    busy = true; $("send").disabled = true; $("chat-state").textContent = "入力中…";
    const sos = SOS.test(text);
    if (!sos) S.n += 1;
    S.chat.push({ who: "me", text }); save();
    renderChat(); renderAround();
    const log = $("log");
    const { m, b } = bubble("left", "ことの（AI相談員）", "入力中…"); b.classList.add("typing");
    log.append(m); log.scrollTop = log.scrollHeight;
    const wait = 1100 + Math.min(text.length * 25, 1400) + (S.n >= 5 ? 900 : 0);
    await new Promise((r) => setTimeout(r, wait));
    const reply = sos ? SOS_REPLY : SCRIPT[Math.min(S.n, SCRIPT.length) - 1](text);
    S.chat.push({ who: "ai", text: reply, note: !sos && S.n === 5 });
    if (!sos && S.n >= SCRIPT.length) S.closed = true;
    save();
    busy = false; $("chat-state").textContent = "対応中";
    renderChat(); renderAround();
  }
  if ($("compose")) {
    $("compose").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = $("q"); const t = q.value.trim().slice(0, 300);
      if (!t || busy) return;
      q.value = ""; send(t);
    });
    $("q").addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); $("compose").requestSubmit(); }
    });
    renderChat();
  }

  /* ---------- 照会 ---------- */
  const norm = (s) => s.normalize("NFKC").toUpperCase().replace(/\s/g, "").replace(/^M?[-ー－]?/, "M-");
  if ($("shokai-form")) {
    $("shokai-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const v = norm($("rno").value || "");
      S.lookups += 1; save();
      if (S.n >= 5 && v === S.receipt) { S.unlocked = true; save(); location.href = "kiroku.html"; return; }
      $("shokai-result").textContent = "該当する記録はありません。受付番号をご確認ください。";
    });
  }

  /* ---------- 相談記録（写） ---------- */
  if ($("doc")) {
    if (!S.unlocked) {
      $("kiroku-none").hidden = false;
    } else {
      $("kiroku-doc").hidden = false;
      const doc = $("doc");
      const first = new Date(S.first);
      const mine = S.chat.filter((c) => c.who === "me").map((c) => c.text);
      doc.append(el("p", "no", "受付番号　" + S.receipt), el("h3", null, "相談記録（写）"));
      const dl = el("dl");
      const row = (k, v) => { dl.append(el("dt", null, k)); const dd = el("dd"); if (v instanceof Node) dd.append(v); else dd.textContent = v; dl.append(dd); return dd; };
      row("受付日", reiwa(new Date(S.first - DAY)));
      row("受付時刻", hm(first));
      row("相談者", "本人");
      row("来所回数", S.n + "回目（同一内容）");
      row("相談内容", "「" + clip(mine[0] || "", 120) + "」");
      const ul = el("ul");
      mine.slice(1, 5).forEach((t) => ul.append(el("li", null, "「" + clip(t, 60) + "」と話す。")));
      ul.append(el("li", null, "相談員より、町での過ごし方を説明。本人は了承。"));
      row("経過", ul);
      row("備考", "本人は、自分が初めて来所したと思っている。次回来所時も、同様に対応すること。");
      const next = row("次回来所予定", "");
      row("担当", "　");
      doc.append(dl, el("p", "foot", "この記録の写しは、ご本人以外には開示しません。"));
      const tick = () => { const d = new Date(); next.textContent = reiwa(d) + "　" + hm(d) + String(d.getSeconds()).padStart(2, "0") + "秒"; };
      tick(); setInterval(tick, 1000);
    }
  }

  /* ---------- 文字サイズ・履歴消去 ---------- */
  function setFs(l) {
    if (l) document.documentElement.dataset.fs = "l"; else delete document.documentElement.dataset.fs;
    if ($("fs-n")) { $("fs-n").setAttribute("aria-pressed", String(!l)); $("fs-l").setAttribute("aria-pressed", String(l)); }
    try { localStorage.setItem("mikaeshi-fs", l ? "l" : "n"); } catch (e) {}
  }
  if ($("fs-n")) { $("fs-n").onclick = () => setFs(false); $("fs-l").onclick = () => setFs(true); }
  try { setFs(localStorage.getItem("mikaeshi-fs") === "l"); } catch (e) {}

  const resetBtn = $("reset");
  if (resetBtn) resetBtn.onclick = () => {
    const area = $("reset-area"); area.textContent = "";
    const box = el("span", null, "この端末の相談の記録をすべて消して、最初からにしますか。　");
    const yes = el("button", "linkish", "消去する"); yes.type = "button";
    const no = el("button", "linkish", "やめる"); no.type = "button";
    yes.onclick = () => { try { localStorage.removeItem(KEY); } catch (e) {} location.href = "index.html"; };
    no.onclick = () => { area.textContent = ""; area.append(resetBtn); };
    box.append(yes, "　", no); area.append(box);
  };

  renderNews("news-top", 5); renderNews("news-all"); renderAround();
})();
