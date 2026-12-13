# shuu-mokugyo-game

## Team犬小屋豆柴工房の起動ロゴ

全作品で、タイトルの直前に[工房共通の起動ロゴ](docs/studio-opening.md)を1回再生する。新作でも最初のプレイ可能な版から組み込む。

Web版では `nushi-tsuri/studio-logo.js` と同じ場所に `assets/studio-shu.webp` を置き、起動チェックの完了後に `InugoyaStudio.play({title: タイトル要素})` を呼ぶ。効果音を使う場合は `onBark` に作品の消音・音量設定に従う関数を渡す。内部の画面遷移やセーブ切替では呼ばない。
