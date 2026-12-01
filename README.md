# 見返町ホームページ

架空の町「見返町（みかえりまち）」の町役場ホームページです。個人創作のARGの「表側」として作っています。

このサイトはフィクションです。実在の自治体・団体・人物とは関係ありません。

## 構成

静的なHTML / CSS / JavaScript だけで動きます（ビルド不要）。GitHub Pages の main ブランチ / ルートから公開しています。

| 場所 | 内容 |
|---|---|
| `index.html` | トップページ（緊急情報、新着情報、注目情報、ライフイベント） |
| `kurashi/` `kosodate/` `kenko/` `bousai/` `sangyo/` `chosei/` | 分野ごとのページ |
| `shinchaku.html` `search.html` `sitemap.html` `access.html` ほか | 共通ページ |
| `css/style.css` | 見た目（文字サイズ・背景色の切り替えを含む） |
| `js/main.js` `js/search-index.js` | 文字サイズ・背景色、サイト内検索、アンケート |

文字サイズと背景色の設定は、閲覧しているブラウザの localStorage に保存されます。

以前の「くらし相談窓口」版は `soudan-v1` ブランチに残しています。

## 画像

風景の写真は [Unsplash](https://unsplash.com/) のものを使っています。[Unsplash License](https://unsplash.com/license) で、商用利用可・クレジット表記は任意です（ここでは明記しています）。トップと観光の2枚は Unsplash の配信サーバー（images.unsplash.com）から直接読み込み、ほかは `img/photo/` に置いています。

| 使っている場所 | 写真 | 撮影者 |
|---|---|---|
| トップ（index.html） | [雪の川にかかる橋](https://unsplash.com/photos/a-bridge-over-a-river-surrounded-by-snow-covered-trees-jn05Wc28jbI) | [Rui Hao Lim](https://unsplash.com/@ruii_hao) |
| 観光・見どころ（sangyo/kanko.html） | [雪の町道と電線](https://unsplash.com/photos/a-snow-covered-street-with-power-lines-and-houses-cGcctSpvY9U) | [Gaku Suyama](https://unsplash.com/@gakusuyama) |
| 移住・定住のご案内（img/photo/sato.jpg） | [山あいの集落](https://unsplash.com/photos/a-rural-japanese-village-nestled-in-a-lush-green-valley-UBs_KApRtgY) | [Sebastian S](https://unsplash.com/@izeberg) |
| おかえり祭り（img/photo/chochin.jpg） | [夜のちょうちん](https://unsplash.com/photos/row-of-glowing-paper-lanterns-at-night-bdvfaK-Q9a0) | [Red Shuheart](https://unsplash.com/@mirrors_are_more_fun) |
| 町のなりたち（img/photo/jizo.jpg） | [赤い頭巾のお地蔵さま](https://unsplash.com/photos/statues-with-hats-s3Gj7z01HU8) | [R Onita](https://unsplash.com/@ryoma_onita) |
| 和室（img/photo/washitsu.jpg） | [障子の和室](https://unsplash.com/photos/traditional-japanese-room-with-shoji-screens-and-open-window-L39Q2rM9kdo) | [5010](https://unsplash.com/@isoten) |

人物の顔写真（`img/faces/`）は、AIで生成した実在しない人物の写真です。[Generated.Photos](https://generated.photos/) の無料利用の条件（個人・非商用、クレジットのリンク表記）で使っており、使っているページに「Photos by Generated.Photos」のリンクを入れています。商用で使う場合は有料プランなど別の扱いが必要です。

写真の実際の場所は見返町とは関係ありません。キャプションはフィクションです。町章はこのサイトのために描いたものです。

## フォント

[BIZ UDPゴシック](https://fonts.google.com/specimen/BIZ+UDPGothic)（SIL Open Font License）を Google Fonts から読み込んでいます。

## 制作メモ

一部のページ（`chiiki/`）の本文は暗号化してあり、ゲームの中で見つけた言葉をサイト内検索に入れたときだけブラウザの中で読めるようになります。鍵は入力を正規化した文字列から PBKDF2（SHA-256）で作り、AES-GCM で復号しています。答えはここには書きません。

照会の結果はそのブラウザの localStorage にだけ残ります。サーバーへは何も送りません。
