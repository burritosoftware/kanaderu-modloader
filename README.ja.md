[English](README.md) | 日本語 | [한국어](README.ko.md) | [ไทย](README.th.md)

# Kanaderu Modloader + ADOFAI Importer Mod

> [!WARNING]
> この言語向けのREADMEとModの表示はAIで翻訳しています。誤りがある可能性があります。

[Kanaderu](https://sbcg.succi-brand.com/games/kanaderu/) 向けの、かなり勢いで作ったModloaderです。A Dance of Fire and Ice の譜面インポーターが入っているので、このゲームでADOFAIの譜面を遊べます。

> [!WARNING]
> ゲーム自体がバイブコーディングなので、このModloaderもバイブコーディングです。かなり手放しな書き方で、自分が望む品質ではありませんが、動きます。  
> よくできたリズムゲームを探しているなら、[A Dance of Fire and Ice か Rhythm Doctor](https://7thbe.at/) を見てください。どちらもとても良く、バイブコーディングではありません！

## インストール

1. デスクトップやAndroidではViolentmonkey、iOSではUserscripts/wBlock Scriptsを入れます。
2. [`kanaderu-modloader.min.user.js`](https://raw.githubusercontent.com/burritosoftware/kanaderu-modloader/refs/heads/master/kanaderu-modloader.min.user.js)（推奨、容量が小さい）または [`kanaderu-modloader.user.js`](https://raw.githubusercontent.com/burritosoftware/kanaderu-modloader/refs/heads/master/kanaderu-modloader.user.js)（コードを確認できる）を追加します。
3. https://sbcg.succi-brand.com/kanaderu/ か、ゲームのiframe URL https://sbcg.succi-brand.com/games/kanaderu/ を直接開きます。

**ADOFAI** ボタンで .adofai の譜面と曲（.ogg または .wav）を読み込みます。すると曲モードのリストの一番上に出ます。ADOFAIの譜面は https://tuforums.com/levels で探せます。利用するときは、アーティストの利用方針を守ってください。

No Fail、Autoplay、コンボ表示、効果音ミュート、スクラバー、スクロール速度などのQOL設定は、隣の **QOL** ボタンにあります。コンボ表示は最初からオンで、QOL設定は保存されます。No Fail、Autoplay、スクラバー、スクロール速度はカスタム譜面のときだけ動き、本編でのチートを防ぎます。

Userscriptマネージャのメニューから、ADOFAIインポーター、QOL、追加のModを有効・無効にできます。一部のコアModはModloaderの動作に必要なので、無効にできません。

## カスタムMod

Modは、Userscriptに焼き込むか、別のUserscriptとして入れるかのどちらでも導入できます。カスタムModは、開発しやすいフックとUIのAPIを使えます。このリポジトリをコーディングエージェントに見せて、このModloaderと、そのフックAPIおよびUI APIに対応したKanaderuのModを作ってもらうこともできます。

### 外部Mod（推奨）
Modオブジェクトは、`window.__kanaderu.register(mod)` を呼ぶ別のUserscriptとしても配布できます。

### 焼き込みMod
カスタムModは `mods/` フォルダに置けます。各 `mods/<id>/index.ts` が `const mod` をexportします。そのあと `npm run build` で、そのModを含む新しい最小化版と非最小化版のUserscriptを作ります。

> [!TIP]
> コアMod自体も焼き込みModで、`src/coremods/` にあります。Mod作りの参考として、ADOFAIインポーターは `src/coremods/adofai/`、カスタム譜面の曲ローダーは `src/coremods/custom/`、QOL Modは `src/coremods/qol/` にあります。

## ビルド

```bash
npm install # install build dependencies
npm run build
npm test # run tests
```

- Kanaderuのサイト更新のあとは、[`AGENTS.md`](AGENTS.md) に、対応できるコーディングエージェントが変更を直すための説明があります。
- `src/` 以下のTypeScriptを編集します。Modloaderは `src/modloader/`、`src/hooking/`、`src/ui/` にあります。

`npm run build` は、ローダーとコアMod、焼き込んだModを含む [`kanaderu-modloader.min.user.js`](kanaderu-modloader.min.user.js) と [`kanaderu-modloader.user.js`](kanaderu-modloader.user.js) の両方を書き出します。マネージャでは最小化版を使ってください。非最小化版はコード確認用です。
