# mikaeshi-machi

架空の町「見返町（みかえりちょう）」の、くらし相談窓口サイトの試作です。ホラー寄りのARG（日常侵蝕型）の、外側の世界として置いています。

**このサイトはフィクションです。** 実在の町・団体・人物とは関係ありません。

## 中身

ビルド不要の静的サイト（HTML / CSS / JavaScript だけ）です。

| ファイル | 内容 |
| --- | --- |
| `index.html` | トップ（お知らせ・窓口の入口） |
| `soudan.html` | AI相談員「ことの」との相談（台本で動く） |
| `annai.html` | 窓口のご案内・相談員の一覧 |
| `kurashi.html` | くらしのガイド（町の習わし） |
| `faq.html` | よくある質問 |
| `oshirase.html`, `news-*.html` | お知らせ一覧と各お知らせ |
| `shokai.html`, `kiroku.html` | 相談記録の照会と、照会後に見られる記録 |
| `404.html` | 見つからないページ |
| `css/style.css` | 見た目 |
| `js/main.js` | 相談員の台本、お知らせ、記録など、ページの動き |

## 仕掛け（ネタバレ）

- 相談員の返事は `js/main.js` の `SCRIPT` に書いた台本です。2往復ごとに一段ずつずれて、8往復で受付が終わります。
- 5往復目に受付番号が出て、「相談記録の照会」で入れると `kiroku.html` が見られます。
- 相談が進むと、お知らせや相談員の一覧が少し変わります。
- 状態はブラウザの localStorage（`mikaeshi-site-v1`）にだけ保存します。サーバーには何も送りません。フッターの「閲覧履歴を消去」で最初に戻せます。
- 本当につらそうな言葉が入ったときは、物語をやめてふつうの言葉で返します（`SOS`）。

リポジトリが Public なので、仕掛けはコードから読めます。試作のうちは気にしない前提です。

## 公開（GitHub Pages）

Settings → Pages → Build and deployment の Source を「Deploy from a branch」、Branch を `main` / `/ (root)` にして Save。数分で次のURLに出ます。

https://tokyommm510-cloud.github.io/mikaeshi-machi/

## 画像

写真は [Unsplash](https://unsplash.com/) のものを使っています。[Unsplash License](https://unsplash.com/license) で、商用利用可・クレジット表記は任意です（ここでは明記しています）。画像は Unsplash の配信サーバー（images.unsplash.com）から直接読み込んでいます。

| 使っている場所 | 写真 | 撮影者 |
|---|---|---|
| トップ（index.html）、橋のお知らせ（news-hashi.html） | [雪の川にかかる橋](https://unsplash.com/photos/a-bridge-over-a-river-surrounded-by-snow-covered-trees-jn05Wc28jbI) | [Rui Hao Lim](https://unsplash.com/@ruii_hao) |
| くらしのガイド（kurashi.html） | [雪の町道と電線](https://unsplash.com/photos/a-snow-covered-street-with-power-lines-and-houses-cGcctSpvY9U) | [Gaku Suyama](https://unsplash.com/@gakusuyama) |

写真の実際の場所は見返町とは関係ありません。キャプションはフィクションです。

## フォント

[BIZ UDPゴシック / BIZ UDP明朝](https://fonts.google.com/)（SIL Open Font License）を Google Fonts から読み込んでいます。
