// ==UserScript==
// @name         Kanaderu Modloader
// @namespace    kanaderu-modloader
// @version      2.0.0
// @description  Modloader for Kanaderu. Bundled: ADOFAI Importer and QOL mods
// @downloadURL  https://raw.githubusercontent.com/burritosoftware/kanaderu-modloader/refs/heads/master/kanaderu-modloader.user.js
// @updateURL    https://raw.githubusercontent.com/burritosoftware/kanaderu-modloader/refs/heads/master/kanaderu-modloader.user.js
// @match        https://sbcg.succi-brand.com/games/kanaderu/*
// @match        https://sbcg.succi-brand.com/kanaderu/*
// @run-at       document-idle
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        unsafeWindow
// ==/UserScript==
"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

  // src/hooking/dom.ts
  var GAME_DOM = {
    scoreLabel: "scl",
    songBox: "sgb",
    songList: "sgl",
    songDifficulty: "sgs",
    songButtonClass: "sg",
    pauseDialog: "ask",
    endlessSwitch: "edl",
    titleMenu: "menu",
    footer: ".foot",
    parentFrame: "#frame iframe, iframe[src*='kanaderu']"
  };

  // src/i18n/lang.ts
  var LANGS = /* @__PURE__ */ new Set(["ja", "en", "ko", "th"]);
  function isLang(value) {
    return typeof value === "string" && LANGS.has(value);
  }
  __name(isLang, "isLang");
  function normalizeLang(value) {
    const raw = String(value || "ja").toLowerCase();
    if (raw.startsWith("ja")) return "ja";
    if (raw.startsWith("ko")) return "ko";
    if (raw.startsWith("th")) return "th";
    return "en";
  }
  __name(normalizeLang, "normalizeLang");
  function resolveLang(source) {
    if (isLang(source.live)) return source.live;
    const picked = source.query || source.stored || source.navigator || "ja";
    return normalizeLang(picked);
  }
  __name(resolveLang, "resolveLang");
  function readStoredLang(win) {
    try {
      return win.localStorage.getItem("sbcg-lang") || "";
    } catch {
      return "";
    }
  }
  __name(readStoredLang, "readStoredLang");
  function readQueryLang(win) {
    try {
      return new URLSearchParams(win.location.search).get("lang") || "";
    } catch {
      return "";
    }
  }
  __name(readQueryLang, "readQueryLang");
  function readLiveLang(win) {
    try {
      const value = win.LANG;
      return typeof value === "string" ? value : "";
    } catch {
      return "";
    }
  }
  __name(readLiveLang, "readLiveLang");
  function detectLang(win = window, live) {
    return resolveLang({
      live: live || readLiveLang(win),
      query: readQueryLang(win),
      stored: readStoredLang(win),
      navigator: win.navigator && win.navigator.language
    });
  }
  __name(detectLang, "detectLang");

  // src/i18n/strings.ts
  var STRINGS = {
    "Enabled": {
      ja: "\u6709\u52B9",
      ko: "\uCF1C\uC9D0",
      th: "\u0E40\u0E1B\u0E34\u0E14\u0E43\u0E0A\u0E49"
    },
    "Disabled": {
      ja: "\u7121\u52B9",
      ko: "\uAEBC\uC9D0",
      th: "\u0E1B\u0E34\u0E14\u0E43\u0E0A\u0E49"
    },
    " (required)": {
      ja: "\uFF08\u5FC5\u9808\uFF09",
      ko: " (\uD544\uC218)",
      th: " (\u0E08\u0E33\u0E40\u0E1B\u0E47\u0E19)"
    },
    "{count} mod enabled": {
      ja: "{count}\u500B\u306EMod\u304C\u6709\u52B9",
      ko: "{count}\uAC1C \uBAA8\uB4DC \uC0AC\uC6A9 \uC911",
      th: "\u0E40\u0E1B\u0E34\u0E14\u0E43\u0E0A\u0E49 {count} \u0E21\u0E47\u0E2D\u0E14"
    },
    "{count} mods enabled": {
      ja: "{count}\u500B\u306EMod\u304C\u6709\u52B9",
      ko: "{count}\uAC1C \uBAA8\uB4DC \uC0AC\uC6A9 \uC911",
      th: "\u0E40\u0E1B\u0E34\u0E14\u0E43\u0E0A\u0E49 {count} \u0E21\u0E47\u0E2D\u0E14"
    },
    "Click a mod to enable/disable": {
      ja: "Mod\u3092\u30AF\u30EA\u30C3\u30AF\u3057\u3066\u6709\u52B9/\u7121\u52B9",
      ko: "\uBAA8\uB4DC\uB97C \uD074\uB9AD\uD574 \uCF1C\uAC70\uB098 \uB044\uAE30",
      th: "\u0E04\u0E25\u0E34\u0E01\u0E21\u0E47\u0E2D\u0E14\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E40\u0E1B\u0E34\u0E14\u0E2B\u0E23\u0E37\u0E2D\u0E1B\u0E34\u0E14"
    },
    "Mods:": {
      ja: "Mod:",
      ko: "\uBAA8\uB4DC:",
      th: "\u0E21\u0E47\u0E2D\u0E14:"
    },
    "Core mods:": {
      ja: "\u30B3\u30A2Mod:",
      ko: "\uCF54\uC5B4 \uBAA8\uB4DC:",
      th: "\u0E21\u0E47\u0E2D\u0E14\u0E2B\u0E25\u0E31\u0E01:"
    },
    "Version label": {
      ja: "\u30D0\u30FC\u30B8\u30E7\u30F3\u8868\u793A",
      ko: "\uBC84\uC804 \uD45C\uC2DC",
      th: "\u0E1B\u0E49\u0E32\u0E22\u0E40\u0E27\u0E2D\u0E23\u0E4C\u0E0A\u0E31\u0E19"
    },
    "ADOFAI Importer": {
      ja: "ADOFAI\u30A4\u30F3\u30DD\u30FC\u30BF\u30FC",
      ko: "ADOFAI \uAC00\uC838\uC624\uAE30",
      th: "\u0E15\u0E31\u0E27\u0E19\u0E33\u0E40\u0E02\u0E49\u0E32 ADOFAI"
    },
    "Custom charts": {
      ja: "\u30AB\u30B9\u30BF\u30E0\u8B5C\u9762",
      ko: "\uCEE4\uC2A4\uD140 \uCC44\uBCF4",
      th: "\u0E0A\u0E32\u0E23\u0E4C\u0E15\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E40\u0E2D\u0E07"
    },
    "QOL": {
      ja: "QOL",
      ko: "QOL",
      th: "QOL"
    },
    "ADOFAI chart": {
      ja: "ADOFAI\u8B5C\u9762",
      ko: "ADOFAI \uCC44\uBCF4",
      th: "\u0E0A\u0E32\u0E23\u0E4C\u0E15 ADOFAI"
    },
    "Load level": {
      ja: "\u8B5C\u9762\u3092\u8AAD\u307F\u8FBC\u3080",
      ko: "\uB808\uBCA8 \uBD88\uB7EC\uC624\uAE30",
      th: "\u0E42\u0E2B\u0E25\u0E14\u0E40\u0E25\u0E40\u0E27\u0E25"
    },
    "Load song": {
      ja: "\u66F2\u3092\u8AAD\u307F\u8FBC\u3080",
      ko: "\uACE1 \uBD88\uB7EC\uC624\uAE30",
      th: "\u0E42\u0E2B\u0E25\u0E14\u0E40\u0E1E\u0E25\u0E07"
    },
    "Clear chart": {
      ja: "\u8B5C\u9762\u3092\u6D88\u3059",
      ko: "\uCC44\uBCF4 \uC9C0\uC6B0\uAE30",
      th: "\u0E25\u0E49\u0E32\u0E07\u0E0A\u0E32\u0E23\u0E4C\u0E15"
    },
    "Close": {
      ja: "\u9589\u3058\u308B",
      ko: "\uB2EB\uAE30",
      th: "\u0E1B\u0E34\u0E14"
    },
    "Load a chart, then pick it from the Song mode list.": {
      ja: "\u8B5C\u9762\u3092\u8AAD\u307F\u8FBC\u3093\u3067\u304B\u3089\u3001\u66F2\u30E2\u30FC\u30C9\u306E\u30EA\u30B9\u30C8\u3067\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002",
      ko: "\uCC44\uBCF4\uB97C \uBD88\uB7EC\uC628 \uB4A4 \uACE1 \uBAA8\uB4DC \uBAA9\uB85D\uC5D0\uC11C \uACE0\uB974\uC138\uC694.",
      th: "\u0E42\u0E2B\u0E25\u0E14\u0E0A\u0E32\u0E23\u0E4C\u0E15 \u0E41\u0E25\u0E49\u0E27\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E42\u0E2B\u0E21\u0E14\u0E40\u0E1E\u0E25\u0E07"
    },
    "Untitled": {
      ja: "\u7121\u984C",
      ko: "\uC81C\uBAA9 \uC5C6\uC74C",
      th: "\u0E44\u0E21\u0E48\u0E21\u0E35\u0E0A\u0E37\u0E48\u0E2D"
    },
    "no song yet": {
      ja: "\u66F2\u304C\u307E\u3060\u3042\u308A\u307E\u305B\u3093",
      ko: "\uC544\uC9C1 \uACE1\uC774 \uC5C6\uC2B5\uB2C8\uB2E4",
      th: "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E40\u0E1E\u0E25\u0E07"
    },
    "{title}\n{count} notes, {holds} holds\nSong: {song}\nChoose this chart at the top of the Song mode list.": {
      ja: "{title}\n\u30CE\u30FC\u30C4 {count}\u3001\u30DB\u30FC\u30EB\u30C9 {holds}\n\u66F2: {song}\n\u3053\u306E\u8B5C\u9762\u306F\u66F2\u30E2\u30FC\u30C9\u306E\u30EA\u30B9\u30C8\u306E\u4E00\u756A\u4E0A\u304B\u3089\u9078\u3079\u307E\u3059\u3002",
      ko: "{title}\n\uB178\uD2B8 {count}\uAC1C, \uD640\uB4DC {holds}\uAC1C\n\uACE1: {song}\n\uC774 \uCC44\uBCF4\uB294 \uACE1 \uBAA8\uB4DC \uBAA9\uB85D \uB9E8 \uC704\uC5D0\uC11C \uACE0\uB97C \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
      th: "{title}\n\u0E42\u0E19\u0E49\u0E15 {count} \u0E15\u0E31\u0E27 \u0E42\u0E2E\u0E25\u0E14\u0E4C {holds} \u0E15\u0E31\u0E27\n\u0E40\u0E1E\u0E25\u0E07: {song}\n\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E0A\u0E32\u0E23\u0E4C\u0E15\u0E19\u0E35\u0E49\u0E44\u0E14\u0E49\u0E17\u0E35\u0E48\u0E14\u0E49\u0E32\u0E19\u0E1A\u0E19\u0E02\u0E2D\u0E07\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E42\u0E2B\u0E21\u0E14\u0E40\u0E1E\u0E25\u0E07"
    },
    "Could not restore the saved chart.": {
      ja: "\u4FDD\u5B58\u3057\u305F\u8B5C\u9762\u3092\u5FA9\u5143\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
      ko: "\uC800\uC7A5\uD55C \uCC44\uBCF4\uB97C \uBCF5\uC6D0\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.",
      th: "\u0E01\u0E39\u0E49\u0E04\u0E37\u0E19\u0E0A\u0E32\u0E23\u0E4C\u0E15\u0E17\u0E35\u0E48\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E27\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08"
    },
    "Reading {name}\u2026": {
      ja: "{name}\u3092\u8AAD\u307F\u8FBC\u3093\u3067\u3044\u307E\u3059\u2026",
      ko: "{name}\uC744(\uB97C) \uC77D\uB294 \uC911\u2026",
      th: "\u0E01\u0E33\u0E25\u0E31\u0E07\u0E2D\u0E48\u0E32\u0E19 {name}\u2026"
    },
    "Could not load level: {error}": {
      ja: "\u8B5C\u9762\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F: {error}",
      ko: "\uB808\uBCA8\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: {error}",
      th: "\u0E42\u0E2B\u0E25\u0E14\u0E40\u0E25\u0E40\u0E27\u0E25\u0E44\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08: {error}"
    },
    "Could not decode song: {error}": {
      ja: "\u66F2\u3092\u30C7\u30B3\u30FC\u30C9\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F: {error}",
      ko: "\uACE1\uC744 \uB514\uCF54\uB4DC\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4: {error}",
      th: "\u0E16\u0E2D\u0E14\u0E23\u0E2B\u0E31\u0E2A\u0E40\u0E1E\u0E25\u0E07\u0E44\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08: {error}"
    },
    "Chart cleared. Vanilla Kanaderu is active.": {
      ja: "\u8B5C\u9762\u3092\u6D88\u3057\u307E\u3057\u305F\u3002\u901A\u5E38\u306E\u304B\u306A\u3067\u308B\u306B\u623B\u308A\u307E\u3057\u305F\u3002",
      ko: "\uCC44\uBCF4\uB97C \uC9C0\uC6E0\uC2B5\uB2C8\uB2E4. \uAE30\uBCF8 \uCE74\uB098\uB370\uB8E8\uB85C \uB3CC\uC544\uAC11\uB2C8\uB2E4.",
      th: "\u0E25\u0E49\u0E32\u0E07\u0E0A\u0E32\u0E23\u0E4C\u0E15\u0E41\u0E25\u0E49\u0E27 \u0E01\u0E25\u0E31\u0E1A\u0E44\u0E1B\u0E43\u0E0A\u0E49 Kanaderu \u0E1B\u0E01\u0E15\u0E34"
    },
    "This browser cannot unzip deflated level archives": {
      ja: "\u3053\u306E\u30D6\u30E9\u30A6\u30B6\u306F\u5727\u7E2E\u3055\u308C\u305F\u8B5C\u9762\u30A2\u30FC\u30AB\u30A4\u30D6\u3092\u5C55\u958B\u3067\u304D\u307E\u305B\u3093",
      ko: "\uC774 \uBE0C\uB77C\uC6B0\uC800\uB294 \uC555\uCD95\uB41C \uB808\uBCA8 \uD30C\uC77C\uC744 \uD480 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4",
      th: "\u0E40\u0E1A\u0E23\u0E32\u0E27\u0E4C\u0E40\u0E0B\u0E2D\u0E23\u0E4C\u0E19\u0E35\u0E49\u0E41\u0E15\u0E01\u0E44\u0E1F\u0E25\u0E4C\u0E40\u0E25\u0E40\u0E27\u0E25\u0E17\u0E35\u0E48\u0E1A\u0E35\u0E1A\u0E2D\u0E31\u0E14\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49"
    },
    "Not a zip file": {
      ja: "zip\u30D5\u30A1\u30A4\u30EB\u3067\u306F\u3042\u308A\u307E\u305B\u3093",
      ko: "zip \uD30C\uC77C\uC774 \uC544\uB2D9\uB2C8\uB2E4",
      th: "\u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E44\u0E1F\u0E25\u0E4C zip"
    },
    "Bad zip directory": {
      ja: "zip\u306E\u76EE\u6B21\u304C\u58CA\u308C\u3066\u3044\u307E\u3059",
      ko: "zip \uBAA9\uB85D\uC774 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4",
      th: "\u0E2A\u0E32\u0E23\u0E1A\u0E31\u0E0D zip \u0E40\u0E2A\u0E35\u0E22\u0E2B\u0E32\u0E22"
    },
    "Unsupported zip compression": {
      ja: "\u5BFE\u5FDC\u3057\u3066\u3044\u306A\u3044zip\u5727\u7E2E\u3067\u3059",
      ko: "\uC9C0\uC6D0\uD558\uC9C0 \uC54A\uB294 zip \uC555\uCD95\uC785\uB2C8\uB2E4",
      th: "\u0E44\u0E21\u0E48\u0E23\u0E2D\u0E07\u0E23\u0E31\u0E1A\u0E01\u0E32\u0E23\u0E1A\u0E35\u0E1A\u0E2D\u0E31\u0E14 zip \u0E19\u0E35\u0E49"
    },
    "Zip has no .adofai file": {
      ja: "zip\u306B.adofai\u30D5\u30A1\u30A4\u30EB\u304C\u3042\u308A\u307E\u305B\u3093",
      ko: "zip\uC5D0 .adofai \uD30C\uC77C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4",
      th: "\u0E43\u0E19 zip \u0E44\u0E21\u0E48\u0E21\u0E35\u0E44\u0E1F\u0E25\u0E4C .adofai"
    },
    "Level has no angleData or pathData": {
      ja: "\u8B5C\u9762\u306BangleData\u3082pathData\u3082\u3042\u308A\u307E\u305B\u3093",
      ko: "\uB808\uBCA8\uC5D0 angleData \uB610\uB294 pathData\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4",
      th: "\u0E40\u0E25\u0E40\u0E27\u0E25\u0E44\u0E21\u0E48\u0E21\u0E35 angleData \u0E2B\u0E23\u0E37\u0E2D pathData"
    },
    "ADOFAI Chart": {
      ja: "ADOFAI\u8B5C\u9762",
      ko: "ADOFAI \uCC44\uBCF4",
      th: "\u0E0A\u0E32\u0E23\u0E4C\u0E15 ADOFAI"
    },
    "Load in the ADOFAI menu": {
      ja: "ADOFAI\u30E1\u30CB\u30E5\u30FC\u3067\u8AAD\u307F\u8FBC\u3093\u3067\u304F\u3060\u3055\u3044",
      ko: "ADOFAI \uBA54\uB274\uC5D0\uC11C \uBD88\uB7EC\uC624\uC138\uC694",
      th: "\u0E42\u0E2B\u0E25\u0E14\u0E08\u0E32\u0E01\u0E40\u0E21\u0E19\u0E39 ADOFAI"
    },
    "Custom": {
      ja: "\u30AB\u30B9\u30BF\u30E0",
      ko: "\uCEE4\uC2A4\uD140",
      th: "\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E40\u0E2D\u0E07"
    },
    "Load an ADOFAI chart, then choose it from the song list.": {
      ja: "ADOFAI\u8B5C\u9762\u3092\u8AAD\u307F\u8FBC\u3093\u3067\u304B\u3089\u3001\u66F2\u30EA\u30B9\u30C8\u3067\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002",
      ko: "ADOFAI \uCC44\uBCF4\uB97C \uBD88\uB7EC\uC628 \uB4A4 \uACE1 \uBAA9\uB85D\uC5D0\uC11C \uACE0\uB974\uC138\uC694.",
      th: "\u0E42\u0E2B\u0E25\u0E14\u0E0A\u0E32\u0E23\u0E4C\u0E15 ADOFAI \u0E41\u0E25\u0E49\u0E27\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E08\u0E32\u0E01\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E40\u0E1E\u0E25\u0E07"
    },
    "No Fail (custom only)": {
      ja: "No Fail\uFF08\u30B2\u30FC\u30E0\u30AA\u30FC\u30D0\u30FC\u306A\u3057\u3001\u30AB\u30B9\u30BF\u30E0\u306E\u307F\uFF09",
      ko: "No Fail (\uC2E4\uD328 \uBC29\uC9C0, \uCEE4\uC2A4\uD140\uB9CC)",
      th: "No Fail (\u0E40\u0E25\u0E48\u0E19\u0E15\u0E48\u0E2D\u0E41\u0E21\u0E49\u0E1E\u0E25\u0E32\u0E14, \u0E40\u0E09\u0E1E\u0E32\u0E30\u0E0A\u0E32\u0E23\u0E4C\u0E15\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E40\u0E2D\u0E07)"
    },
    "Score ({features} used)": {
      ja: "\u5F97\u70B9\uFF08{features}\u4F7F\u7528\uFF09",
      ko: "\uC810\uC218 ({features} \uC0AC\uC6A9)",
      th: "\u0E04\u0E30\u0E41\u0E19\u0E19 (\u0E43\u0E0A\u0E49 {features})"
    },
    "Score (No Fail used)": {
      ja: "\u5F97\u70B9\uFF08No Fail\u4F7F\u7528\uFF09",
      ko: "\uC810\uC218 (No Fail \uC0AC\uC6A9)",
      th: "\u0E04\u0E30\u0E41\u0E19\u0E19 (\u0E43\u0E0A\u0E49 No Fail)"
    },
    "Score (Autoplay & No Fail used)": {
      ja: "\u5F97\u70B9\uFF08Autoplay & No Fail\u4F7F\u7528\uFF09",
      ko: "\uC810\uC218 (Autoplay & No Fail \uC0AC\uC6A9)",
      th: "\u0E04\u0E30\u0E41\u0E19\u0E19 (\u0E43\u0E0A\u0E49 Autoplay & No Fail)"
    },
    "Score (Autoplay used)": {
      ja: "\u5F97\u70B9\uFF08Autoplay\u4F7F\u7528\uFF09",
      ko: "\uC810\uC218 (Autoplay \uC0AC\uC6A9)",
      th: "\u0E04\u0E30\u0E41\u0E19\u0E19 (\u0E43\u0E0A\u0E49 Autoplay)"
    },
    "Autoplay (custom only)": {
      ja: "Autoplay\uFF08\u81EA\u52D5\u30D7\u30EC\u30A4\u3001\u30AB\u30B9\u30BF\u30E0\u306E\u307F\uFF09",
      ko: "Autoplay (\uC790\uB3D9 \uD50C\uB808\uC774, \uCEE4\uC2A4\uD140\uB9CC)",
      th: "Autoplay (\u0E40\u0E25\u0E48\u0E19\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34, \u0E40\u0E09\u0E1E\u0E32\u0E30\u0E0A\u0E32\u0E23\u0E4C\u0E15\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E40\u0E2D\u0E07)"
    },
    "Combo counter": {
      ja: "\u30B3\u30F3\u30DC\u8868\u793A",
      ko: "\uCF64\uBCF4 \uD45C\uC2DC",
      th: "\u0E15\u0E31\u0E27\u0E19\u0E31\u0E1A\u0E04\u0E2D\u0E21\u0E42\u0E1A"
    },
    "Nail sounds": {
      ja: "\u91D8\u306E\u97F3",
      ko: "\uBABB \uC18C\uB9AC",
      th: "\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E15\u0E30\u0E1B\u0E39"
    },
    "Hammer sounds": {
      ja: "\u30CF\u30F3\u30DE\u30FC\u306E\u97F3",
      ko: "\uB9DD\uCE58 \uC18C\uB9AC",
      th: "\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E04\u0E49\u0E2D\u0E19"
    },
    "Background sounds": {
      ja: "\u80CC\u666F\u306E\u97F3",
      ko: "\uBC30\uACBD \uC18C\uB9AC",
      th: "\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E1E\u0E37\u0E49\u0E19\u0E2B\u0E25\u0E31\u0E07"
    },
    "Mute all SFX": {
      ja: "\u52B9\u679C\u97F3\u3092\u3059\u3079\u3066\u30DF\u30E5\u30FC\u30C8",
      ko: "\uD6A8\uACFC\uC74C \uBAA8\uB450 \uB044\uAE30",
      th: "\u0E1B\u0E34\u0E14\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E40\u0E2D\u0E1F\u0E40\u0E1F\u0E01\u0E15\u0E4C\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14"
    },
    "Unmute all SFX": {
      ja: "\u52B9\u679C\u97F3\u306E\u30DF\u30E5\u30FC\u30C8\u3092\u89E3\u9664",
      ko: "\uD6A8\uACFC\uC74C \uB2E4\uC2DC \uCF1C\uAE30",
      th: "\u0E40\u0E1B\u0E34\u0E14\u0E40\u0E2A\u0E35\u0E22\u0E07\u0E40\u0E2D\u0E1F\u0E40\u0E1F\u0E01\u0E15\u0E4C\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14"
    },
    "Scrubber (custom only)": {
      ja: "Scrubber\uFF08\u518D\u751F\u4F4D\u7F6E\u306E\u8ABF\u6574\u3001\u30AB\u30B9\u30BF\u30E0\u306E\u307F\uFF09",
      ko: "Scrubber (\uC7AC\uC0DD \uC704\uCE58 \uC870\uC808, \uCEE4\uC2A4\uD140\uB9CC)",
      th: "Scrubber (\u0E40\u0E25\u0E37\u0E48\u0E2D\u0E19\u0E15\u0E33\u0E41\u0E2B\u0E19\u0E48\u0E07\u0E40\u0E1E\u0E25\u0E07, \u0E40\u0E09\u0E1E\u0E32\u0E30\u0E0A\u0E32\u0E23\u0E4C\u0E15\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E40\u0E2D\u0E07)"
    },
    "Song (custom only)": {
      ja: "\u66F2\uFF08\u30AB\u30B9\u30BF\u30E0\u306E\u307F\uFF09",
      ko: "\uACE1 (\uCEE4\uC2A4\uD140\uB9CC)",
      th: "\u0E40\u0E1E\u0E25\u0E07 (\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E0A\u0E32\u0E23\u0E4C\u0E15\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E40\u0E2D\u0E07)"
    },
    "Scroll speed (custom only)": {
      ja: "Scroll speed\uFF08\u30B9\u30AF\u30ED\u30FC\u30EB\u901F\u5EA6\u3001\u30AB\u30B9\u30BF\u30E0\u306E\u307F\uFF09",
      ko: "Scroll speed (\uC2A4\uD06C\uB864 \uC18D\uB3C4, \uCEE4\uC2A4\uD140\uB9CC)",
      th: "Scroll speed (\u0E04\u0E27\u0E32\u0E21\u0E40\u0E23\u0E47\u0E27\u0E01\u0E32\u0E23\u0E40\u0E25\u0E37\u0E48\u0E2D\u0E19, \u0E40\u0E09\u0E1E\u0E32\u0E30\u0E0A\u0E32\u0E23\u0E4C\u0E15\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E40\u0E2D\u0E07)"
    }
  };
  function lookup(text, lang2) {
    if (lang2 === "en") return text;
    return STRINGS[text]?.[lang2] || text;
  }
  __name(lookup, "lookup");

  // src/i18n/index.ts
  var liveReader = null;
  function lang(win = window) {
    let live = null;
    try {
      live = liveReader ? liveReader() : null;
    } catch {
      live = null;
    }
    return detectLang(win, live);
  }
  __name(lang, "lang");
  function interpolate(text, vars) {
    if (!vars) return text;
    return text.replace(/\{(\w+)\}/g, (match, key) => {
      return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match;
    });
  }
  __name(interpolate, "interpolate");
  function fromMap(map, current) {
    if (current === "en") return map.en;
    const translated = map[current];
    return translated || map.en;
  }
  __name(fromMap, "fromMap");
  function t(text, vars, win = window) {
    const current = lang(win);
    const raw = typeof text === "string" ? lookup(text, current) : fromMap(text, current);
    return interpolate(raw, vars);
  }
  __name(t, "t");

  // src/modloader/log.ts
  var PREFIX = "[Kanaderu]";
  var log = {
    info(...args) {
      console.info(PREFIX, ...args);
    },
    warn(...args) {
      console.warn(PREFIX, ...args);
    },
    error(...args) {
      console.error(PREFIX, ...args);
    }
  };

  // src/loader/index.ts
  var DISABLED_KEY = "kanaderu-disabled-mods";
  (function() {
    "use strict";
    const pageWin = typeof unsafeWindow !== "undefined" && unsafeWindow ? unsafeWindow : window;
    if (pageWin.__kanaderuModLoader || pageWin.__kanaderuAdoFaiLoader) {
      log.warn("Userscript already active on this page");
      return;
    }
    pageWin.__kanaderuModLoader = true;
    pageWin.__kanaderuAdoFaiLoader = true;
    function gmGetDisabled() {
      try {
        if (typeof GM_getValue === "function") {
          const value = GM_getValue(DISABLED_KEY, []);
          if (Array.isArray(value)) return value.filter((id) => typeof id === "string");
          if (typeof value === "string") {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : [];
          }
        }
      } catch (err) {
        log.warn("Could not read manager disabled-mod flags", err);
      }
      return [];
    }
    __name(gmGetDisabled, "gmGetDisabled");
    function gmSetDisabled(ids) {
      try {
        if (typeof GM_setValue === "function") GM_setValue(DISABLED_KEY, ids);
      } catch (err) {
        log.warn("Could not persist manager disabled-mod flags", err);
      }
    }
    __name(gmSetDisabled, "gmSetDisabled");
    function injectInto(doc, win) {
      win.__kanaderuDisabled = gmGetDisabled();
      const script = doc.createElement("script");
      script.textContent = `"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __name = (target, value2) => __defProp(target, "name", { value: value2, configurable: true });

  // src/hooking/dom.ts
  var GAME_DOM = {
    scoreLabel: "scl",
    songBox: "sgb",
    songList: "sgl",
    songDifficulty: "sgs",
    songButtonClass: "sg",
    pauseDialog: "ask",
    endlessSwitch: "edl",
    titleMenu: "menu",
    footer: ".foot",
    parentFrame: "#frame iframe, iframe[src*='kanaderu']"
  };

  // src/hooking/bindings.ts
  var SFX_KEYS = {
    nail: /^(t|k|g)\\d*$/,
    nailExact: /* @__PURE__ */ new Set(["tk", "gu", "pon", "pf"]),
    hammer: /* @__PURE__ */ new Set(["dent", "crack", "bent", "boom", "wood", "cb"])
  };
  function gameReady() {
    try {
      return !!window.__k && typeof tick === "function";
    } catch {
      return false;
    }
  }
  __name(gameReady, "gameReady");
  function debugApi() {
    return window.__k;
  }
  __name(debugApi, "debugApi");
  function gameHud() {
    try {
      if (typeof ui === "function") ui();
      else if (typeof window.ui === "function") window.ui();
    } catch {
    }
  }
  __name(gameHud, "gameHud");
  function markDebugUsed() {
    try {
      dbg.used = true;
    } catch {
    }
  }
  __name(markDebugUsed, "markDebugUsed");
  function getDebug() {
    try {
      return dbg;
    } catch {
      return void 0;
    }
  }
  __name(getDebug, "getDebug");
  function getMode() {
    try {
      return mode;
    } catch {
      return "title";
    }
  }
  __name(getMode, "getMode");
  function setMode(value2) {
    mode = value2;
  }
  __name(setMode, "setMode");
  function getNotes() {
    return notes;
  }
  __name(getNotes, "getNotes");
  function setNotes(value2) {
    notes = value2;
  }
  __name(setNotes, "setNotes");
  function getBoards() {
    return boards;
  }
  __name(getBoards, "getBoards");
  function setBoards(value2) {
    boards = value2;
  }
  __name(setBoards, "setBoards");
  function getNextB() {
    return nextB;
  }
  __name(getNextB, "getNextB");
  function setNextB(value2) {
    nextB = value2;
  }
  __name(setNextB, "setNextB");
  function getLines() {
    try {
      return lines;
    } catch {
      return null;
    }
  }
  __name(getLines, "getLines");
  function getHams() {
    return hams;
  }
  __name(getHams, "getHams");
  function getAc() {
    try {
      return ac;
    } catch {
      return null;
    }
  }
  __name(getAc, "getAc");
  function setT0(value2) {
    t0 = value2;
  }
  __name(setT0, "setT0");
  function setSimT(value2) {
    simT = value2;
  }
  __name(setSimT, "setSimT");
  function setClkA(value2) {
    clkA = value2;
  }
  __name(setClkA, "setClkA");
  function setClkP(value2) {
    clkP = value2;
  }
  __name(setClkP, "setClkP");
  function setLatV(value2) {
    latV = value2;
  }
  __name(setLatV, "setLatV");
  function getPz() {
    try {
      return pz;
    } catch {
      return null;
    }
  }
  __name(getPz, "getPz");
  function setPz(value2) {
    pz = value2;
  }
  __name(setPz, "setPz");
  function getMade() {
    return made;
  }
  __name(getMade, "getMade");
  function setMade(value2) {
    made = value2;
  }
  __name(setMade, "setMade");
  function getTm() {
    try {
      return tm;
    } catch {
      return 0;
    }
  }
  __name(getTm, "getTm");
  function setPopAt(value2) {
    popAt = value2;
  }
  __name(setPopAt, "setPopAt");
  function setCur(value2) {
    cur = value2;
  }
  __name(setCur, "setCur");
  function getStreak() {
    try {
      return typeof streak === "number" ? streak : 0;
    } catch {
      return 0;
    }
  }
  __name(getStreak, "getStreak");
  function stockSongActive() {
    try {
      return typeof SONG !== "undefined" && !!SONG;
    } catch {
      return false;
    }
  }
  __name(stockSongActive, "stockSongActive");
  function getSong() {
    try {
      return SONG;
    } catch {
      return null;
    }
  }
  __name(getSong, "getSong");
  function setSong(value2) {
    SONG = value2;
  }
  __name(setSong, "setSong");
  function addSongClass() {
    try {
      document.body.classList.add("song");
    } catch {
    }
  }
  __name(addSongClass, "addSongClass");
  function setFresh(value2) {
    try {
      fresh = value2;
    } catch {
    }
  }
  __name(setFresh, "setFresh");
  function setSongLast(value2) {
    try {
      songLast = value2;
    } catch {
    }
  }
  __name(setSongLast, "setSongLast");
  function hideSongBox() {
    try {
      const box = document.getElementById("sgb");
      if (box) box.hidden = true;
    } catch {
    }
  }
  __name(hideSongBox, "hideSongBox");
  function clearStockSong() {
    try {
      SONG = null;
    } catch {
    }
    try {
      document.body.classList.remove("song");
    } catch {
    }
  }
  __name(clearStockSong, "clearStockSong");
  function getSongH() {
    try {
      return typeof songH === "number" ? songH : 0;
    } catch {
      return 0;
    }
  }
  __name(getSongH, "getSongH");
  function hideSongRanking() {
    try {
      if (typeof songRk === "function") songRk(0);
    } catch {
    }
  }
  __name(hideSongRanking, "hideSongRanking");
  function getBusMus() {
    try {
      return busMus;
    } catch {
      return void 0;
    }
  }
  __name(getBusMus, "getBusMus");
  function calibrationActive() {
    try {
      return typeof cal !== "undefined" && !!cal;
    } catch {
      return false;
    }
  }
  __name(calibrationActive, "calibrationActive");
  function getPic() {
    try {
      return pic;
    } catch {
      return void 0;
    }
  }
  __name(getPic, "getPic");
  function getSpb() {
    return SPB;
  }
  __name(getSpb, "getSpb");
  function getMd() {
    return MD;
  }
  __name(getMd, "getMd");
  function getBb() {
    return BB;
  }
  __name(getBb, "getBb");
  function lastPicture() {
    try {
      if (typeof LASTP === "number") return LASTP;
      if (typeof TOP === "number") return TOP;
    } catch {
    }
    return void 0;
  }
  __name(lastPicture, "lastPicture");
  function three() {
    return THREE;
  }
  __name(three, "three");
  function getNailG() {
    return nailG;
  }
  __name(getNailG, "getNailG");
  function getNt() {
    return NT;
  }
  __name(getNt, "getNt");
  function getMn() {
    return MN;
  }
  __name(getMn, "getMn");
  function getMh() {
    return MH;
  }
  __name(getMh, "getMh");
  function getOldN() {
    return OLDN;
  }
  __name(getOldN, "getOldN");
  function getOld() {
    return OLD;
  }
  __name(getOld, "getOld");
  function getFat() {
    return FAT;
  }
  __name(getFat, "getFat");
  function readNow() {
    return now();
  }
  __name(readNow, "readNow");
  function readLatency() {
    try {
      return typeof latency === "function" ? latency() : 0;
    } catch {
      return 0;
    }
  }
  __name(readLatency, "readLatency");
  function readBpmOf(i, fallback) {
    try {
      return typeof bpmOf === "function" ? bpmOf(i) : fallback;
    } catch {
      return fallback;
    }
  }
  __name(readBpmOf, "readBpmOf");
  function readNsOf(i, fallback) {
    try {
      return typeof nsOf === "function" ? nsOf(i) : fallback;
    } catch {
      return fallback;
    }
  }
  __name(readNsOf, "readNsOf");
  function readEasy(i) {
    try {
      return typeof easy === "function" ? easy(i) : 1;
    } catch {
      return 1;
    }
  }
  __name(readEasy, "readEasy");
  function callFreeRow(board) {
    freeRow(board);
  }
  __name(callFreeRow, "callFreeRow");
  function callDrive(note, ts, hammer, ez) {
    drive(note, ts, hammer, ez);
  }
  __name(callDrive, "callDrive");
  function callPullOn(note, ts) {
    pullOn(note, ts);
  }
  __name(callPullOn, "callPullOn");
  function callPoseHammer(dt, ts) {
    poseHammer(dt, ts);
  }
  __name(callPoseHammer, "callPoseHammer");
  function callHeldOff() {
    try {
      if (typeof heldOff === "function") heldOff();
    } catch {
    }
  }
  __name(callHeldOff, "callHeldOff");
  function callScBoard(i) {
    try {
      if (typeof scBoard === "function") scBoard(i);
    } catch {
    }
  }
  __name(callScBoard, "callScBoard");
  function callPicGo(stage, dur) {
    try {
      if (typeof picGo === "function") picGo(stage, dur);
    } catch {
    }
  }
  __name(callPicGo, "callPicGo");
  function callPicReset(stage) {
    try {
      if (typeof picReset === "function") picReset(stage);
    } catch {
    }
  }
  __name(callPicReset, "callPicReset");
  function callSetBack(sky) {
    try {
      if (typeof setBack === "function") setBack(sky);
    } catch {
    }
  }
  __name(callSetBack, "callSetBack");
  function readPlaceSky(stage) {
    try {
      return typeof placeSky === "function" ? placeSky(stage) : "";
    } catch {
      return "";
    }
  }
  __name(readPlaceSky, "readPlaceSky");
  function callRnd() {
    try {
      return rnd();
    } catch {
      return Math.random();
    }
  }
  __name(callRnd, "callRnd");
  function callDent(mesh, x, z, r, deep) {
    dent(mesh, x, z, r, deep);
  }
  __name(callDent, "callDent");
  function currentPlan() {
    return plan;
  }
  __name(currentPlan, "currentPlan");
  function replacePlan(fn) {
    plan = fn;
  }
  __name(replacePlan, "replacePlan");
  function currentChart() {
    return chart;
  }
  __name(currentChart, "currentChart");
  function replaceChart(fn) {
    chart = fn;
  }
  __name(replaceChart, "replaceChart");
  function currentAddRow() {
    return addRow;
  }
  __name(currentAddRow, "currentAddRow");
  function replaceAddRow(fn) {
    addRow = fn;
  }
  __name(replaceAddRow, "replaceAddRow");
  function currentGrow() {
    return grow;
  }
  __name(currentGrow, "currentGrow");
  function replaceGrow(fn) {
    grow = fn;
  }
  __name(replaceGrow, "replaceGrow");
  function currentTick() {
    return tick;
  }
  __name(currentTick, "currentTick");
  function replaceTick(fn) {
    tick = fn;
  }
  __name(replaceTick, "replaceTick");
  function currentDrum() {
    return drum;
  }
  __name(currentDrum, "currentDrum");
  function replaceDrum(fn) {
    drum = fn;
  }
  __name(replaceDrum, "replaceDrum");
  function currentStart() {
    return start;
  }
  __name(currentStart, "currentStart");
  function replaceStart(fn) {
    start = fn;
  }
  __name(replaceStart, "replaceStart");
  function currentBuildRun() {
    return buildRun;
  }
  __name(currentBuildRun, "currentBuildRun");
  function replaceBuildRun(fn) {
    buildRun = fn;
  }
  __name(replaceBuildRun, "replaceBuildRun");
  function currentHurt() {
    return hurt;
  }
  __name(currentHurt, "currentHurt");
  function replaceHurt(fn) {
    hurt = fn;
  }
  __name(replaceHurt, "replaceHurt");
  function currentSnap() {
    return snap;
  }
  __name(currentSnap, "currentSnap");
  function replaceSnap(fn) {
    snap = fn;
  }
  __name(replaceSnap, "replaceSnap");
  function currentFinish() {
    return finish;
  }
  __name(currentFinish, "currentFinish");
  function replaceFinish(fn) {
    finish = fn;
  }
  __name(replaceFinish, "replaceFinish");
  function currentAudioOn() {
    return audioOn;
  }
  __name(currentAudioOn, "currentAudioOn");
  function replaceAudioOn(fn) {
    audioOn = fn;
  }
  __name(replaceAudioOn, "replaceAudioOn");
  function currentAudioFresh() {
    return audioFresh;
  }
  __name(currentAudioFresh, "currentAudioFresh");
  function replaceAudioFresh(fn) {
    audioFresh = fn;
  }
  __name(replaceAudioFresh, "replaceAudioFresh");
  function currentPauseRun() {
    return pauseRun;
  }
  __name(currentPauseRun, "currentPauseRun");
  function replacePauseRun(fn) {
    pauseRun = fn;
  }
  __name(replacePauseRun, "replacePauseRun");
  function currentResumeRun() {
    return resumeRun;
  }
  __name(currentResumeRun, "currentResumeRun");
  function replaceResumeRun(fn) {
    resumeRun = fn;
  }
  __name(replaceResumeRun, "replaceResumeRun");
  function currentHit() {
    return hit;
  }
  __name(currentHit, "currentHit");
  function replaceHit(fn) {
    hit = fn;
  }
  __name(replaceHit, "replaceHit");
  function currentToTitle() {
    return toTitle;
  }
  __name(currentToTitle, "currentToTitle");
  function replaceToTitle(fn) {
    toTitle = fn;
  }
  __name(replaceToTitle, "replaceToTitle");
  function currentLabel() {
    return label;
  }
  __name(currentLabel, "currentLabel");
  function replaceLabel(fn) {
    label = fn;
  }
  __name(replaceLabel, "replaceLabel");
  function currentBoardDone() {
    return boardDone;
  }
  __name(currentBoardDone, "currentBoardDone");
  function replaceBoardDone(fn) {
    boardDone = fn;
  }
  __name(replaceBoardDone, "replaceBoardDone");
  function currentStrikeAt() {
    return typeof strikeAt === "function" ? strikeAt : void 0;
  }
  __name(currentStrikeAt, "currentStrikeAt");
  function replaceStrikeAt(fn) {
    strikeAt = fn;
  }
  __name(replaceStrikeAt, "replaceStrikeAt");
  function currentReleaseAt() {
    return typeof releaseAt === "function" ? releaseAt : void 0;
  }
  __name(currentReleaseAt, "currentReleaseAt");
  function replaceReleaseAt(fn) {
    releaseAt = fn;
  }
  __name(replaceReleaseAt, "replaceReleaseAt");
  function currentSongList() {
    try {
      return typeof songList === "function" ? songList : null;
    } catch {
      return null;
    }
  }
  __name(currentSongList, "currentSongList");
  function replaceSongList(fn) {
    songList = fn;
  }
  __name(replaceSongList, "replaceSongList");
  function currentSongGo() {
    try {
      return typeof songGo === "function" ? songGo : null;
    } catch {
      return null;
    }
  }
  __name(currentSongGo, "currentSongGo");
  function replaceSongGo(fn) {
    songGo = fn;
  }
  __name(replaceSongGo, "replaceSongGo");
  function currentSongEnd() {
    try {
      return typeof songEnd === "function" ? songEnd : null;
    } catch {
      return null;
    }
  }
  __name(currentSongEnd, "currentSongEnd");
  function replaceSongEnd(fn) {
    songEnd = fn;
  }
  __name(replaceSongEnd, "replaceSongEnd");
  function callSongEnd() {
    try {
      return typeof songEnd === "function" ? songEnd() : void 0;
    } catch {
      return void 0;
    }
  }
  __name(callSongEnd, "callSongEnd");
  function readGameLang() {
    try {
      if (typeof LANG === "string" && LANG) return LANG;
    } catch {
    }
    try {
      const value2 = window.LANG;
      return typeof value2 === "string" && value2 ? value2 : null;
    } catch {
      return null;
    }
  }
  __name(readGameLang, "readGameLang");
  function currentI18nDom() {
    try {
      return typeof i18nDom === "function" ? i18nDom : null;
    } catch {
      return null;
    }
  }
  __name(currentI18nDom, "currentI18nDom");
  function replaceI18nDom(fn) {
    i18nDom = fn;
  }
  __name(replaceI18nDom, "replaceI18nDom");
  function callGrow(ts) {
    grow(ts);
  }
  __name(callGrow, "callGrow");
  function callAddRow(i) {
    return addRow(i);
  }
  __name(callAddRow, "callAddRow");
  function callStart(h) {
    return start(h);
  }
  __name(callStart, "callStart");
  function callFinish(c) {
    return finish(c);
  }
  __name(callFinish, "callFinish");
  function callPauseRun() {
    return pauseRun();
  }
  __name(callPauseRun, "callPauseRun");
  function callAudioOn() {
    audioOn();
  }
  __name(callAudioOn, "callAudioOn");
  function callLabel() {
    return label();
  }
  __name(callLabel, "callLabel");
  function callToTitle() {
    return toTitle();
  }
  __name(callToTitle, "callToTitle");
  function callSongGo(song) {
    try {
      return typeof songGo === "function" ? songGo(song) : void 0;
    } catch {
      return void 0;
    }
  }
  __name(callSongGo, "callSongGo");

  // src/modloader/log.ts
  var PREFIX = "[Kanaderu]";
  var log = {
    info(...args) {
      console.info(PREFIX, ...args);
    },
    warn(...args) {
      console.warn(PREFIX, ...args);
    },
    error(...args) {
      console.error(PREFIX, ...args);
    }
  };

  // src/hooking/dispatch.ts
  var HOOK_NAMES = [
    "plan",
    "chart",
    "addRow",
    "grow",
    "tick",
    "drum",
    "start",
    "buildRun",
    "strikeAt",
    "releaseAt",
    "hurt",
    "snap",
    "finish",
    "audioOn",
    "audioFresh",
    "pauseRun",
    "resumeRun",
    "hit",
    "toTitle",
    "label",
    "boardDone",
    "songList",
    "songGo",
    "songEnd",
    "i18nDom"
  ];
  var handlers = {
    plan: [],
    chart: [],
    addRow: [],
    grow: [],
    tick: [],
    drum: [],
    start: [],
    buildRun: [],
    strikeAt: [],
    releaseAt: [],
    hurt: [],
    snap: [],
    finish: [],
    audioOn: [],
    audioFresh: [],
    pauseRun: [],
    resumeRun: [],
    hit: [],
    toTitle: [],
    label: [],
    boardDone: [],
    songList: [],
    songGo: [],
    songEnd: [],
    i18nDom: []
  };
  var currentOwner = "loader";
  function setHookOwner(id) {
    currentOwner = id || "loader";
  }
  __name(setHookOwner, "setHookOwner");
  var originals = {};
  var installed = false;
  function invoke(name, args) {
    const orig = originals[name];
    const chain = handlers[name];
    if (!chain.length) {
      if (!orig) return void 0;
      return orig(...args);
    }
    const callAt = /* @__PURE__ */ __name((index, callArgs) => {
      if (index >= chain.length) {
        if (!orig) return void 0;
        return orig(...callArgs);
      }
      const next = /* @__PURE__ */ __name(((...nextArgs) => callAt(index + 1, nextArgs)), "next");
      return chain[index].handler(next, ...callArgs);
    }, "callAt");
    return callAt(0, args);
  }
  __name(invoke, "invoke");
  function wrapRequired(name, read, write) {
    const orig = read();
    originals[name] = orig;
    write(((...args) => invoke(name, args)));
  }
  __name(wrapRequired, "wrapRequired");
  function installDispatcher() {
    if (installed) return;
    wrapRequired("plan", currentPlan, replacePlan);
    wrapRequired("chart", currentChart, replaceChart);
    wrapRequired("addRow", currentAddRow, replaceAddRow);
    wrapRequired("grow", currentGrow, replaceGrow);
    wrapRequired("tick", currentTick, replaceTick);
    wrapRequired("drum", currentDrum, replaceDrum);
    wrapRequired("start", currentStart, replaceStart);
    wrapRequired("buildRun", currentBuildRun, replaceBuildRun);
    wrapRequired("hurt", currentHurt, replaceHurt);
    wrapRequired("snap", currentSnap, replaceSnap);
    wrapRequired("finish", currentFinish, replaceFinish);
    wrapRequired("audioOn", currentAudioOn, replaceAudioOn);
    wrapRequired("audioFresh", currentAudioFresh, replaceAudioFresh);
    wrapRequired("pauseRun", currentPauseRun, replacePauseRun);
    wrapRequired("resumeRun", currentResumeRun, replaceResumeRun);
    wrapRequired("hit", currentHit, replaceHit);
    wrapRequired("toTitle", currentToTitle, replaceToTitle);
    wrapRequired("label", currentLabel, replaceLabel);
    wrapRequired("boardDone", currentBoardDone, replaceBoardDone);
    const strike = currentStrikeAt();
    if (strike) {
      originals.strikeAt = strike;
      replaceStrikeAt((...args) => invoke("strikeAt", args));
    }
    const release = currentReleaseAt();
    if (release) {
      originals.releaseAt = release;
      replaceReleaseAt((...args) => invoke("releaseAt", args));
    }
    const songListFn = currentSongList();
    if (songListFn) {
      originals.songList = songListFn;
      replaceSongList((h) => invoke("songList", [h]));
    } else {
      log.warn("songList is missing; song-mode hooks are unavailable");
    }
    const songGoFn = currentSongGo();
    if (songGoFn) {
      originals.songGo = songGoFn;
      replaceSongGo((song) => invoke("songGo", [song]));
    } else {
      log.warn("songGo is missing; song-mode starts are unavailable");
    }
    const songEndFn = currentSongEnd();
    if (songEndFn) {
      originals.songEnd = songEndFn;
      replaceSongEnd(() => invoke("songEnd", []));
    } else {
      log.warn("songEnd is missing; song-mode results are unavailable");
    }
    const i18nDomFn = currentI18nDom();
    if (i18nDomFn) {
      originals.i18nDom = i18nDomFn;
      replaceI18nDom(() => invoke("i18nDom", []));
    } else {
      log.warn("i18nDom is missing; translated labels will not refresh");
    }
    installed = true;
  }
  __name(installDispatcher, "installDispatcher");
  function hook(name, handler, owner = currentOwner) {
    if (!HOOK_NAMES.includes(name)) {
      throw new Error("Unknown hook: " + String(name));
    }
    const entry = { owner, handler };
    handlers[name].push(entry);
    return () => {
      const list = handlers[name];
      const index = list.indexOf(entry);
      if (index >= 0) list.splice(index, 1);
    };
  }
  __name(hook, "hook");
  function unhookOwner(owner) {
    for (const name of HOOK_NAMES) {
      const list = handlers[name];
      for (let i = list.length - 1; i >= 0; i--) {
        if (list[i].owner === owner) list.splice(i, 1);
      }
    }
  }
  __name(unhookOwner, "unhookOwner");
  function original(name) {
    return originals[name];
  }
  __name(original, "original");
  var liveFns = {
    plan: currentPlan,
    chart: currentChart,
    addRow: currentAddRow,
    grow: currentGrow,
    tick: currentTick,
    drum: currentDrum,
    start: currentStart,
    buildRun: currentBuildRun,
    hurt: currentHurt,
    snap: currentSnap,
    finish: currentFinish,
    audioOn: currentAudioOn,
    audioFresh: currentAudioFresh,
    pauseRun: currentPauseRun,
    resumeRun: currentResumeRun,
    hit: currentHit,
    toTitle: currentToTitle,
    label: currentLabel,
    boardDone: currentBoardDone
  };
  function current(name) {
    if (name === "strikeAt") return currentStrikeAt() ?? originals.strikeAt;
    if (name === "releaseAt") return currentReleaseAt() ?? originals.releaseAt;
    if (name === "songList") {
      const live = currentSongList();
      return live || originals.songList;
    }
    if (name === "songGo") {
      const live = currentSongGo();
      return live || originals.songGo;
    }
    if (name === "songEnd") {
      const live = currentSongEnd();
      return live || originals.songEnd;
    }
    if (name === "i18nDom") {
      const live = currentI18nDom();
      return live || originals.i18nDom;
    }
    try {
      return liveFns[name]();
    } catch {
      return originals[name];
    }
  }
  __name(current, "current");

  // src/hooking/api.ts
  var hookApi = {
    GAME_DOM,
    SFX_KEYS,
    calibrationActive,
    callAddRow,
    callAudioOn,
    callDent,
    callDrive,
    callFinish,
    callFreeRow,
    callGrow,
    callHeldOff,
    callLabel,
    callPauseRun,
    callPicGo,
    callPicReset,
    callPoseHammer,
    callPullOn,
    callRnd,
    callScBoard,
    callSetBack,
    addSongClass,
    callSongEnd,
    callSongGo,
    callStart,
    callToTitle,
    clearStockSong,
    getSong,
    hideSongBox,
    current,
    debugApi,
    gameHud,
    gameReady,
    getAc,
    getBb,
    getBoards,
    getBusMus,
    getDebug,
    getFat,
    getHams,
    getLines,
    getMade,
    getMd,
    getMh,
    getMn,
    getMode,
    getNailG,
    getNextB,
    getNotes,
    getNt,
    getOld,
    getOldN,
    getPic,
    getPz,
    getSongH,
    getSpb,
    getStreak,
    getTm,
    hideSongRanking,
    hook,
    lastPicture,
    markDebugUsed,
    original,
    readBpmOf,
    readEasy,
    readLatency,
    readNow,
    readNsOf,
    readPlaceSky,
    readGameLang,
    setBoards,
    setClkA,
    setClkP,
    setCur,
    setLatV,
    setMade,
    setMode,
    setNextB,
    setNotes,
    setPopAt,
    setPz,
    setFresh,
    setSimT,
    setSong,
    setSongLast,
    setT0,
    stockSongActive,
    three,
    unhookOwner
  };

  // src/i18n/lang.ts
  var LANGS = /* @__PURE__ */ new Set(["ja", "en", "ko", "th"]);
  function isLang(value2) {
    return typeof value2 === "string" && LANGS.has(value2);
  }
  __name(isLang, "isLang");
  function normalizeLang(value2) {
    const raw = String(value2 || "ja").toLowerCase();
    if (raw.startsWith("ja")) return "ja";
    if (raw.startsWith("ko")) return "ko";
    if (raw.startsWith("th")) return "th";
    return "en";
  }
  __name(normalizeLang, "normalizeLang");
  function resolveLang(source2) {
    if (isLang(source2.live)) return source2.live;
    const picked = source2.query || source2.stored || source2.navigator || "ja";
    return normalizeLang(picked);
  }
  __name(resolveLang, "resolveLang");
  function readStoredLang(win) {
    try {
      return win.localStorage.getItem("sbcg-lang") || "";
    } catch {
      return "";
    }
  }
  __name(readStoredLang, "readStoredLang");
  function readQueryLang(win) {
    try {
      return new URLSearchParams(win.location.search).get("lang") || "";
    } catch {
      return "";
    }
  }
  __name(readQueryLang, "readQueryLang");
  function readLiveLang(win) {
    try {
      const value2 = win.LANG;
      return typeof value2 === "string" ? value2 : "";
    } catch {
      return "";
    }
  }
  __name(readLiveLang, "readLiveLang");
  function detectLang(win = window, live) {
    return resolveLang({
      live: live || readLiveLang(win),
      query: readQueryLang(win),
      stored: readStoredLang(win),
      navigator: win.navigator && win.navigator.language
    });
  }
  __name(detectLang, "detectLang");

  // src/i18n/strings.ts
  var STRINGS = {
    "Enabled": {
      ja: "\\u6709\\u52B9",
      ko: "\\uCF1C\\uC9D0",
      th: "\\u0E40\\u0E1B\\u0E34\\u0E14\\u0E43\\u0E0A\\u0E49"
    },
    "Disabled": {
      ja: "\\u7121\\u52B9",
      ko: "\\uAEBC\\uC9D0",
      th: "\\u0E1B\\u0E34\\u0E14\\u0E43\\u0E0A\\u0E49"
    },
    " (required)": {
      ja: "\\uFF08\\u5FC5\\u9808\\uFF09",
      ko: " (\\uD544\\uC218)",
      th: " (\\u0E08\\u0E33\\u0E40\\u0E1B\\u0E47\\u0E19)"
    },
    "{count} mod enabled": {
      ja: "{count}\\u500B\\u306EMod\\u304C\\u6709\\u52B9",
      ko: "{count}\\uAC1C \\uBAA8\\uB4DC \\uC0AC\\uC6A9 \\uC911",
      th: "\\u0E40\\u0E1B\\u0E34\\u0E14\\u0E43\\u0E0A\\u0E49 {count} \\u0E21\\u0E47\\u0E2D\\u0E14"
    },
    "{count} mods enabled": {
      ja: "{count}\\u500B\\u306EMod\\u304C\\u6709\\u52B9",
      ko: "{count}\\uAC1C \\uBAA8\\uB4DC \\uC0AC\\uC6A9 \\uC911",
      th: "\\u0E40\\u0E1B\\u0E34\\u0E14\\u0E43\\u0E0A\\u0E49 {count} \\u0E21\\u0E47\\u0E2D\\u0E14"
    },
    "Click a mod to enable/disable": {
      ja: "Mod\\u3092\\u30AF\\u30EA\\u30C3\\u30AF\\u3057\\u3066\\u6709\\u52B9/\\u7121\\u52B9",
      ko: "\\uBAA8\\uB4DC\\uB97C \\uD074\\uB9AD\\uD574 \\uCF1C\\uAC70\\uB098 \\uB044\\uAE30",
      th: "\\u0E04\\u0E25\\u0E34\\u0E01\\u0E21\\u0E47\\u0E2D\\u0E14\\u0E40\\u0E1E\\u0E37\\u0E48\\u0E2D\\u0E40\\u0E1B\\u0E34\\u0E14\\u0E2B\\u0E23\\u0E37\\u0E2D\\u0E1B\\u0E34\\u0E14"
    },
    "Mods:": {
      ja: "Mod:",
      ko: "\\uBAA8\\uB4DC:",
      th: "\\u0E21\\u0E47\\u0E2D\\u0E14:"
    },
    "Core mods:": {
      ja: "\\u30B3\\u30A2Mod:",
      ko: "\\uCF54\\uC5B4 \\uBAA8\\uB4DC:",
      th: "\\u0E21\\u0E47\\u0E2D\\u0E14\\u0E2B\\u0E25\\u0E31\\u0E01:"
    },
    "Version label": {
      ja: "\\u30D0\\u30FC\\u30B8\\u30E7\\u30F3\\u8868\\u793A",
      ko: "\\uBC84\\uC804 \\uD45C\\uC2DC",
      th: "\\u0E1B\\u0E49\\u0E32\\u0E22\\u0E40\\u0E27\\u0E2D\\u0E23\\u0E4C\\u0E0A\\u0E31\\u0E19"
    },
    "ADOFAI Importer": {
      ja: "ADOFAI\\u30A4\\u30F3\\u30DD\\u30FC\\u30BF\\u30FC",
      ko: "ADOFAI \\uAC00\\uC838\\uC624\\uAE30",
      th: "\\u0E15\\u0E31\\u0E27\\u0E19\\u0E33\\u0E40\\u0E02\\u0E49\\u0E32 ADOFAI"
    },
    "Custom charts": {
      ja: "\\u30AB\\u30B9\\u30BF\\u30E0\\u8B5C\\u9762",
      ko: "\\uCEE4\\uC2A4\\uD140 \\uCC44\\uBCF4",
      th: "\\u0E0A\\u0E32\\u0E23\\u0E4C\\u0E15\\u0E01\\u0E33\\u0E2B\\u0E19\\u0E14\\u0E40\\u0E2D\\u0E07"
    },
    "QOL": {
      ja: "QOL",
      ko: "QOL",
      th: "QOL"
    },
    "ADOFAI chart": {
      ja: "ADOFAI\\u8B5C\\u9762",
      ko: "ADOFAI \\uCC44\\uBCF4",
      th: "\\u0E0A\\u0E32\\u0E23\\u0E4C\\u0E15 ADOFAI"
    },
    "Load level": {
      ja: "\\u8B5C\\u9762\\u3092\\u8AAD\\u307F\\u8FBC\\u3080",
      ko: "\\uB808\\uBCA8 \\uBD88\\uB7EC\\uC624\\uAE30",
      th: "\\u0E42\\u0E2B\\u0E25\\u0E14\\u0E40\\u0E25\\u0E40\\u0E27\\u0E25"
    },
    "Load song": {
      ja: "\\u66F2\\u3092\\u8AAD\\u307F\\u8FBC\\u3080",
      ko: "\\uACE1 \\uBD88\\uB7EC\\uC624\\uAE30",
      th: "\\u0E42\\u0E2B\\u0E25\\u0E14\\u0E40\\u0E1E\\u0E25\\u0E07"
    },
    "Clear chart": {
      ja: "\\u8B5C\\u9762\\u3092\\u6D88\\u3059",
      ko: "\\uCC44\\uBCF4 \\uC9C0\\uC6B0\\uAE30",
      th: "\\u0E25\\u0E49\\u0E32\\u0E07\\u0E0A\\u0E32\\u0E23\\u0E4C\\u0E15"
    },
    "Close": {
      ja: "\\u9589\\u3058\\u308B",
      ko: "\\uB2EB\\uAE30",
      th: "\\u0E1B\\u0E34\\u0E14"
    },
    "Load a chart, then pick it from the Song mode list.": {
      ja: "\\u8B5C\\u9762\\u3092\\u8AAD\\u307F\\u8FBC\\u3093\\u3067\\u304B\\u3089\\u3001\\u66F2\\u30E2\\u30FC\\u30C9\\u306E\\u30EA\\u30B9\\u30C8\\u3067\\u9078\\u3093\\u3067\\u304F\\u3060\\u3055\\u3044\\u3002",
      ko: "\\uCC44\\uBCF4\\uB97C \\uBD88\\uB7EC\\uC628 \\uB4A4 \\uACE1 \\uBAA8\\uB4DC \\uBAA9\\uB85D\\uC5D0\\uC11C \\uACE0\\uB974\\uC138\\uC694.",
      th: "\\u0E42\\u0E2B\\u0E25\\u0E14\\u0E0A\\u0E32\\u0E23\\u0E4C\\u0E15 \\u0E41\\u0E25\\u0E49\\u0E27\\u0E40\\u0E25\\u0E37\\u0E2D\\u0E01\\u0E08\\u0E32\\u0E01\\u0E23\\u0E32\\u0E22\\u0E01\\u0E32\\u0E23\\u0E42\\u0E2B\\u0E21\\u0E14\\u0E40\\u0E1E\\u0E25\\u0E07"
    },
    "Untitled": {
      ja: "\\u7121\\u984C",
      ko: "\\uC81C\\uBAA9 \\uC5C6\\uC74C",
      th: "\\u0E44\\u0E21\\u0E48\\u0E21\\u0E35\\u0E0A\\u0E37\\u0E48\\u0E2D"
    },
    "no song yet": {
      ja: "\\u66F2\\u304C\\u307E\\u3060\\u3042\\u308A\\u307E\\u305B\\u3093",
      ko: "\\uC544\\uC9C1 \\uACE1\\uC774 \\uC5C6\\uC2B5\\uB2C8\\uB2E4",
      th: "\\u0E22\\u0E31\\u0E07\\u0E44\\u0E21\\u0E48\\u0E21\\u0E35\\u0E40\\u0E1E\\u0E25\\u0E07"
    },
    "{title}\\n{count} notes, {holds} holds\\nSong: {song}\\nChoose this chart at the top of the Song mode list.": {
      ja: "{title}\\n\\u30CE\\u30FC\\u30C4 {count}\\u3001\\u30DB\\u30FC\\u30EB\\u30C9 {holds}\\n\\u66F2: {song}\\n\\u3053\\u306E\\u8B5C\\u9762\\u306F\\u66F2\\u30E2\\u30FC\\u30C9\\u306E\\u30EA\\u30B9\\u30C8\\u306E\\u4E00\\u756A\\u4E0A\\u304B\\u3089\\u9078\\u3079\\u307E\\u3059\\u3002",
      ko: "{title}\\n\\uB178\\uD2B8 {count}\\uAC1C, \\uD640\\uB4DC {holds}\\uAC1C\\n\\uACE1: {song}\\n\\uC774 \\uCC44\\uBCF4\\uB294 \\uACE1 \\uBAA8\\uB4DC \\uBAA9\\uB85D \\uB9E8 \\uC704\\uC5D0\\uC11C \\uACE0\\uB97C \\uC218 \\uC788\\uC2B5\\uB2C8\\uB2E4.",
      th: "{title}\\n\\u0E42\\u0E19\\u0E49\\u0E15 {count} \\u0E15\\u0E31\\u0E27 \\u0E42\\u0E2E\\u0E25\\u0E14\\u0E4C {holds} \\u0E15\\u0E31\\u0E27\\n\\u0E40\\u0E1E\\u0E25\\u0E07: {song}\\n\\u0E40\\u0E25\\u0E37\\u0E2D\\u0E01\\u0E0A\\u0E32\\u0E23\\u0E4C\\u0E15\\u0E19\\u0E35\\u0E49\\u0E44\\u0E14\\u0E49\\u0E17\\u0E35\\u0E48\\u0E14\\u0E49\\u0E32\\u0E19\\u0E1A\\u0E19\\u0E02\\u0E2D\\u0E07\\u0E23\\u0E32\\u0E22\\u0E01\\u0E32\\u0E23\\u0E42\\u0E2B\\u0E21\\u0E14\\u0E40\\u0E1E\\u0E25\\u0E07"
    },
    "Could not restore the saved chart.": {
      ja: "\\u4FDD\\u5B58\\u3057\\u305F\\u8B5C\\u9762\\u3092\\u5FA9\\u5143\\u3067\\u304D\\u307E\\u305B\\u3093\\u3067\\u3057\\u305F\\u3002",
      ko: "\\uC800\\uC7A5\\uD55C \\uCC44\\uBCF4\\uB97C \\uBCF5\\uC6D0\\uD558\\uC9C0 \\uBABB\\uD588\\uC2B5\\uB2C8\\uB2E4.",
      th: "\\u0E01\\u0E39\\u0E49\\u0E04\\u0E37\\u0E19\\u0E0A\\u0E32\\u0E23\\u0E4C\\u0E15\\u0E17\\u0E35\\u0E48\\u0E1A\\u0E31\\u0E19\\u0E17\\u0E36\\u0E01\\u0E44\\u0E27\\u0E49\\u0E44\\u0E21\\u0E48\\u0E2A\\u0E33\\u0E40\\u0E23\\u0E47\\u0E08"
    },
    "Reading {name}\\u2026": {
      ja: "{name}\\u3092\\u8AAD\\u307F\\u8FBC\\u3093\\u3067\\u3044\\u307E\\u3059\\u2026",
      ko: "{name}\\uC744(\\uB97C) \\uC77D\\uB294 \\uC911\\u2026",
      th: "\\u0E01\\u0E33\\u0E25\\u0E31\\u0E07\\u0E2D\\u0E48\\u0E32\\u0E19 {name}\\u2026"
    },
    "Could not load level: {error}": {
      ja: "\\u8B5C\\u9762\\u3092\\u8AAD\\u307F\\u8FBC\\u3081\\u307E\\u305B\\u3093\\u3067\\u3057\\u305F: {error}",
      ko: "\\uB808\\uBCA8\\uC744 \\uBD88\\uB7EC\\uC624\\uC9C0 \\uBABB\\uD588\\uC2B5\\uB2C8\\uB2E4: {error}",
      th: "\\u0E42\\u0E2B\\u0E25\\u0E14\\u0E40\\u0E25\\u0E40\\u0E27\\u0E25\\u0E44\\u0E21\\u0E48\\u0E2A\\u0E33\\u0E40\\u0E23\\u0E47\\u0E08: {error}"
    },
    "Could not decode song: {error}": {
      ja: "\\u66F2\\u3092\\u30C7\\u30B3\\u30FC\\u30C9\\u3067\\u304D\\u307E\\u305B\\u3093\\u3067\\u3057\\u305F: {error}",
      ko: "\\uACE1\\uC744 \\uB514\\uCF54\\uB4DC\\uD558\\uC9C0 \\uBABB\\uD588\\uC2B5\\uB2C8\\uB2E4: {error}",
      th: "\\u0E16\\u0E2D\\u0E14\\u0E23\\u0E2B\\u0E31\\u0E2A\\u0E40\\u0E1E\\u0E25\\u0E07\\u0E44\\u0E21\\u0E48\\u0E2A\\u0E33\\u0E40\\u0E23\\u0E47\\u0E08: {error}"
    },
    "Chart cleared. Vanilla Kanaderu is active.": {
      ja: "\\u8B5C\\u9762\\u3092\\u6D88\\u3057\\u307E\\u3057\\u305F\\u3002\\u901A\\u5E38\\u306E\\u304B\\u306A\\u3067\\u308B\\u306B\\u623B\\u308A\\u307E\\u3057\\u305F\\u3002",
      ko: "\\uCC44\\uBCF4\\uB97C \\uC9C0\\uC6E0\\uC2B5\\uB2C8\\uB2E4. \\uAE30\\uBCF8 \\uCE74\\uB098\\uB370\\uB8E8\\uB85C \\uB3CC\\uC544\\uAC11\\uB2C8\\uB2E4.",
      th: "\\u0E25\\u0E49\\u0E32\\u0E07\\u0E0A\\u0E32\\u0E23\\u0E4C\\u0E15\\u0E41\\u0E25\\u0E49\\u0E27 \\u0E01\\u0E25\\u0E31\\u0E1A\\u0E44\\u0E1B\\u0E43\\u0E0A\\u0E49 Kanaderu \\u0E1B\\u0E01\\u0E15\\u0E34"
    },
    "This browser cannot unzip deflated level archives": {
      ja: "\\u3053\\u306E\\u30D6\\u30E9\\u30A6\\u30B6\\u306F\\u5727\\u7E2E\\u3055\\u308C\\u305F\\u8B5C\\u9762\\u30A2\\u30FC\\u30AB\\u30A4\\u30D6\\u3092\\u5C55\\u958B\\u3067\\u304D\\u307E\\u305B\\u3093",
      ko: "\\uC774 \\uBE0C\\uB77C\\uC6B0\\uC800\\uB294 \\uC555\\uCD95\\uB41C \\uB808\\uBCA8 \\uD30C\\uC77C\\uC744 \\uD480 \\uC218 \\uC5C6\\uC2B5\\uB2C8\\uB2E4",
      th: "\\u0E40\\u0E1A\\u0E23\\u0E32\\u0E27\\u0E4C\\u0E40\\u0E0B\\u0E2D\\u0E23\\u0E4C\\u0E19\\u0E35\\u0E49\\u0E41\\u0E15\\u0E01\\u0E44\\u0E1F\\u0E25\\u0E4C\\u0E40\\u0E25\\u0E40\\u0E27\\u0E25\\u0E17\\u0E35\\u0E48\\u0E1A\\u0E35\\u0E1A\\u0E2D\\u0E31\\u0E14\\u0E44\\u0E21\\u0E48\\u0E44\\u0E14\\u0E49"
    },
    "Not a zip file": {
      ja: "zip\\u30D5\\u30A1\\u30A4\\u30EB\\u3067\\u306F\\u3042\\u308A\\u307E\\u305B\\u3093",
      ko: "zip \\uD30C\\uC77C\\uC774 \\uC544\\uB2D9\\uB2C8\\uB2E4",
      th: "\\u0E44\\u0E21\\u0E48\\u0E43\\u0E0A\\u0E48\\u0E44\\u0E1F\\u0E25\\u0E4C zip"
    },
    "Bad zip directory": {
      ja: "zip\\u306E\\u76EE\\u6B21\\u304C\\u58CA\\u308C\\u3066\\u3044\\u307E\\u3059",
      ko: "zip \\uBAA9\\uB85D\\uC774 \\uC62C\\uBC14\\uB974\\uC9C0 \\uC54A\\uC2B5\\uB2C8\\uB2E4",
      th: "\\u0E2A\\u0E32\\u0E23\\u0E1A\\u0E31\\u0E0D zip \\u0E40\\u0E2A\\u0E35\\u0E22\\u0E2B\\u0E32\\u0E22"
    },
    "Unsupported zip compression": {
      ja: "\\u5BFE\\u5FDC\\u3057\\u3066\\u3044\\u306A\\u3044zip\\u5727\\u7E2E\\u3067\\u3059",
      ko: "\\uC9C0\\uC6D0\\uD558\\uC9C0 \\uC54A\\uB294 zip \\uC555\\uCD95\\uC785\\uB2C8\\uB2E4",
      th: "\\u0E44\\u0E21\\u0E48\\u0E23\\u0E2D\\u0E07\\u0E23\\u0E31\\u0E1A\\u0E01\\u0E32\\u0E23\\u0E1A\\u0E35\\u0E1A\\u0E2D\\u0E31\\u0E14 zip \\u0E19\\u0E35\\u0E49"
    },
    "Zip has no .adofai file": {
      ja: "zip\\u306B.adofai\\u30D5\\u30A1\\u30A4\\u30EB\\u304C\\u3042\\u308A\\u307E\\u305B\\u3093",
      ko: "zip\\uC5D0 .adofai \\uD30C\\uC77C\\uC774 \\uC5C6\\uC2B5\\uB2C8\\uB2E4",
      th: "\\u0E43\\u0E19 zip \\u0E44\\u0E21\\u0E48\\u0E21\\u0E35\\u0E44\\u0E1F\\u0E25\\u0E4C .adofai"
    },
    "Level has no angleData or pathData": {
      ja: "\\u8B5C\\u9762\\u306BangleData\\u3082pathData\\u3082\\u3042\\u308A\\u307E\\u305B\\u3093",
      ko: "\\uB808\\uBCA8\\uC5D0 angleData \\uB610\\uB294 pathData\\uAC00 \\uC5C6\\uC2B5\\uB2C8\\uB2E4",
      th: "\\u0E40\\u0E25\\u0E40\\u0E27\\u0E25\\u0E44\\u0E21\\u0E48\\u0E21\\u0E35 angleData \\u0E2B\\u0E23\\u0E37\\u0E2D pathData"
    },
    "ADOFAI Chart": {
      ja: "ADOFAI\\u8B5C\\u9762",
      ko: "ADOFAI \\uCC44\\uBCF4",
      th: "\\u0E0A\\u0E32\\u0E23\\u0E4C\\u0E15 ADOFAI"
    },
    "Load in the ADOFAI menu": {
      ja: "ADOFAI\\u30E1\\u30CB\\u30E5\\u30FC\\u3067\\u8AAD\\u307F\\u8FBC\\u3093\\u3067\\u304F\\u3060\\u3055\\u3044",
      ko: "ADOFAI \\uBA54\\uB274\\uC5D0\\uC11C \\uBD88\\uB7EC\\uC624\\uC138\\uC694",
      th: "\\u0E42\\u0E2B\\u0E25\\u0E14\\u0E08\\u0E32\\u0E01\\u0E40\\u0E21\\u0E19\\u0E39 ADOFAI"
    },
    "Custom": {
      ja: "\\u30AB\\u30B9\\u30BF\\u30E0",
      ko: "\\uCEE4\\uC2A4\\uD140",
      th: "\\u0E01\\u0E33\\u0E2B\\u0E19\\u0E14\\u0E40\\u0E2D\\u0E07"
    },
    "Load an ADOFAI chart, then choose it from the song list.": {
      ja: "ADOFAI\\u8B5C\\u9762\\u3092\\u8AAD\\u307F\\u8FBC\\u3093\\u3067\\u304B\\u3089\\u3001\\u66F2\\u30EA\\u30B9\\u30C8\\u3067\\u9078\\u3093\\u3067\\u304F\\u3060\\u3055\\u3044\\u3002",
      ko: "ADOFAI \\uCC44\\uBCF4\\uB97C \\uBD88\\uB7EC\\uC628 \\uB4A4 \\uACE1 \\uBAA9\\uB85D\\uC5D0\\uC11C \\uACE0\\uB974\\uC138\\uC694.",
      th: "\\u0E42\\u0E2B\\u0E25\\u0E14\\u0E0A\\u0E32\\u0E23\\u0E4C\\u0E15 ADOFAI \\u0E41\\u0E25\\u0E49\\u0E27\\u0E40\\u0E25\\u0E37\\u0E2D\\u0E01\\u0E08\\u0E32\\u0E01\\u0E23\\u0E32\\u0E22\\u0E01\\u0E32\\u0E23\\u0E40\\u0E1E\\u0E25\\u0E07"
    },
    "No Fail (custom only)": {
      ja: "No Fail\\uFF08\\u30B2\\u30FC\\u30E0\\u30AA\\u30FC\\u30D0\\u30FC\\u306A\\u3057\\u3001\\u30AB\\u30B9\\u30BF\\u30E0\\u306E\\u307F\\uFF09",
      ko: "No Fail (\\uC2E4\\uD328 \\uBC29\\uC9C0, \\uCEE4\\uC2A4\\uD140\\uB9CC)",
      th: "No Fail (\\u0E40\\u0E25\\u0E48\\u0E19\\u0E15\\u0E48\\u0E2D\\u0E41\\u0E21\\u0E49\\u0E1E\\u0E25\\u0E32\\u0E14, \\u0E40\\u0E09\\u0E1E\\u0E32\\u0E30\\u0E0A\\u0E32\\u0E23\\u0E4C\\u0E15\\u0E01\\u0E33\\u0E2B\\u0E19\\u0E14\\u0E40\\u0E2D\\u0E07)"
    },
    "Score ({features} used)": {
      ja: "\\u5F97\\u70B9\\uFF08{features}\\u4F7F\\u7528\\uFF09",
      ko: "\\uC810\\uC218 ({features} \\uC0AC\\uC6A9)",
      th: "\\u0E04\\u0E30\\u0E41\\u0E19\\u0E19 (\\u0E43\\u0E0A\\u0E49 {features})"
    },
    "Score (No Fail used)": {
      ja: "\\u5F97\\u70B9\\uFF08No Fail\\u4F7F\\u7528\\uFF09",
      ko: "\\uC810\\uC218 (No Fail \\uC0AC\\uC6A9)",
      th: "\\u0E04\\u0E30\\u0E41\\u0E19\\u0E19 (\\u0E43\\u0E0A\\u0E49 No Fail)"
    },
    "Score (Autoplay & No Fail used)": {
      ja: "\\u5F97\\u70B9\\uFF08Autoplay & No Fail\\u4F7F\\u7528\\uFF09",
      ko: "\\uC810\\uC218 (Autoplay & No Fail \\uC0AC\\uC6A9)",
      th: "\\u0E04\\u0E30\\u0E41\\u0E19\\u0E19 (\\u0E43\\u0E0A\\u0E49 Autoplay & No Fail)"
    },
    "Score (Autoplay used)": {
      ja: "\\u5F97\\u70B9\\uFF08Autoplay\\u4F7F\\u7528\\uFF09",
      ko: "\\uC810\\uC218 (Autoplay \\uC0AC\\uC6A9)",
      th: "\\u0E04\\u0E30\\u0E41\\u0E19\\u0E19 (\\u0E43\\u0E0A\\u0E49 Autoplay)"
    },
    "Autoplay (custom only)": {
      ja: "Autoplay\\uFF08\\u81EA\\u52D5\\u30D7\\u30EC\\u30A4\\u3001\\u30AB\\u30B9\\u30BF\\u30E0\\u306E\\u307F\\uFF09",
      ko: "Autoplay (\\uC790\\uB3D9 \\uD50C\\uB808\\uC774, \\uCEE4\\uC2A4\\uD140\\uB9CC)",
      th: "Autoplay (\\u0E40\\u0E25\\u0E48\\u0E19\\u0E2D\\u0E31\\u0E15\\u0E42\\u0E19\\u0E21\\u0E31\\u0E15\\u0E34, \\u0E40\\u0E09\\u0E1E\\u0E32\\u0E30\\u0E0A\\u0E32\\u0E23\\u0E4C\\u0E15\\u0E01\\u0E33\\u0E2B\\u0E19\\u0E14\\u0E40\\u0E2D\\u0E07)"
    },
    "Combo counter": {
      ja: "\\u30B3\\u30F3\\u30DC\\u8868\\u793A",
      ko: "\\uCF64\\uBCF4 \\uD45C\\uC2DC",
      th: "\\u0E15\\u0E31\\u0E27\\u0E19\\u0E31\\u0E1A\\u0E04\\u0E2D\\u0E21\\u0E42\\u0E1A"
    },
    "Nail sounds": {
      ja: "\\u91D8\\u306E\\u97F3",
      ko: "\\uBABB \\uC18C\\uB9AC",
      th: "\\u0E40\\u0E2A\\u0E35\\u0E22\\u0E07\\u0E15\\u0E30\\u0E1B\\u0E39"
    },
    "Hammer sounds": {
      ja: "\\u30CF\\u30F3\\u30DE\\u30FC\\u306E\\u97F3",
      ko: "\\uB9DD\\uCE58 \\uC18C\\uB9AC",
      th: "\\u0E40\\u0E2A\\u0E35\\u0E22\\u0E07\\u0E04\\u0E49\\u0E2D\\u0E19"
    },
    "Background sounds": {
      ja: "\\u80CC\\u666F\\u306E\\u97F3",
      ko: "\\uBC30\\uACBD \\uC18C\\uB9AC",
      th: "\\u0E40\\u0E2A\\u0E35\\u0E22\\u0E07\\u0E1E\\u0E37\\u0E49\\u0E19\\u0E2B\\u0E25\\u0E31\\u0E07"
    },
    "Mute all SFX": {
      ja: "\\u52B9\\u679C\\u97F3\\u3092\\u3059\\u3079\\u3066\\u30DF\\u30E5\\u30FC\\u30C8",
      ko: "\\uD6A8\\uACFC\\uC74C \\uBAA8\\uB450 \\uB044\\uAE30",
      th: "\\u0E1B\\u0E34\\u0E14\\u0E40\\u0E2A\\u0E35\\u0E22\\u0E07\\u0E40\\u0E2D\\u0E1F\\u0E40\\u0E1F\\u0E01\\u0E15\\u0E4C\\u0E17\\u0E31\\u0E49\\u0E07\\u0E2B\\u0E21\\u0E14"
    },
    "Unmute all SFX": {
      ja: "\\u52B9\\u679C\\u97F3\\u306E\\u30DF\\u30E5\\u30FC\\u30C8\\u3092\\u89E3\\u9664",
      ko: "\\uD6A8\\uACFC\\uC74C \\uB2E4\\uC2DC \\uCF1C\\uAE30",
      th: "\\u0E40\\u0E1B\\u0E34\\u0E14\\u0E40\\u0E2A\\u0E35\\u0E22\\u0E07\\u0E40\\u0E2D\\u0E1F\\u0E40\\u0E1F\\u0E01\\u0E15\\u0E4C\\u0E17\\u0E31\\u0E49\\u0E07\\u0E2B\\u0E21\\u0E14"
    },
    "Scrubber (custom only)": {
      ja: "Scrubber\\uFF08\\u518D\\u751F\\u4F4D\\u7F6E\\u306E\\u8ABF\\u6574\\u3001\\u30AB\\u30B9\\u30BF\\u30E0\\u306E\\u307F\\uFF09",
      ko: "Scrubber (\\uC7AC\\uC0DD \\uC704\\uCE58 \\uC870\\uC808, \\uCEE4\\uC2A4\\uD140\\uB9CC)",
      th: "Scrubber (\\u0E40\\u0E25\\u0E37\\u0E48\\u0E2D\\u0E19\\u0E15\\u0E33\\u0E41\\u0E2B\\u0E19\\u0E48\\u0E07\\u0E40\\u0E1E\\u0E25\\u0E07, \\u0E40\\u0E09\\u0E1E\\u0E32\\u0E30\\u0E0A\\u0E32\\u0E23\\u0E4C\\u0E15\\u0E01\\u0E33\\u0E2B\\u0E19\\u0E14\\u0E40\\u0E2D\\u0E07)"
    },
    "Song (custom only)": {
      ja: "\\u66F2\\uFF08\\u30AB\\u30B9\\u30BF\\u30E0\\u306E\\u307F\\uFF09",
      ko: "\\uACE1 (\\uCEE4\\uC2A4\\uD140\\uB9CC)",
      th: "\\u0E40\\u0E1E\\u0E25\\u0E07 (\\u0E40\\u0E09\\u0E1E\\u0E32\\u0E30\\u0E0A\\u0E32\\u0E23\\u0E4C\\u0E15\\u0E01\\u0E33\\u0E2B\\u0E19\\u0E14\\u0E40\\u0E2D\\u0E07)"
    },
    "Scroll speed (custom only)": {
      ja: "Scroll speed\\uFF08\\u30B9\\u30AF\\u30ED\\u30FC\\u30EB\\u901F\\u5EA6\\u3001\\u30AB\\u30B9\\u30BF\\u30E0\\u306E\\u307F\\uFF09",
      ko: "Scroll speed (\\uC2A4\\uD06C\\uB864 \\uC18D\\uB3C4, \\uCEE4\\uC2A4\\uD140\\uB9CC)",
      th: "Scroll speed (\\u0E04\\u0E27\\u0E32\\u0E21\\u0E40\\u0E23\\u0E47\\u0E27\\u0E01\\u0E32\\u0E23\\u0E40\\u0E25\\u0E37\\u0E48\\u0E2D\\u0E19, \\u0E40\\u0E09\\u0E1E\\u0E32\\u0E30\\u0E0A\\u0E32\\u0E23\\u0E4C\\u0E15\\u0E01\\u0E33\\u0E2B\\u0E19\\u0E14\\u0E40\\u0E2D\\u0E07)"
    }
  };
  function lookup(text, lang2) {
    if (lang2 === "en") return text;
    return STRINGS[text]?.[lang2] || text;
  }
  __name(lookup, "lookup");

  // src/i18n/index.ts
  var liveReader = null;
  function setLiveLangReader(reader) {
    liveReader = reader;
  }
  __name(setLiveLangReader, "setLiveLangReader");
  function lang(win = window) {
    let live = null;
    try {
      live = liveReader ? liveReader() : null;
    } catch {
      live = null;
    }
    return detectLang(win, live);
  }
  __name(lang, "lang");
  function interpolate(text, vars) {
    if (!vars) return text;
    return text.replace(/\\{(\\w+)\\}/g, (match, key) => {
      return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match;
    });
  }
  __name(interpolate, "interpolate");
  function fromMap(map, current3) {
    if (current3 === "en") return map.en;
    const translated = map[current3];
    return translated || map.en;
  }
  __name(fromMap, "fromMap");
  function t(text, vars, win = window) {
    const current3 = lang(win);
    const raw = typeof text === "string" ? lookup(text, current3) : fromMap(text, current3);
    return interpolate(raw, vars);
  }
  __name(t, "t");

  // src/meta.ts
  var META = {
    name: "Kanaderu Modloader",
    namespace: "kanaderu-modloader",
    version: "2.0.0",
    description: "Modloader for Kanaderu. Bundled: ADOFAI Importer and QOL mods",
    matches: [
      "https://sbcg.succi-brand.com/games/kanaderu/*",
      "https://sbcg.succi-brand.com/kanaderu/*"
    ],
    runAt: "document-idle",
    downloadUrl: "https://raw.githubusercontent.com/burritosoftware/kanaderu-modloader/refs/heads/master/kanaderu-modloader.user.js",
    downloadUrlMin: "https://raw.githubusercontent.com/burritosoftware/kanaderu-modloader/refs/heads/master/kanaderu-modloader.min.user.js",
    grants: [
      "GM_registerMenuCommand",
      "GM_unregisterMenuCommand",
      "GM_getValue",
      "GM_setValue",
      "unsafeWindow"
    ]
  };

  // src/ui/index.ts
  var PAGE_FONT = "inherit";
  function requireEl(selector) {
    const el = document.querySelector(selector);
    if (!el) throw new Error("Kanaderu UI is missing " + selector);
    return el;
  }
  __name(requireEl, "requireEl");
  function stopGameInput(el) {
    for (const type of ["pointerdown", "pointerup", "click", "keydown", "keyup"]) {
      el.addEventListener(type, (event) => event.stopPropagation());
    }
  }
  __name(stopGameInput, "stopGameInput");
  function songButtonTemplate() {
    return requireEl("#" + GAME_DOM.songList + " ." + GAME_DOM.songButtonClass);
  }
  __name(songButtonTemplate, "songButtonTemplate");
  function cloneSongButton(id) {
    const button = songButtonTemplate().cloneNode(true);
    button.id = id;
    button.hidden = false;
    button.onclick = null;
    const title = button.querySelector("b");
    const by = button.querySelector("small");
    const mark = button.querySelector("em");
    if (!title || !by || !mark) throw new Error("Song button template is missing title, artist, or mark");
    mark.removeAttribute("id");
    mark.removeAttribute("role");
    mark.style.font = PAGE_FONT;
    mark.style.fontWeight = "700";
    return { button, title, by, mark };
  }
  __name(cloneSongButton, "cloneSongButton");
  function insertSongButton(button) {
    const list = document.getElementById(GAME_DOM.songList);
    if (!list) return;
    if (list.firstChild !== button) list.insertBefore(button, list.firstChild);
  }
  __name(insertSongButton, "insertSongButton");
  function cloneButton(label3, id) {
    const template = document.querySelector("#" + GAME_DOM.pauseDialog + " .bt button") || document.getElementById("sgx");
    if (!template) throw new Error("Kanaderu UI is missing a dialog button template");
    const button = template.cloneNode(true);
    button.removeAttribute("id");
    button.classList.remove("k", "dn");
    button.onclick = null;
    if (id) button.id = id;
    button.textContent = label3;
    button.style.font = PAGE_FONT;
    return button;
  }
  __name(cloneButton, "cloneButton");
  function cloneFooterButton(label3, id) {
    const template = document.getElementById("calb");
    if (!template) throw new Error("Kanaderu UI is missing #calb");
    const button = template.cloneNode(true);
    button.removeAttribute("id");
    button.removeAttribute("data-t");
    button.onclick = null;
    button.replaceChildren();
    if (id) button.id = id;
    button.textContent = label3;
    button.style.font = PAGE_FONT;
    button.style.width = "auto";
    button.style.padding = "0 14px";
    button.style.whiteSpace = "nowrap";
    return button;
  }
  __name(cloneFooterButton, "cloneFooterButton");
  function insertFooterButton(button) {
    const foot = document.querySelector(GAME_DOM.footer);
    if (!foot) return;
    button.style.marginRight = "10px";
    if (foot.firstChild !== button) foot.insertBefore(button, foot.firstChild);
  }
  __name(insertFooterButton, "insertFooterButton");
  function paintSwitch(button, checked) {
    const track = button.querySelector("i");
    if (!track) return;
    const knob = track.querySelector("[data-knob]");
    track.style.background = checked ? "var(--ink)" : "transparent";
    if (!knob) return;
    knob.style.transform = checked ? "translateX(18px)" : "none";
    knob.style.background = checked ? "#fff" : "var(--ink)";
  }
  __name(paintSwitch, "paintSwitch");
  function cloneSwitch(id, label3, checked = false) {
    const source2 = document.getElementById(GAME_DOM.endlessSwitch);
    if (!source2) throw new Error("Kanaderu UI is missing #" + GAME_DOM.endlessSwitch);
    const button = source2.cloneNode(true);
    button.id = id;
    button.onclick = null;
    const span = button.querySelector("span");
    if (span) {
      span.removeAttribute("data-t");
      span.textContent = label3;
    } else {
      button.textContent = label3;
    }
    button.style.display = "flex";
    button.style.alignItems = "center";
    button.style.justifyContent = "space-between";
    button.style.gap = "10px";
    button.style.width = "100%";
    button.style.minHeight = "36px";
    button.style.padding = "0 4px";
    button.style.font = PAGE_FONT;
    button.style.fontSize = "15px";
    button.style.fontWeight = "700";
    const track = button.querySelector("i");
    if (track) {
      track.style.display = "inline-block";
      track.style.flex = "none";
      track.style.width = "42px";
      track.style.height = "24px";
      track.style.borderRadius = "12px";
      track.style.border = "2px solid var(--ink)";
      track.style.position = "relative";
      track.style.boxSizing = "border-box";
      let knob = track.querySelector("[data-knob]");
      if (!knob) {
        knob = document.createElement("span");
        knob.setAttribute("data-knob", "");
        knob.style.position = "absolute";
        knob.style.left = "3px";
        knob.style.top = "3px";
        knob.style.width = "14px";
        knob.style.height = "14px";
        knob.style.borderRadius = "50%";
        track.appendChild(knob);
      }
    }
    setSwitch(button, checked);
    return button;
  }
  __name(cloneSwitch, "cloneSwitch");
  function setSwitch(button, checked) {
    button.setAttribute("aria-checked", checked ? "true" : "false");
    paintSwitch(button, checked);
  }
  __name(setSwitch, "setSwitch");
  function switchChecked(button) {
    return button.getAttribute("aria-checked") === "true";
  }
  __name(switchChecked, "switchChecked");
  function cloneDialog(id, title) {
    const source2 = document.getElementById(GAME_DOM.pauseDialog);
    if (!source2) throw new Error("Kanaderu UI is missing #" + GAME_DOM.pauseDialog);
    const box = source2.cloneNode(true);
    box.id = id;
    box.hidden = true;
    box.setAttribute("aria-labelledby", id + "-title");
    const panel = box.querySelector(":scope > div");
    if (!panel) throw new Error("Dialog template is missing its panel");
    panel.style.maxHeight = "calc(100dvh - 32px)";
    panel.style.overflowY = "auto";
    const heading = panel.querySelector("p");
    if (heading) {
      heading.id = id + "-title";
      heading.removeAttribute("data-t");
      heading.textContent = title;
      heading.style.whiteSpace = "pre-wrap";
    }
    const actions = panel.querySelector(".bt") || document.createElement("div");
    if (!actions.classList.contains("bt")) {
      actions.className = "bt";
      panel.appendChild(actions);
    }
    actions.replaceChildren();
    const body = document.createElement("div");
    body.id = id + "-body";
    body.style.display = "flex";
    body.style.flexDirection = "column";
    body.style.gap = "4px";
    body.style.margin = "0 0 12px";
    body.style.textAlign = "left";
    if (heading && heading.nextSibling) panel.insertBefore(body, heading.nextSibling);
    else panel.insertBefore(body, actions);
    stopGameInput(box);
    document.body.appendChild(box);
    box.addEventListener("click", (event) => {
      if (event.target === box) closeDialog(box);
    });
    return { box, panel, body, actions };
  }
  __name(cloneDialog, "cloneDialog");
  function openDialog(box) {
    box.hidden = false;
  }
  __name(openDialog, "openDialog");
  function closeDialog(box) {
    box.hidden = true;
  }
  __name(closeDialog, "closeDialog");
  function hiddenFileInput(id, accept) {
    const input = document.createElement("input");
    input.id = id;
    input.type = "file";
    input.accept = accept;
    input.hidden = true;
    return input;
  }
  __name(hiddenFileInput, "hiddenFileInput");
  function rangeInput(id, min, max, step, value2) {
    const input = document.createElement("input");
    input.id = id;
    input.type = "range";
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(value2);
    input.style.font = PAGE_FONT;
    input.style.width = "100%";
    input.style.accentColor = "var(--ink)";
    return input;
  }
  __name(rangeInput, "rangeInput");
  function numberInput(id, min, max, value2) {
    const input = document.createElement("input");
    input.id = id;
    input.type = "number";
    input.min = String(min);
    input.max = String(max);
    input.step = "1";
    input.value = String(value2);
    input.style.font = PAGE_FONT;
    input.style.fontWeight = "700";
    input.style.width = "4.5em";
    input.style.minHeight = "36px";
    input.style.padding = "0 6px";
    input.style.border = "1px solid var(--ink)";
    input.style.borderRadius = "4px";
    input.style.background = "transparent";
    input.style.color = "inherit";
    return input;
  }
  __name(numberInput, "numberInput");
  function statusText(id) {
    const p = document.createElement("p");
    p.id = id;
    p.style.whiteSpace = "pre-wrap";
    p.style.font = PAGE_FONT;
    return p;
  }
  __name(statusText, "statusText");
  var kanaderuUi = {
    GAME_DOM,
    cloneSongButton,
    insertSongButton,
    cloneButton,
    cloneFooterButton,
    insertFooterButton,
    cloneSwitch,
    setSwitch,
    switchChecked,
    cloneDialog,
    openDialog,
    closeDialog,
    hiddenFileInput,
    rangeInput,
    numberInput,
    statusText
  };

  // src/coremods/adofai/chart/parse.ts
  var PATH_MAP = {
    R: 0,
    p: 15,
    J: 30,
    E: 45,
    T: 60,
    o: 75,
    U: 90,
    q: 105,
    G: 120,
    Q: 135,
    H: 150,
    W: 165,
    L: 180,
    x: 195,
    N: 210,
    Z: 225,
    F: 240,
    V: 255,
    D: 270,
    Y: 285,
    B: 300,
    C: 315,
    M: 330,
    A: 345,
    "!": 999
  };
  var REL_MAP = {
    5: 72,
    6: -72,
    7: 52,
    8: -52,
    9: -30,
    h: 120,
    j: -120,
    t: 60,
    y: 300
  };
  function parseAdoFai(text) {
    let src = String(text || "");
    if (src.charCodeAt(0) === 65279) src = src.slice(1);
    src = src.replace(/,\\s*([}\\]])/g, "$1");
    return JSON.parse(src);
  }
  __name(parseAdoFai, "parseAdoFai");
  function anglesOf(data) {
    if (Array.isArray(data.angleData) && data.angleData.length) {
      return data.angleData.map(Number);
    }
    const path = String(data.pathData || "");
    const out = [];
    let prev = 0;
    for (const ch of path) {
      if (Object.prototype.hasOwnProperty.call(PATH_MAP, ch)) prev = PATH_MAP[ch];
      else if (Object.prototype.hasOwnProperty.call(REL_MAP, ch)) prev += REL_MAP[ch];
      out.push(prev);
    }
    return out;
  }
  __name(anglesOf, "anglesOf");
  function stripTags(value2) {
    return String(value2).replace(/<[^>]+>/g, "").trim();
  }
  __name(stripTags, "stripTags");

  // src/coremods/adofai/chart/looks.ts
  var STYLE_NAIL = {
    Minimal: 1,
    Standard: 1,
    Basic: 2,
    Neon: 2,
    NeonLight: 2,
    Gems: 3
  };
  function resolveTile(ref, thisFloor, lastFloor) {
    if (!Array.isArray(ref) || ref.length < 2) return thisFloor;
    const off = Number(ref[0]) || 0;
    const kind = ref[1] || "ThisTile";
    if (kind === "Start") return off;
    if (kind === "End") return lastFloor + off;
    return thisFloor + off;
  }
  __name(resolveTile, "resolveTile");
  function buildFloorLooks(data, tileCount) {
    const last = Math.max(0, tileCount - 1);
    const styles = Array(tileCount).fill(data.settings && data.settings.trackStyle || "Standard");
    const twirl = Array(tileCount).fill(false);
    for (const action of data.actions || []) {
      if (!action || action.active === false) continue;
      const floor = action.floor | 0;
      if (action.eventType === "Twirl") {
        if (floor >= 0 && floor < tileCount) twirl[floor] = true;
      } else if (action.eventType === "ColorTrack" && action.trackStyle) {
        const onlyThis = action.justThisTile === true || action.justThisTile === "Enabled";
        if (onlyThis) {
          if (floor >= 0 && floor < tileCount) styles[floor] = action.trackStyle;
        } else {
          for (let i = Math.max(0, floor); i < tileCount; i++) styles[i] = action.trackStyle;
        }
      } else if (action.eventType === "RecolorTrack" && action.trackStyle) {
        let startTile = resolveTile(action.startTile, floor, last);
        let endTile = resolveTile(action.endTile, floor, last);
        if (startTile > endTile) {
          const swap = startTile;
          startTile = endTile;
          endTile = swap;
        }
        const gap = Math.max(0, action.gapLength | 0);
        for (let i = Math.max(0, startTile); i <= Math.min(last, endTile); i++) {
          if (gap && (i - startTile) % (gap + 1) !== 0) continue;
          styles[i] = action.trackStyle;
        }
      }
    }
    return { styles, twirl };
  }
  __name(buildFloorLooks, "buildFloorLooks");
  function nailTypeFor(style, twirl, hold) {
    if (hold) return 4;
    const type = STYLE_NAIL[style] || 1;
    return twirl ? type === 1 ? 2 : 3 : type;
  }
  __name(nailTypeFor, "nailTypeFor");
  function makeTapNote(time, floor, looks, mid) {
    const style = looks.styles[floor] || "Standard";
    const twirl = !!looks.twirl[floor];
    return {
      t: time,
      kind: "tap",
      floor,
      mid: !!mid,
      twirl,
      style,
      type: nailTypeFor(style, twirl, false)
    };
  }
  __name(makeTapNote, "makeTapNote");

  // src/coremods/adofai/chart/timeline.ts
  var ADO_PI = 3.1415927410125732;
  var ADO_TAU = 6.2831854820251465;
  var ADO_FIRST_ENTRY = 4.71238899230957;
  function adoMod(x, m) {
    return (x % m + m) % m;
  }
  __name(adoMod, "adoMod");
  function adoAngleMoved(entry, exit, cw) {
    return adoMod((exit - entry) * (cw ? 1 : -1), ADO_TAU);
  }
  __name(adoAngleMoved, "adoAngleMoved");
  function adoTimeBetween(entry, exit, speed, bpm, cw) {
    return adoAngleMoved(entry, exit, cw) / ADO_PI * (60 / bpm / speed);
  }
  __name(adoTimeBetween, "adoTimeBetween");
  function adoPlanetShift(planets) {
    return 3.1415926 * (planets - 2) / planets;
  }
  __name(adoPlanetShift, "adoPlanetShift");
  function adoPlanetCount(value2) {
    const text = String(value2 == null ? "" : value2);
    if (text === "3" || /three/i.test(text)) return 3;
    return 2;
  }
  __name(adoPlanetCount, "adoPlanetCount");
  function adoFloorSpeed(bpm, incoming, angleDegrees, changes) {
    if (!changes.length) return { speed: incoming, next: incoming };
    const groups = /* @__PURE__ */ new Map();
    for (const change of changes) {
      const key = Number(change.angleOffset) || 0;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(change);
    }
    const offsets = Array.from(groups.keys()).sort((a, b) => a - b);
    let next = incoming;
    let total = offsets[0] / 180 * (60 / (bpm * next));
    let mid = false;
    for (let i = 0; i < offsets.length; i++) {
      const group = groups.get(offsets[i]);
      const last = group[group.length - 1];
      let nextOffset = i + 1 < offsets.length ? offsets[i + 1] : angleDegrees;
      if (nextOffset === 0) nextOffset = angleDegrees;
      let newBpm = Number(last.beatsPerMinute) || bpm;
      if (last.speedType === "Multiplier") {
        newBpm = bpm * next;
        for (const change of group) {
          newBpm = change.speedType === "Bpm" ? Number(change.beatsPerMinute) || newBpm : newBpm * (Number(change.bpmMultiplier) || 1);
        }
      }
      total += (nextOffset - offsets[i]) / 180 * (60 / newBpm);
      mid = mid || offsets[i] > 0 && offsets[i] <= angleDegrees;
      next = newBpm / bpm;
    }
    const speed = mid ? 60 / total * (angleDegrees / 180) / bpm : next;
    return { speed, next };
  }
  __name(adoFloorSpeed, "adoFloorSpeed");
  function floorTimes(data, angles) {
    const settings = data.settings || {};
    let bpm = Number(settings.bpm) || 100;
    if (bpm <= 1e-6) bpm = 120;
    const count = angles.length + 1;
    const floors = [];
    for (let i = 0; i < count; i++) {
      floors.push({
        entry: 0,
        exit: 0,
        ccw: false,
        mid: false,
        speed: 1,
        planets: 2,
        hold: -1,
        extra: 0,
        t: 0,
        auto: false
      });
    }
    floors[0].entry = ADO_FIRST_ENTRY;
    for (let i = 0; i < angles.length; i++) {
      const angle = Number(angles[i]);
      if (angle === 999) {
        floors[i].exit = floors[i].entry;
        floors[i].mid = true;
      } else {
        floors[i].exit = (90 - angle) * ADO_PI / 180;
      }
      floors[i + 1].entry = adoMod(floors[i].exit + ADO_PI, ADO_TAU);
    }
    floors[count - 1].exit = floors[count - 1].entry + ADO_PI;
    const by = /* @__PURE__ */ new Map();
    for (const action of data.actions || []) {
      if (!action || action.active === false) continue;
      const floor = action.floor | 0;
      if (!by.has(floor)) by.set(floor, []);
      by.get(floor).push(action);
    }
    let speedMult = 1;
    let ccw = false;
    let planets = 2;
    let auto = false;
    for (let i = 0; i < count; i++) {
      const floor = floors[i];
      const events = by.get(i) || [];
      let twirls = 0;
      for (const action of events) if (action.eventType === "Twirl") twirls++;
      if (twirls % 2) ccw = !ccw;
      floor.extra = 0;
      const hasNext = i < count - 1;
      const speeds = [];
      for (const action of events) {
        const type = action.eventType;
        if (type === "SetSpeed") speeds.push(action);
        else if (type === "Pause" && hasNext && !floor.mid) {
          floor.extra += Number(action.duration) || 0;
        } else if (type === "Hold") {
          const duration = Number(action.duration);
          floor.hold = hasNext && Number.isFinite(duration) && duration >= 0 ? Math.trunc(duration) : -1;
        } else if (type === "MultiPlanet") {
          planets = adoPlanetCount(action.planets);
          if (i > 0 && floors[i - 1].mid) floors[i - 1].planets = planets;
        } else if (type === "AutoPlayTiles") {
          auto = !!action.enabled;
        }
      }
      let floorSpeed = speedMult;
      if (speeds.length) {
        const span = Math.abs(floor.entry - floor.exit) < 1e-3 ? 360 : adoAngleMoved(floor.entry, floor.exit, !ccw) * 57.29578;
        const resolved = adoFloorSpeed(bpm, speedMult, span, speeds);
        floorSpeed = resolved.speed;
        speedMult = resolved.next;
      }
      floor.speed = floorSpeed || 1e-6;
      floor.ccw = ccw;
      floor.planets = planets;
      floor.auto = auto;
    }
    const countdown = Number(settings.countdownTicks);
    const ticks = Number.isFinite(countdown) ? countdown : 4;
    let time = 60 / bpm * (Math.max(1, ticks) - 1) + adoTimeBetween(floors[0].entry, floors[0].exit, floors[0].speed, bpm, !floors[0].ccw);
    floors[1].t = time;
    for (let i = 1; i < count - 1; i++) {
      const floor = floors[i];
      let shift = adoPlanetShift(floor.planets) * (floor.ccw ? -1 : 1);
      if (floor.mid) shift = 0;
      if (floor.planets > 2 && floors[i - 1].mid) {
        shift -= (ADO_TAU + adoPlanetShift(floor.planets)) * (floor.ccw ? -1 : 1);
      }
      const exit = floor.exit + (floor.mid ? shift : 0);
      const entry = floor.entry + shift;
      let travel = adoTimeBetween(entry, exit, floor.speed, bpm, !floor.ccw);
      const half = adoTimeBetween(0, ADO_PI, floor.speed, bpm, false);
      const moved = adoAngleMoved(entry, exit, !floor.ccw);
      if (moved <= 1e-6 || moved >= 6.283184482025146) {
        travel = floor.mid ? 0 : 2 * half;
      }
      time += travel;
      if (floor.hold > 0) time += floor.hold * 2 * half;
      time += floor.extra * half;
      floors[i + 1].t = time;
    }
    return floors;
  }
  __name(floorTimes, "floorTimes");
  function buildTimeline(data) {
    const ad = anglesOf(data);
    if (!ad.length) throw new Error("Level has no angleData or pathData");
    const settings = data.settings || {};
    const pitch = (Number(settings.pitch) || 100) / 100;
    const offset = (Number(settings.offset) || 0) / 1e3;
    const floors = floorTimes(data, ad);
    const origin = floors[1] ? floors[1].t : 0;
    const looks = buildFloorLooks(data, floors.length);
    const notes2 = [];
    let releaseAt2 = -1;
    for (let i = 1; i < floors.length; i++) {
      const floor = floors[i];
      const songT = (offset + floor.t - origin) / pitch;
      if (floor.hold < 0 && releaseAt2 >= 0 && songT <= releaseAt2 + 1e-3) continue;
      if (floor.mid || floor.auto) continue;
      if (floor.hold >= 0) {
        const end = (offset + floors[i + 1].t - origin) / pitch;
        notes2.push({
          t: songT,
          end,
          kind: "hold",
          floor: i,
          twirl: !!looks.twirl[i],
          style: looks.styles[i],
          type: 4
        });
        releaseAt2 = end;
      } else {
        notes2.push(makeTapNote(songT, i, looks, false));
      }
    }
    const last = notes2[notes2.length - 1];
    const endTime = last ? "end" in last && last.end || last.t : offset / pitch;
    return {
      notes: notes2,
      endTime,
      song: stripTags(settings.song || ""),
      artist: stripTags(settings.artist || ""),
      author: stripTags(settings.author || ""),
      bpm: Number(settings.bpm) || 100,
      offset,
      pitch,
      volume: (Number(settings.volume) || 100) / 100,
      songFilename: settings.songFilename || "",
      tileCount: floors.length,
      trackStyle: settings.trackStyle || "Standard"
    };
  }
  __name(buildTimeline, "buildTimeline");

  // src/coremods/adofai/chart/zip.ts
  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("This browser cannot unzip deflated level archives");
    }
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  __name(inflateRaw, "inflateRaw");
  async function unzip(buffer) {
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    let eocd = -1;
    for (let i = bytes.length - 22; i >= 0; i--) {
      if (view.getUint32(i, true) === 101010256) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) throw new Error("Not a zip file");
    const count = view.getUint16(eocd + 10, true);
    let offset = view.getUint32(eocd + 16, true);
    const files = [];
    for (let n = 0; n < count; n++) {
      if (view.getUint32(offset, true) !== 33639248) throw new Error("Bad zip directory");
      const method = view.getUint16(offset + 10, true);
      const comp = view.getUint32(offset + 20, true);
      const nameLen = view.getUint16(offset + 28, true);
      const extraLen = view.getUint16(offset + 30, true);
      const commentLen = view.getUint16(offset + 32, true);
      const localOff = view.getUint32(offset + 42, true);
      const name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLen));
      const localNameLen = view.getUint16(localOff + 26, true);
      const localExtra = view.getUint16(localOff + 28, true);
      const dataStart = localOff + 30 + localNameLen + localExtra;
      const packed = bytes.subarray(dataStart, dataStart + comp);
      let data;
      if (method === 0) data = packed;
      else if (method === 8) data = await inflateRaw(packed);
      else throw new Error("Unsupported zip compression");
      files.push({ name, data });
      offset += 46 + nameLen + extraLen + commentLen;
    }
    return files;
  }
  __name(unzip, "unzip");
  function pickLevelFiles(files) {
    const ado = files.find((f) => /\\.adofai$/i.test(f.name) && !/backup/i.test(f.name)) || files.find((f) => /\\.adofai$/i.test(f.name));
    if (!ado) throw new Error("Zip has no .adofai file");
    const text = new TextDecoder("utf-8").decode(ado.data);
    const chart2 = buildTimeline(parseAdoFai(text));
    const base = (chart2.songFilename || "").split("/").pop().toLowerCase();
    const audio = files.find((f) => f.name.split("/").pop().toLowerCase() === base) || files.find((f) => /\\.(ogg|wav|mp3|aiff|aif)$/i.test(f.name));
    return { chart: chart2, ogg: audio };
  }
  __name(pickLevelFiles, "pickLevelFiles");

  // src/coremods/adofai/service.ts
  var playback;
  var source;
  var state = {
    chart: null,
    songBytes: null,
    songName: "",
    buffer: null,
    get active() {
      return adofaiService.active();
    },
    get startAt() {
      return adofaiService.startAt();
    },
    get scrollPct() {
      return playback.scrollPct();
    }
  };
  function connect(service, onEmpty) {
    playback = service;
    source = service.registerSource({
      id: "adofai",
      title: "ADOFAI Chart",
      hint: "Load in the ADOFAI menu",
      onEmpty
    });
    publishChart();
  }
  __name(connect, "connect");
  function disconnect() {
    source?.dispose();
    source = void 0;
  }
  __name(disconnect, "disconnect");
  function publishChart(data = state) {
    const chart2 = data.chart;
    if (!chart2) return source?.clear();
    source?.set({
      song: chart2.song,
      artist: chart2.artist,
      author: chart2.author,
      endTime: chart2.endTime,
      pitch: chart2.pitch,
      volume: chart2.volume,
      notes: chart2.notes.map((note) => note.kind === "hold" ? { kind: "hold", t: note.t, end: note.end } : {
        kind: "tap",
        t: note.t,
        type: note.type,
        scale: note.twirl && note.type === 3 ? 1.22 : 1
      })
    }, data.buffer ?? data.songBytes);
  }
  __name(publishChart, "publishChart");
  function commitImport(changes) {
    const next = { ...state, ...changes };
    publishChart(next);
    Object.assign(state, changes);
  }
  __name(commitImport, "commitImport");
  function decodeSong(bytes) {
    return playback.decode(bytes);
  }
  __name(decodeSong, "decodeSong");
  function selected() {
    return playback.sourceId() === "adofai";
  }
  __name(selected, "selected");
  var adofaiService = {
    chart: /* @__PURE__ */ __name(() => state.chart, "chart"),
    active: /* @__PURE__ */ __name(() => selected() && playback.isCustomTrack(), "active"),
    startAt: /* @__PURE__ */ __name(() => selected() ? playback.startAt() : 0, "startAt"),
    scrollPct: /* @__PURE__ */ __name(() => playback.scrollPct(), "scrollPct"),
    setScrollPct: /* @__PURE__ */ __name((value2) => playback.setScrollPct(value2), "setScrollPct"),
    seekTo: /* @__PURE__ */ __name((ts, opts) => selected() ? playback.seekTo(ts, opts) : 0, "seekTo"),
    songChartTime: /* @__PURE__ */ __name(() => selected() ? playback.songChartTime() : null, "songChartTime"),
    scrubMax: /* @__PURE__ */ __name(() => selected() ? playback.scrubMax() : 0, "scrubMax"),
    now: /* @__PURE__ */ __name(() => playback.now(), "now"),
    onChange: /* @__PURE__ */ __name((listener) => playback.onChange(listener), "onChange")
  };

  // src/coremods/adofai/log.ts
  var PREFIX2 = "[Kanaderu:adofai]";
  var log2 = {
    info(...args) {
      console.info(PREFIX2, ...args);
    },
    warn(...args) {
      console.warn(PREFIX2, ...args);
    },
    error(...args) {
      console.error(PREFIX2, ...args);
    }
  };

  // src/coremods/adofai/runtime/persist.ts
  var DB_NAME = "kanaderu-adofai";
  var STORE = "session";
  var KEY = "current";
  var dbPromise = null;
  function openDb() {
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => {
          dbPromise = null;
          reject(req.error || new Error("IndexedDB open failed"));
        };
      });
    }
    return dbPromise;
  }
  __name(openDb, "openDb");
  async function saveSession(session) {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(session, KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error("IndexedDB save failed"));
    });
  }
  __name(saveSession, "saveSession");
  async function loadSession() {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error || new Error("IndexedDB load failed"));
    });
  }
  __name(loadSession, "loadSession");
  async function clearSession() {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).delete(KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error("IndexedDB clear failed"));
    });
  }
  __name(clearSession, "clearSession");

  // src/coremods/adofai/ui/import-ui.ts
  var LEVEL_ID = "adofai-level";
  var SONG_ID = "adofai-song";
  var STATUS_ID = "adofai-status";
  var DIALOG_ID = "adofai-import";
  var OPEN_ID = "adofai-import-open";
  var mounted = false;
  var dialog = null;
  var openButton = null;
  var statusText2 = "Load a chart, then pick it from the Song mode list.";
  var statusVars;
  function errorText(err) {
    return t(err instanceof Error ? err.message : String(err));
  }
  __name(errorText, "errorText");
  function paintStatus() {
    const el = document.getElementById(STATUS_ID);
    if (el) el.textContent = t(statusText2, statusVars);
  }
  __name(paintStatus, "paintStatus");
  function setStatus(text, vars) {
    statusText2 = text;
    statusVars = vars;
    paintStatus();
  }
  __name(setStatus, "setStatus");
  function showLoaded() {
    if (!state.chart) return;
    const holds = state.chart.notes.filter((n) => n.kind === "hold").length;
    const song = state.songName || state.chart.songFilename || t("no song yet");
    setStatus(
      "{title}\\n{count} notes, {holds} holds\\nSong: {song}\\nChoose this chart at the top of the Song mode list.",
      {
        title: state.chart.song || t("Untitled"),
        count: state.chart.notes.length,
        holds,
        song
      }
    );
  }
  __name(showLoaded, "showLoaded");
  function chartSummary() {
    if (!state.chart) return "no chart";
    const holds = state.chart.notes.filter((n) => n.kind === "hold").length;
    return (state.chart.song || "Untitled") + ", " + state.chart.notes.length + " notes, " + holds + " holds";
  }
  __name(chartSummary, "chartSummary");
  async function persistCurrent() {
    try {
      if (!state.chart) {
        await clearSession();
        return;
      }
      const bytes = state.songBytes ? state.songBytes.buffer.slice(state.songBytes.byteOffset, state.songBytes.byteOffset + state.songBytes.byteLength) : null;
      await saveSession({
        chart: state.chart,
        songName: state.songName,
        songBytes: bytes
      });
    } catch (err) {
      log2.error("Could not persist the loaded chart", err);
    }
  }
  __name(persistCurrent, "persistCurrent");
  var levelRevision = 0;
  var audioRevision = 0;
  function invalidateImports() {
    levelRevision++;
    audioRevision++;
  }
  __name(invalidateImports, "invalidateImports");
  async function restoreSession() {
    if (state.chart || state.songBytes) return;
    const level = levelRevision;
    const audio = audioRevision;
    const current3 = /* @__PURE__ */ __name(() => mounted && level === levelRevision && audio === audioRevision, "current");
    try {
      const saved = await loadSession();
      if (!current3() || !saved?.chart) return;
      const songBytes = saved.songBytes ? new Uint8Array(saved.songBytes) : null;
      const buffer = songBytes ? await decodeSong(songBytes) : null;
      if (!current3()) return;
      commitImport({ chart: saved.chart, songName: saved.songName || "", songBytes, buffer });
      showLoaded();
      log2.info("Restored saved chart", chartSummary(), state.songName ? "song " + state.songName : "no song");
    } catch (err) {
      if (!current3()) return;
      setStatus("Could not restore the saved chart.");
      log2.error("Could not restore the saved chart", err);
    }
  }
  __name(restoreSession, "restoreSession");
  async function saveImport(changes) {
    commitImport(changes);
    showLoaded();
    await persistCurrent();
  }
  __name(saveImport, "saveImport");
  async function loadChartText(text) {
    levelRevision++;
    await saveImport({ chart: buildTimeline(parseAdoFai(text)) });
    log2.info("Loaded chart", chartSummary());
  }
  __name(loadChartText, "loadChartText");
  async function importAudio(bytes, name, request) {
    if (request !== audioRevision) return;
    const buffer = await decodeSong(bytes);
    if (request !== audioRevision) return;
    await saveImport({ songBytes: bytes, songName: name, buffer });
    log2.info("Loaded song", name, buffer ? buffer.duration.toFixed(2) + "s" : "decode pending");
  }
  __name(importAudio, "importAudio");
  function loadSongBytes(bytes, name) {
    return importAudio(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), name || "song.ogg", ++audioRevision);
  }
  __name(loadSongBytes, "loadSongBytes");
  async function onLevel(ev) {
    const input = ev.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    const level = ++levelRevision;
    const audio = audioRevision;
    try {
      setStatus("Reading {name}\\u2026", { name: file.name });
      if (/\\.zip$/i.test(file.name)) {
        const files = await unzip(await file.arrayBuffer());
        if (level !== levelRevision) return;
        const { chart: chart2, ogg } = pickLevelFiles(files);
        if (ogg && audio === audioRevision) {
          const request = ++audioRevision;
          const buffer = await decodeSong(ogg.data);
          if (level !== levelRevision) return;
          if (request === audioRevision) {
            await saveImport({ chart: chart2, songBytes: ogg.data, songName: ogg.name, buffer });
            return;
          }
        }
        await saveImport({ chart: chart2 });
      } else {
        const text = await file.text();
        if (level !== levelRevision) return;
        await saveImport({ chart: buildTimeline(parseAdoFai(text)) });
      }
      log2.info("Loaded level", file.name, chartSummary());
    } catch (err) {
      if (level !== levelRevision) return;
      setStatus("Could not load level: {error}", { error: errorText(err) });
      log2.error("Could not load level", file.name, err);
    }
  }
  __name(onLevel, "onLevel");
  async function onSong(ev) {
    const input = ev.target;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    const request = ++audioRevision;
    try {
      await importAudio(new Uint8Array(await file.arrayBuffer()), file.name, request);
    } catch (err) {
      if (request !== audioRevision) return;
      setStatus("Could not decode song: {error}", { error: errorText(err) });
      log2.error("Could not decode song", file.name, err);
    }
  }
  __name(onSong, "onSong");
  async function clearChart() {
    invalidateImports();
    commitImport({ chart: null, songBytes: null, buffer: null, songName: "" });
    setStatus("Chart cleared. Vanilla Kanaderu is active.");
    try {
      await clearSession();
    } catch (err) {
      log2.error("Could not clear the saved chart", err);
    }
    log2.info("Cleared chart and song");
  }
  __name(clearChart, "clearChart");
  function setButtonLabel(id, label3) {
    const button = document.getElementById(id);
    if (button) button.textContent = label3;
  }
  __name(setButtonLabel, "setButtonLabel");
  function refreshImportUi() {
    if (openButton) openButton.textContent = "ADOFAI";
    const heading = dialog?.querySelector("p");
    if (heading) heading.textContent = t("ADOFAI chart");
    setButtonLabel("adofai-load-level", t("Load level"));
    setButtonLabel("adofai-load-song", t("Load song"));
    setButtonLabel("adofai-clear", t("Clear chart"));
    setButtonLabel("adofai-import-close", t("Close"));
    if (state.chart && typeof statusText2 === "string" && statusText2.startsWith("{title}")) {
      showLoaded();
      return;
    }
    paintStatus();
  }
  __name(refreshImportUi, "refreshImportUi");
  function openImportUi(api) {
    if (dialog) api.ui.openDialog(dialog);
  }
  __name(openImportUi, "openImportUi");
  function mountImportUi(api) {
    if (mounted) return;
    if (!openButton) {
      openButton = api.ui.cloneFooterButton("ADOFAI", OPEN_ID);
      openButton.addEventListener("click", () => openImportUi(api));
      api.ui.insertFooterButton(openButton);
    }
    const parts = api.ui.cloneDialog(DIALOG_ID, t("ADOFAI chart"));
    dialog = parts.box;
    const loadLevel = api.ui.cloneButton(t("Load level"), "adofai-load-level");
    const loadSong = api.ui.cloneButton(t("Load song"), "adofai-load-song");
    const clear = api.ui.cloneButton(t("Clear chart"), "adofai-clear");
    const status = api.ui.statusText(STATUS_ID);
    statusText2 = state.chart ? statusText2 : "Load a chart, then pick it from the Song mode list.";
    statusVars = void 0;
    const levelInput = api.ui.hiddenFileInput(LEVEL_ID, ".zip,.adofai,application/zip");
    const songInput = api.ui.hiddenFileInput(SONG_ID, ".ogg,.wav,audio/ogg,audio/wav,audio/wave,audio/x-wav");
    const loadRow = document.createElement("div");
    loadRow.className = "bt";
    loadRow.append(loadLevel, loadSong);
    const clearRow = document.createElement("div");
    clearRow.className = "bt";
    clearRow.style.marginTop = "10px";
    clearRow.appendChild(clear);
    status.style.marginTop = "12px";
    parts.body.append(loadRow, clearRow, status, levelInput, songInput);
    const close = api.ui.cloneButton(t("Close"), "adofai-import-close");
    close.classList.add("k");
    close.addEventListener("click", () => {
      if (dialog) api.ui.closeDialog(dialog);
    });
    parts.actions.appendChild(close);
    loadLevel.addEventListener("click", () => levelInput.click());
    loadSong.addEventListener("click", () => songInput.click());
    clear.addEventListener("click", () => {
      void clearChart();
    });
    levelInput.addEventListener("change", (event) => {
      void onLevel(event);
    });
    songInput.addEventListener("change", (event) => {
      void onSong(event);
    });
    mounted = true;
    if (state.chart) showLoaded();
    else paintStatus();
  }
  __name(mountImportUi, "mountImportUi");
  function unmountImportUi() {
    invalidateImports();
    dialog?.remove();
    openButton?.remove();
    dialog = null;
    openButton = null;
    mounted = false;
  }
  __name(unmountImportUi, "unmountImportUi");

  // src/coremods/adofai/debug-api.ts
  function exposeDebugApi(loader) {
    const api = {
      state,
      get setNoFail() {
        return loader.use("qol")?.setNoFail;
      },
      get setAutoplay() {
        return loader.use("qol")?.setAutoplay;
      },
      get setCombo() {
        return loader.use("qol")?.setCombo;
      },
      get setNailSfx() {
        return loader.use("qol")?.setNailSfx;
      },
      get setHammerSfx() {
        return loader.use("qol")?.setHammerSfx;
      },
      get setBgSfx() {
        return loader.use("qol")?.setBgSfx;
      },
      get setMuteSfx() {
        return loader.use("qol")?.setMuteSfx;
      },
      parseAdoFai,
      buildTimeline,
      unzip,
      loadText(text) {
        return loadChartText(text);
      },
      loadSongBytes(bytes, name) {
        return loadSongBytes(bytes, name);
      },
      seekTo(ts, opts) {
        return adofaiService.seekTo(ts, opts);
      },
      songChartTime() {
        return adofaiService.songChartTime();
      },
      setScrollPct(v) {
        return adofaiService.setScrollPct(v);
      }
    };
    window.__adofaiMod = api;
  }
  __name(exposeDebugApi, "exposeDebugApi");
  function hideDebugApi() {
    try {
      delete window.__adofaiMod;
    } catch {
      window.__adofaiMod = void 0;
    }
  }
  __name(hideDebugApi, "hideDebugApi");

  // src/coremods/adofai/index.ts
  var adofaiMod = {
    id: "adofai",
    name: "ADOFAI Importer",
    version: "1.0.0",
    load(api) {
      const custom = api.use("custom");
      if (!custom) throw new Error("Custom song service unavailable");
      try {
        connect(custom, () => {
          setStatus("Load an ADOFAI chart, then choose it from the song list.");
          openImportUi(api);
        });
        mountImportUi(api);
      } catch (error) {
        disconnect();
        unmountImportUi();
        throw error;
      }
      api.provide(adofaiService);
      exposeDebugApi(api);
      if (api.original("i18nDom")) {
        api.hook("i18nDom", (next) => {
          next();
          refreshImportUi();
        });
      }
      log2.info("Importer loaded");
      void restoreSession();
    },
    unload() {
      disconnect();
      unmountImportUi();
      hideDebugApi();
      log2.info("Importer unloaded");
    }
  };

  // src/modloader/services.ts
  var services = /* @__PURE__ */ new Map();
  function provideService(id, service) {
    services.set(id, service);
  }
  __name(provideService, "provideService");
  var _ScopedService = class _ScopedService {
    constructor(create) {
      this.instances = /* @__PURE__ */ new WeakMap();
      this.create = create;
    }
    forConsumer(signal) {
      if (!this.instances.has(signal)) this.instances.set(signal, this.create(signal));
      return this.instances.get(signal);
    }
  };
  __name(_ScopedService, "ScopedService");
  var ScopedService = _ScopedService;
  function useService(id, signal) {
    if (signal.aborted) return void 0;
    const service = services.get(id);
    return service instanceof ScopedService ? service.forConsumer(signal) : service;
  }
  __name(useService, "useService");
  function dropService(id) {
    services.delete(id);
  }
  __name(dropService, "dropService");

  // src/coremods/custom/log.ts
  var PREFIX3 = "[Kanaderu:custom]";
  var log3 = {
    info(...args) {
      console.info(PREFIX3, ...args);
    },
    warn(...args) {
      console.warn(PREFIX3, ...args);
    },
    error(...args) {
      console.error(PREFIX3, ...args);
    }
  };

  // src/coremods/custom/notes.ts
  function chartNotes(notes2) {
    return notes2;
  }
  __name(chartNotes, "chartNotes");

  // src/coremods/custom/runtime/constants.ts
  var SCROLL_BPM = 120;
  var BOARD_SEC = 8 * 60 / SCROLL_BPM;
  var MAX_SECONDS = 24 * 60 * 60;
  var SCROLL_MIN = 10;
  var SCROLL_MAX = 1e4;
  var SCROLL_SLIDER_MIN = 25;
  var SCROLL_SLIDER_MAX = 400;

  // src/coremods/custom/types.ts
  function validateDuration(seconds) {
    if (!Number.isFinite(seconds) || Math.abs(seconds) > MAX_SECONDS) {
      throw new RangeError("Custom song exceeds the 24-hour limit");
    }
  }
  __name(validateDuration, "validateDuration");
  function normalizeChart(input) {
    const { song, artist = "", author = "", pitch = 1, volume = 1 } = input;
    let endTime = input.endTime ?? 0;
    if (typeof song !== "string" || typeof artist !== "string" || typeof author !== "string" || !Array.isArray(input.notes) || !Number.isFinite(endTime) || !Number.isFinite(pitch) || pitch <= 0 || !Number.isFinite(volume) || volume < 0) throw new Error("Invalid custom chart");
    validateDuration(endTime);
    const notes2 = input.notes.map((note, i) => {
      const end = note.kind === "hold" ? note.end : note.t;
      if (!Number.isFinite(note.t) || !Number.isFinite(end) || end < note.t || note.scale !== void 0 && (!Number.isFinite(note.scale) || note.scale <= 0) || (note.kind === "hold" ? (note.type ?? 4) !== 4 : note.kind !== "tap" || ![1, 2, 3].includes(note.type ?? 1))) {
        throw new Error("Invalid custom note at index " + i);
      }
      validateDuration(note.t);
      validateDuration(end);
      endTime = Math.max(endTime, end);
      return { ...note };
    });
    notes2.sort((a, b) => a.t - b.t);
    let release = -Infinity;
    for (const note of notes2) {
      if (note.kind !== "hold") continue;
      if (note.t < release) throw new Error("Overlapping holds are not supported");
      release = note.end;
    }
    return { song, artist, author, pitch, volume, notes: notes2, endTime: Math.max(0, endTime) };
  }
  __name(normalizeChart, "normalizeChart");

  // src/coremods/custom/runtime/state.ts
  var state2 = {
    chart: null,
    songBytes: null,
    sourceId: null,
    buffer: null,
    source: null,
    songStarted: false,
    decoding: false,
    active: false,
    lastBoard: 0,
    endTime: 0,
    ac: null,
    startAt: 0,
    songChart0: 0,
    songCtx0: 0,
    scrollPct: 100,
    scrollDirty: false,
    wantCustom: false,
    relayout: false
  };
  var captured = { ac: null };
  var listeners = /* @__PURE__ */ new Set();
  function onChange(listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }
  __name(onChange, "onChange");
  function notifyChange(reason) {
    for (const listener of listeners) {
      try {
        listener(reason);
      } catch (error) {
        console.error("[Kanaderu:custom] Listener failed", error);
      }
    }
  }
  __name(notifyChange, "notifyChange");

  // src/coremods/custom/runtime/clock.ts
  var holdChart = null;
  var holdNotes = [];
  function chartHolds() {
    if (!state2.chart) {
      holdChart = null;
      holdNotes = [];
      return holdNotes;
    }
    if (holdChart !== state2.chart) {
      holdChart = state2.chart;
      holdNotes = state2.chart.notes.filter((note) => note.kind === "hold");
    }
    return holdNotes;
  }
  __name(chartHolds, "chartHolds");
  function nowSafe() {
    try {
      return readNow();
    } catch {
      const api = debugApi();
      return api && typeof api.t === "number" ? api.t : 0;
    }
  }
  __name(nowSafe, "nowSafe");
  function visualTime(ts) {
    if (!state2.chart) return ts;
    let shift = 0;
    for (const note of chartHolds()) {
      if (ts <= note.t) break;
      if (ts < note.end) return ts - shift - (ts - note.t);
      shift += note.end - note.t;
    }
    return ts - shift;
  }
  __name(visualTime, "visualTime");
  function clearAt() {
    const noteEnd = (state2.endTime || 0) + 1.2;
    const songEnd2 = songDuration();
    return songEnd2 > 0 ? Math.max(noteEnd, songEnd2 + 0.15) : noteEnd;
  }
  __name(clearAt, "clearAt");
  function songStillPlaying() {
    if (!state2.source || !state2.buffer) return false;
    const ctx = getAc() || state2.ac;
    if (!ctx) return false;
    return nowSafe() < songDuration() - 0.02;
  }
  __name(songStillPlaying, "songStillPlaying");
  function scrubMax() {
    if (!state2.chart) return 0;
    return Math.max(songDuration(), state2.chart.endTime || 0, 1e-3);
  }
  __name(scrubMax, "scrubMax");
  function markPassed(ts) {
    if (state2.chart) {
      for (const src of state2.chart.notes) {
        const end = src.kind === "hold" ? src.end : src.t;
        src.autoHit = end < ts - 0.01;
        src.seen = src.autoHit ? 1 : 0;
      }
    }
    for (const note of chartNotes(getNotes())) {
      if (!note.custom || !note.custom.autoHit) continue;
      note.st = note.st || 1;
      note.hd = 0;
      note.y = 0;
      if (note.g) note.g.position.y = note.y;
    }
  }
  __name(markPassed, "markPassed");
  function rebuildAt(ts) {
    callHeldOff();
    for (const board2 of getBoards().slice()) callFreeRow(board2);
    setBoards([]);
    setNotes([]);
    const board = boardOf(Math.max(0, ts));
    state2.scrollDirty = false;
    setNextB(Math.max(-2, board - 2));
    const stage = Math.max(0, Math.floor(Math.max(0, ts) / BOARD_SEC));
    setCur(stage);
    setMade(stage);
    callPicReset(pictureStage(stage));
    try {
      callLabel();
    } catch {
    }
    callGrow(ts);
    markPassed(ts);
    syncScroll(ts);
  }
  __name(rebuildAt, "rebuildAt");
  function setClock(ts) {
    setSimT(ts);
    setClkP(0);
    try {
      setLatV(-1);
    } catch {
    }
    const ctx = getAc();
    if (ctx) {
      setClkA(ctx.currentTime);
      const lat = readLatency();
      setT0(ctx.currentTime - ts - lat);
    }
    const pause = getPz();
    if (pause) pause.ts = ts;
  }
  __name(setClock, "setClock");
  function seekTo(raw, opts) {
    return applySeek(raw, opts, false);
  }
  __name(seekTo, "seekTo");
  function restoreStart() {
    if (state2.startAt > 0.05) applySeek(state2.startAt, { resume: true }, true);
  }
  __name(restoreStart, "restoreStart");
  function applySeek(raw, opts, restoring) {
    const max = scrubMax();
    const ts = Math.max(0, Math.min(max || 0, Number(raw) || 0));
    if (!state2.chart) return 0;
    const mode2 = getMode();
    if (!state2.active || mode2 !== "play" && mode2 !== "wait" && mode2 !== "pause") {
      state2.startAt = ts;
      notifyChange();
      return ts;
    }
    const before = mode2 === "pause" ? getPz()?.ts ?? nowSafe() : nowSafe();
    const resumeAfter = opts && opts.resume != null ? !!opts.resume : mode2 === "play" || mode2 === "wait";
    if (mode2 === "play" || mode2 === "wait") {
      try {
        callPauseRun();
      } catch {
      }
    }
    stopSong();
    rebuildAt(ts);
    setClock(ts);
    state2.songStarted = false;
    state2.startAt = ts;
    if (resumeAfter) {
      try {
        callAudioOn();
      } catch {
      }
      setMode("play");
      setClock(ts);
      setPz(null);
      gameHud();
      startSong(nowSafe());
    } else {
      const pause = getPz();
      if (pause) pause.ts = ts;
    }
    notifyChange(!restoring && Math.abs(ts - before) > 1e-3 ? "seek" : void 0);
    return ts;
  }
  __name(applySeek, "applySeek");

  // src/coremods/custom/runtime/spawn.ts
  function pictureStage(n) {
    const last = lastPicture() ?? n;
    const stage = Number(n);
    if (!Number.isFinite(stage)) return 0;
    return Math.max(0, Math.min(stage, last));
  }
  __name(pictureStage, "pictureStage");
  function scrollScale() {
    return state2.scrollPct / 100;
  }
  __name(scrollScale, "scrollScale");
  function boardSec() {
    return BOARD_SEC / scrollScale();
  }
  __name(boardSec, "boardSec");
  function boardOf(time) {
    return Math.max(0, Math.floor(Math.max(0, visualTime(time)) / boardSec()));
  }
  __name(boardOf, "boardOf");
  var boardIndex = null;
  function notesForBoard(i) {
    if (!state2.chart) return [];
    if (!boardIndex || boardIndex.chart !== state2.chart || boardIndex.pct !== state2.scrollPct) {
      const map = /* @__PURE__ */ new Map();
      for (const n of state2.chart.notes) {
        const b = boardOf(n.t);
        if (!map.has(b)) map.set(b, []);
        map.get(b).push(n);
      }
      boardIndex = { chart: state2.chart, pct: state2.scrollPct, map };
    }
    return boardIndex.map.get(i) || [];
  }
  __name(notesForBoard, "notesForBoard");
  function scrollSpeed() {
    return getSpb() * SCROLL_BPM / 60 * scrollScale();
  }
  __name(scrollSpeed, "scrollSpeed");
  function clampScroll(value2) {
    const n = Number(value2);
    if (!Number.isFinite(n)) return state2.scrollPct;
    return Math.round(Math.max(SCROLL_MIN, Math.min(SCROLL_MAX, n)));
  }
  __name(clampScroll, "clampScroll");
  function refreshLastBoard() {
    if (!state2.chart) return;
    state2.lastBoard = boardOf(Math.max(state2.chart.endTime, songDuration())) + 2;
  }
  __name(refreshLastBoard, "refreshLastBoard");
  function setScrollPct(value2) {
    const next = clampScroll(value2);
    if (next !== state2.scrollPct) {
      state2.scrollPct = next;
      refreshLastBoard();
      if (state2.active) state2.scrollDirty = true;
      notifyChange();
    }
    return next;
  }
  __name(setScrollPct, "setScrollPct");
  function spawnCustomNail(board, i, src) {
    const ty = src.type || (src.kind === "hold" ? 4 : 1);
    const l = 0;
    const S = readNsOf(i, 1.42);
    const n = getNt()[ty];
    const old = ty === 4;
    const f = 1;
    const THREE2 = three();
    const g = new THREE2.Group();
    const nailG2 = getNailG();
    const m = new THREE2.Mesh(old ? getOldN().g : nailG2[ty].g, getMn()[ty]);
    const h = new THREE2.Mesh(old ? getOldN().h : nailG2[ty].h, getMh()[ty]);
    m.castShadow = h.castShadow = true;
    m.receiveShadow = true;
    g.add(m, h);
    const fat = getFat();
    g.scale.set(S * fat, S * f, S * fat);
    const x = -(i * getBb()) * getSpb();
    const y0 = old ? getOld() * n.h * S : n.h * S * f;
    g.position.set(x, y0, 0);
    if (!old) g.rotation.set((callRnd() - 0.5) * 0.07, callRnd() * 6.28, (callRnd() - 0.5) * 0.07);
    const lines2 = getLines();
    if (lines2 && lines2[l]) lines2[l].add(g);
    const q = { t: src.t, kb: 0, k: ty, l, g, b: m, h, x, S, f, st: 0, y: y0, y0, bd: board, pk: board.pl[l], tp: src.t };
    if (old) {
      q.t0 = q.t;
      callDent(board.pl[l].M, x - board.x, 0, 0.15 * S * fat, 0.5);
    }
    getNotes().push(q);
    board.ns.push(q);
    return q;
  }
  __name(spawnCustomNail, "spawnCustomNail");
  var scrollSeen = /* @__PURE__ */ new Set();
  function syncScroll(ts) {
    const speed = scrollSpeed();
    const x = visualTime(ts) * speed;
    scrollSeen.clear();
    for (const board of getBoards()) {
      for (const plank of board.pl) {
        const line = plank.m && plank.m.parent;
        if (line && !scrollSeen.has(line)) {
          line.position.x = x;
          scrollSeen.add(line);
        }
      }
    }
  }
  __name(syncScroll, "syncScroll");
  function relayoutScroll(ts) {
    state2.scrollDirty = false;
    const saved = /* @__PURE__ */ new Map();
    for (const note of chartNotes(getNotes())) {
      if (!note.custom) continue;
      saved.set(note.custom, note);
      if (note.bend) {
        for (const mesh of [note.b, note.h]) {
          mesh.userData.kept = mesh.userData.own;
          mesh.userData.own = 0;
        }
      }
    }
    const held = getHams().map((h) => h.u.hold && h.u.hold.custom);
    let hp = 0;
    const speed = scrollSpeed();
    const here = -ts * speed;
    const lines2 = getLines();
    const md = getMd();
    const current3 = getBoards().find((b) => lines2 && lines2[0] && Math.abs(b.x + lines2[0].position.x) <= md.L / 2);
    if (current3 && current3.pl[0]) hp = current3.pl[0].hp || 0;
    for (const board of getBoards().slice()) callFreeRow(board);
    setBoards([]);
    setNotes([]);
    setNextB(Math.max(-2, boardOf(Math.max(0, ts)) - 2));
    for (const src of held) if (src) setNextB(Math.min(getNextB(), boardOf(src.t)));
    state2.relayout = true;
    try {
      callGrow(ts);
    } finally {
      state2.relayout = false;
    }
    for (const note of chartNotes(getNotes())) {
      const old = note.custom ? saved.get(note.custom) : void 0;
      if (!old) {
        if (note.custom && note.custom.t < ts - 0.2) {
          note.st = note.custom.seen || 1;
          note.y = 0;
          note.g.position.y = 0;
          if (note.k === 4) note.g.visible = false;
        }
        continue;
      }
      for (const key of ["st", "y", "hd", "pd", "th", "s0", "snd", "pon", "free", "late", "fly", "bend", "dr"]) {
        if (old[key] !== void 0) note[key] = old[key];
      }
      note.g.position.y = old.g.position.y;
      note.g.rotation.copy(old.g.rotation);
      if (note.fly) {
        note.g.position.x = old.g.position.x + (note.x - old.x);
        note.g.position.z = old.g.position.z;
        note.g.visible = old.g.visible;
      }
      if (note.st === 1 && note.k !== 4) note.b.geometry = getNailG()[note.k].S;
      if (note.bend) {
        for (const [from, to] of [[old.b, note.b], [old.h, note.h]]) {
          if (from.userData.kept) {
            to.geometry = from.geometry;
            to.userData.own = 1;
            from.userData.kept = 0;
          }
        }
      }
    }
    for (const old of saved.values()) {
      for (const mesh of [old.b, old.h]) {
        if (mesh.userData.kept) {
          mesh.geometry.dispose();
          mesh.userData.kept = 0;
        }
      }
    }
    getHams().forEach((h, l) => {
      if (!held[l]) return;
      const note = chartNotes(getNotes()).find((n) => n.custom === held[l]);
      h.u.hold = note || null;
    });
    if (hp) {
      const board = getBoards().find((b) => Math.abs(b.x - here) <= md.L / 2);
      if (board && board.pl[0]) board.pl[0].hp = hp;
    }
    syncScroll(ts);
  }
  __name(relayoutScroll, "relayoutScroll");
  function hookedAddRow(i, origAddRow) {
    const board = origAddRow(i);
    if (!state2.active || i < 0) return board;
    const wanted = notesForBoard(i);
    const spawned = [];
    for (const note of getNotes()) if (note.bd === board) spawned.push(note);
    while (spawned.length < wanted.length) {
      spawned.push(spawnCustomNail(board, i, wanted[spawned.length]));
    }
    const speed = scrollSpeed();
    for (let k = 0; k < spawned.length; k++) {
      const note = spawned[k];
      const src = wanted[k];
      if (!src) continue;
      note.t = src.kind === "hold" ? src.end : src.t;
      note.tp = src.t;
      note.t0 = src.t;
      note.kb = src.t * SCROLL_BPM / 60;
      note.x = -visualTime(src.t) * speed;
      note.g.position.x = note.x;
      note.custom = src;
      if (src.scale) note.g.scale.multiplyScalar(src.scale);
    }
    spawned.sort((a, b) => a.tp - b.tp);
    getNotes().sort((a, b) => a.tp - b.tp);
    return board;
  }
  __name(hookedAddRow, "hookedAddRow");

  // src/coremods/custom/runtime/audio.ts
  function wrapAudioContexts() {
    wrapAudioContext("AudioContext");
    wrapAudioContext("webkitAudioContext");
  }
  __name(wrapAudioContexts, "wrapAudioContexts");
  function wrapAudioContext(name) {
    const Orig = window[name];
    if (!Orig || Orig.__kanaderuWrapped) return;
    const Wrapped = /* @__PURE__ */ __name(function(...args) {
      const ctx = new Orig(...args);
      captured.ac = ctx;
      state2.ac = ctx;
      return ctx;
    }, "Wrapped");
    Wrapped.prototype = Orig.prototype;
    Wrapped.__kanaderuWrapped = true;
    try {
      window[name] = Wrapped;
    } catch (err) {
      log3.warn("Could not wrap", name, err);
    }
  }
  __name(wrapAudioContext, "wrapAudioContext");
  function gameAc() {
    const live = getAc();
    if (live) return live;
    return state2.ac || captured.ac;
  }
  __name(gameAc, "gameAc");
  async function decode(bytes) {
    const ctx = gameAc();
    if (!ctx) return null;
    return ctx.decodeAudioData(new Uint8Array(bytes).buffer);
  }
  __name(decode, "decode");
  var generation = 0;
  function startSong(ts) {
    const ctx = gameAc();
    if (!ctx || state2.songStarted) return;
    if (!state2.buffer) {
      if (state2.songBytes && !state2.decoding) {
        state2.decoding = true;
        const request = generation;
        decode(state2.songBytes).then((buffer) => {
          if (generation !== request || !buffer) return;
          validateDuration(buffer.duration / (state2.chart?.pitch ?? 1));
          state2.buffer = buffer;
          refreshLastBoard();
          if (state2.active) startSong(nowSafe());
        }).catch((err) => {
          if (generation !== request) return;
          state2.songBytes = null;
          log3.error("Could not decode song during playback", err);
        }).finally(() => {
          if (generation === request) state2.decoding = false;
        });
      }
      return;
    }
    if (ctx.state !== "running") ctx.resume().catch(() => 0);
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = state2.buffer;
    src.playbackRate.value = state2.chart ? state2.chart.pitch : 1;
    gain.gain.value = state2.chart ? state2.chart.volume : 1;
    src.connect(gain);
    try {
      gain.connect(getBusMus() || ctx.destination);
    } catch {
      gain.connect(ctx.destination);
    }
    const pitch = state2.chart ? state2.chart.pitch : 1;
    const when = ctx.currentTime - ts;
    try {
      if (when >= ctx.currentTime - 0.01) {
        src.start(when);
        state2.songChart0 = 0;
        state2.songCtx0 = when;
      } else {
        src.start(ctx.currentTime, Math.max(0, ts) * pitch);
        state2.songChart0 = Math.max(0, ts);
        state2.songCtx0 = ctx.currentTime;
      }
    } catch {
      src.start();
      state2.songChart0 = Math.max(0, ts);
      state2.songCtx0 = ctx.currentTime;
    }
    state2.source = src;
    state2.songStarted = true;
  }
  __name(startSong, "startSong");
  function songChartTime() {
    const ctx = gameAc();
    if (!ctx || !state2.songStarted) return null;
    if (ctx.currentTime < state2.songCtx0) return 0;
    return state2.songChart0 + (ctx.currentTime - state2.songCtx0);
  }
  __name(songChartTime, "songChartTime");
  function stopSong() {
    generation++;
    state2.decoding = false;
    if (state2.source) {
      try {
        state2.source.stop();
      } catch {
      }
    }
    state2.source = null;
    state2.songStarted = false;
  }
  __name(stopSong, "stopSong");
  function songDuration() {
    if (!state2.buffer) return 0;
    const pitch = state2.chart && state2.chart.pitch ? state2.chart.pitch : 1;
    return state2.buffer.duration / pitch;
  }
  __name(songDuration, "songDuration");

  // src/coremods/custom/start.ts
  var CUSTOM_PREFIX = "kanaderu-custom:";
  function isCustomSong(song) {
    return !!song && typeof song === "object" && typeof song.id === "string" && song.id.startsWith(CUSTOM_PREFIX);
  }
  __name(isCustomSong, "isCustomSong");
  function makeCustomSong() {
    const duration = Math.max(state2.chart ? state2.chart.endTime : 0, songDuration(), 1);
    const byTime = Math.ceil(duration / BOARD_SEC) + 16;
    const boards2 = Math.max(8, (state2.lastBoard || 0) + 8, byTime);
    const maxBoards = Math.ceil(MAX_SECONDS / BOARD_SEC * (SCROLL_MAX / 100)) + 16;
    if (!Number.isSafeInteger(boards2) || boards2 > maxBoards) {
      throw new RangeError("Custom song board count exceeds the supported limit");
    }
    const q0 = [];
    const c = [];
    for (let i = 0; i <= boards2; i++) q0.push(i * 16);
    for (let i = 0; i < boards2; i++) c.push("................");
    const lastEighth = boards2 * 16;
    return {
      id: CUSTOM_PREFIX + state2.sourceId,
      name: state2.chart && state2.chart.song || t("Custom"),
      by: state2.chart && (state2.chart.artist || state2.chart.author) || "",
      h: getSongH(),
      n: boards2,
      bpm: SCROLL_BPM,
      up: 0,
      end: 0,
      q0,
      ev: { [lastEighth]: {} },
      c,
      lh: {},
      loud: {},
      mel: {}
    };
  }
  __name(makeCustomSong, "makeCustomSong");
  function enterSongMode(song) {
    hideSongBox();
    hideSongRanking();
    setSong(song);
    setSongLast(song);
    addSongClass();
    setFresh(false);
  }
  __name(enterSongMode, "enterSongMode");

  // src/coremods/custom/song-list.ts
  var entries = /* @__PURE__ */ new Map();
  function renderRow(entry, reinsert = false) {
    const { api, options, chart: chart2 } = entry;
    if (!entry.parts) {
      if (!document.querySelector("#" + api.GAME_DOM.songList + " ." + api.GAME_DOM.songButtonClass)) return;
      entry.parts = api.ui.cloneSongButton("sg_" + options.id);
      entry.parts.button.addEventListener("click", () => requestPlay(entry));
      reinsert = true;
    }
    const { button, title, by, mark } = entry.parts;
    title.textContent = chart2?.song || api.t(options.title ?? "Custom");
    by.textContent = chart2 ? chart2.artist || chart2.author : api.t(options.hint ?? "");
    mark.textContent = api.t("Custom");
    button.setAttribute("aria-label", [title.textContent, by.textContent, mark.textContent].filter(Boolean).join(" "));
    if (reinsert) api.ui.insertSongButton(button);
  }
  __name(renderRow, "renderRow");
  function refreshRows() {
    for (const entry of entries.values()) renderRow(entry, true);
  }
  __name(refreshRows, "refreshRows");
  function select(entry) {
    if (entry.chart === state2.chart) return;
    if (state2.active || state2.wantCustom) {
      try {
        entry.api.callToTitle();
      } catch (err) {
        entry.api.clearStockSong();
        log3.error("Could not return to title", err);
      }
    }
    stopSong();
    state2.active = state2.wantCustom = false;
    state2.sourceId = entry.chart ? entry.options.id : null;
    state2.chart = entry.chart;
    state2.startAt = 0;
    state2.songBytes = ArrayBuffer.isView(entry.audio) ? entry.audio : null;
    state2.buffer = ArrayBuffer.isView(entry.audio) ? null : entry.audio;
    refreshLastBoard();
    notifyChange();
  }
  __name(select, "select");
  function requestPlay(entry) {
    if (!entry.chart) return entry.options.onEmpty?.();
    select(entry);
    if (entry.api.original("songGo")) entry.api.callSongGo(makeCustomSong());
    else playSong(CUSTOM_PREFIX + entry.options.id);
  }
  __name(requestPlay, "requestPlay");
  function playSong(id) {
    const entry = entries.get(id.slice(CUSTOM_PREFIX.length));
    if (!entry?.chart) return;
    select(entry);
    const { api } = entry;
    try {
      refreshLastBoard();
      const song = makeCustomSong();
      enterSongMode(song);
      state2.wantCustom = true;
      log3.info("Starting custom chart", song.name, "difficulty", song.h);
      api.callStart(song.h);
      if (api.getMode() === "title") throw new Error("Start did not leave the title screen");
    } catch (error) {
      stopSong();
      state2.active = state2.wantCustom = false;
      api.clearStockSong();
      api.setSongLast(null);
      log3.error("Could not start custom song", error);
      try {
        api.callToTitle();
      } catch (err) {
        log3.error("Could not return to title", err);
        notifyChange();
      }
    } finally {
      state2.wantCustom = false;
    }
  }
  __name(playSong, "playSong");
  function registerSource(api, options) {
    const { id } = options;
    if (typeof id !== "string" || !id || entries.has(id)) throw new Error("Missing or duplicate custom source: " + id);
    const entry = { api, options: { ...options }, chart: null, audio: null };
    entries.set(id, entry);
    try {
      renderRow(entry);
    } catch (error) {
      entry.parts?.button.remove();
      entries.delete(id);
      throw error;
    }
    function update(chart2, audio) {
      entry.chart = chart2;
      entry.audio = audio;
      if (state2.sourceId === id || chart2 && !state2.active && !state2.wantCustom) select(entry);
      if (entries.get(id) === entry) renderRow(entry);
    }
    __name(update, "update");
    return {
      set(chart2, audio = null) {
        if (entries.get(id) !== entry) return;
        if (audio && !ArrayBuffer.isView(audio) && typeof audio.getChannelData !== "function") {
          throw new Error("Expected Uint8Array or AudioBuffer");
        }
        const normalized = normalizeChart(chart2);
        if (audio && !ArrayBuffer.isView(audio)) validateDuration(audio.duration / normalized.pitch);
        update(normalized, audio);
      },
      play() {
        if (entries.get(id) === entry) requestPlay(entry);
      },
      clear() {
        if (entries.get(id) === entry) update(null, null);
      },
      dispose() {
        if (entries.get(id) !== entry) return;
        entries.delete(id);
        entry.parts?.button.remove();
        update(null, null);
      }
    };
  }
  __name(registerSource, "registerSource");

  // src/coremods/custom/hooks.ts
  function customPlan() {
    return { c: "", lv: 1, two: false, n: 0, p: -1, up: 2, hb: 0, side: 0, both: false };
  }
  __name(customPlan, "customPlan");
  function resetChartFlags() {
    if (!state2.chart) return;
    state2.scrollDirty = false;
    for (const note of state2.chart.notes) {
      note.autoHit = false;
      note.seen = 0;
    }
  }
  __name(resetChartFlags, "resetChartFlags");
  function takeNextBoard(api) {
    const value2 = api.getNextB();
    api.setNextB(value2 + 1);
    return value2;
  }
  __name(takeNextBoard, "takeNextBoard");
  function endCustomRun(api) {
    stopSong();
    state2.active = false;
    notifyChange();
    try {
      api.callSongEnd();
    } catch (err) {
      log3.error("Could not finish the custom song", err);
    }
  }
  __name(endCustomRun, "endCustomRun");
  function registerCustomHooks(api) {
    api.hook("plan", (next, i) => {
      if (!state2.active) return next(i);
      return customPlan();
    });
    api.hook("chart", (next, i) => {
      if (!state2.active) return next(i);
      return notesForBoard(i).map((n) => [0, n.type || (n.kind === "hold" ? 4 : 1), 0]);
    });
    api.hook("addRow", (next, i) => hookedAddRow(i, next));
    api.hook("grow", (next, ts) => {
      if (!state2.active) return next(ts);
      const B = boardOf(ts);
      const md = api.getMd();
      while (api.getNextB() <= B + md.ahead && api.getNextB() <= state2.lastBoard + md.ahead) {
        api.callAddRow(takeNextBoard(api));
      }
      while (!state2.relayout && api.getBoards().length && api.getBoards()[0].i < B - 2) {
        if (api.getBoards()[0].ns.some((n) => n.hd && !n.st)) break;
        if (chartNotes(api.getBoards()[0].ns).some((n) => n.custom && n.custom.kind === "hold" && !n.st && ts < n.custom.end)) break;
        const b = api.getBoards().shift();
        for (const n of b.ns) if (n.custom && n.st) n.custom.seen = n.st;
        api.callFreeRow(b);
        const live = api.getNotes();
        for (let n = live.length - 1; n >= 0; n--) {
          if (live[n].bd === b) live.splice(n, 1);
        }
      }
    });
    api.hook("drum", (next, ts) => {
      if (!state2.active) return next(ts);
      startSong(ts);
    });
    api.hook("start", (next, h) => {
      stopSong();
      const custom = !!state2.chart && state2.wantCustom;
      state2.wantCustom = false;
      state2.active = custom;
      resetChartFlags();
      if (state2.active) {
        if (!isCustomSong(api.getSong())) enterSongMode(makeCustomSong());
        api.markDebugUsed();
        state2.endTime = state2.chart.endTime;
        refreshLastBoard();
        api.original("buildRun")?.();
      }
      const result = next(h);
      if (state2.active) api.markDebugUsed();
      if (state2.active) restoreStart();
      notifyChange();
      return result;
    });
    api.hook("buildRun", (next) => {
      stopSong();
      resetChartFlags();
      return next();
    });
    api.hook("finish", (next, c) => {
      if (state2.active && c && nowSafe() < clearAt()) return;
      if (state2.active) {
        if (!c || !songStillPlaying()) stopSong();
        endCustomRun(api);
        return;
      }
      if (!c || !songStillPlaying()) stopSong();
      const result = next(c);
      state2.active = false;
      notifyChange();
      return result;
    });
    api.hook("tick", (next, dt) => {
      if (state2.scrollDirty && state2.active && (api.getMode() === "play" || api.getMode() === "wait" || api.getMode() === "pause")) {
        relayoutScroll(nowSafe());
      }
      next(dt);
      if (!state2.active) return;
      const ts = nowSafe();
      syncScroll(ts);
      try {
        api.callPoseHammer(dt, ts);
      } catch {
      }
      notifyChange();
      if (api.getMode() === "play" && ts > clearAt()) endCustomRun(api);
    });
    api.hook("audioOn", (next) => {
      next();
      const ctx = api.getAc();
      if (ctx) state2.ac = ctx;
    });
    api.hook("audioFresh", (next) => {
      next();
      const ctx = api.getAc();
      if (ctx) state2.ac = ctx;
    });
    api.hook("pauseRun", (next) => {
      stopSong();
      return next();
    });
    api.hook("resumeRun", (next) => {
      state2.songStarted = false;
      return next();
    });
    api.hook("boardDone", (next, i) => {
      if (!state2.active) return next(i);
      api.markDebugUsed();
      return next(i);
    });
    api.hook("toTitle", (next) => {
      stopSong();
      state2.active = false;
      state2.wantCustom = false;
      const result = next();
      refreshRows();
      notifyChange();
      return result;
    });
    if (api.original("songGo")) {
      api.hook("songGo", (next, song) => {
        if (isCustomSong(song)) {
          playSong(song.id);
          return;
        }
        state2.wantCustom = false;
        return next(song);
      });
    }
    if (api.original("songEnd")) {
      api.hook("songEnd", (next) => {
        if (state2.active) {
          stopSong();
          state2.active = false;
          notifyChange();
        }
        return next();
      });
    }
    if (api.original("songList")) {
      api.hook("songList", (next, h) => {
        const result = next(h);
        refreshRows();
        return result;
      });
    }
    if (api.original("i18nDom")) {
      api.hook("i18nDom", (next) => {
        next();
        refreshRows();
      });
    }
  }
  __name(registerCustomHooks, "registerCustomHooks");

  // src/coremods/custom/service.ts
  function isCustomTrack(...args) {
    return args.length ? isCustomSong(args[0]) : state2.active;
  }
  __name(isCustomTrack, "isCustomTrack");
  function createService(api, signal) {
    const owned = /* @__PURE__ */ new Set();
    const subscriptions = /* @__PURE__ */ new Set();
    signal.addEventListener("abort", () => {
      for (const unsubscribe of subscriptions) unsubscribe();
      subscriptions.clear();
      for (const source2 of owned) source2.dispose();
      owned.clear();
    }, { once: true });
    return {
      registerSource(options) {
        if (signal.aborted) throw new Error("Cannot register a song after mod unload");
        const source2 = registerSource(api, options);
        owned.add(source2);
        return {
          ...source2,
          dispose() {
            owned.delete(source2);
            source2.dispose();
          }
        };
      },
      decode,
      sourceId: /* @__PURE__ */ __name(() => state2.sourceId, "sourceId"),
      chart: /* @__PURE__ */ __name(() => state2.chart, "chart"),
      isCustomTrack,
      active: /* @__PURE__ */ __name(() => isCustomTrack(), "active"),
      startAt: /* @__PURE__ */ __name(() => state2.startAt, "startAt"),
      scrollPct: /* @__PURE__ */ __name(() => state2.scrollPct, "scrollPct"),
      setScrollPct,
      seekTo,
      songChartTime,
      scrubMax,
      now: nowSafe,
      onChange(listener) {
        if (signal.aborted) throw new Error("Cannot subscribe after mod unload");
        const stop = onChange((reason) => listener(reason));
        subscriptions.add(stop);
        return () => {
          subscriptions.delete(stop);
          stop();
        };
      }
    };
  }
  __name(createService, "createService");

  // src/coremods/custom/index.ts
  var customMod = {
    id: "custom",
    name: "Custom charts",
    version: "1.1.0",
    core: true,
    prepare: wrapAudioContexts,
    load(api) {
      registerCustomHooks(api);
      api.provide(new ScopedService((signal) => createService(api, signal)));
    }
  };

  // src/coremods/qol/autoplay.ts
  function runAutoplay(service, ts) {
    const chart2 = service.chart();
    if (!chart2) return;
    const live = /* @__PURE__ */ new Map();
    for (const note of chartNotes(getNotes())) {
      if (note.custom) live.set(note.custom, note);
    }
    for (const src of chart2.notes) {
      if (src.t > ts) break;
      if (src.autoHit) continue;
      const note = live.get(src);
      if (!note) continue;
      if (note.st || note.hd) {
        src.autoHit = true;
        continue;
      }
      if (!autoHit(note)) break;
      src.autoHit = true;
    }
  }
  __name(runAutoplay, "runAutoplay");
  function autoHit(note) {
    const lane = note.l || 0;
    const hammers = getHams();
    const hammer = hammers[lane] && hammers[lane].u;
    if (!hammer || hammer.hold) return false;
    const ts = note.tp;
    if (note.k === 4) {
      note.hd = 1;
      hammer.hold = note;
      hammer.pid = "custom-auto";
      hammer.tick = 0;
      callPullOn(note, ts);
      return true;
    }
    const ez = readEasy(note.bd.i);
    callDrive(note, ts, hammer, ez);
    return note.st === 1;
  }
  __name(autoHit, "autoHit");

  // src/coremods/qol/score.ts
  var assisted = /* @__PURE__ */ new WeakMap();
  function trackScore(api, service, flags2) {
    let original2 = null;
    let marked = "";
    function restore() {
      if (original2 === null) return;
      const label3 = document.getElementById(api.GAME_DOM.scoreLabel);
      if (label3 && label3.textContent === marked) label3.textContent = original2;
      original2 = null;
    }
    __name(restore, "restore");
    function update(seeked = false) {
      const song = api.getSong();
      if (!song || typeof song !== "object" || !service?.isCustomTrack(song)) return;
      const used = assisted.get(song) ?? { autoplay: false, noFail: false, scrubber: false };
      if (service.isCustomTrack()) {
        used.autoplay || (used.autoplay = flags2.autoplay);
        used.noFail || (used.noFail = flags2.noFail);
        used.scrubber || (used.scrubber = seeked);
      }
      const names = [];
      if (used.autoplay) names.push("Autoplay");
      if (used.noFail) names.push("No Fail");
      if (used.scrubber) names.push("Scrubber");
      if (!names.length) return;
      assisted.set(song, used);
      const label3 = document.getElementById(api.GAME_DOM.scoreLabel);
      if (!label3) return;
      if (original2 === null || label3.textContent !== marked) original2 = label3.textContent ?? "";
      const features = names.length === 1 ? names[0] : names.slice(0, -1).join(", ") + " & " + names[names.length - 1];
      marked = api.t("Score ({features} used)", { features });
      const caption = document.createElement("span");
      caption.style.display = "inline-block";
      caption.style.maxWidth = "50vw";
      caption.style.whiteSpace = "normal";
      caption.style.lineHeight = "1.3";
      caption.style.textWrap = "balance";
      caption.style.overflowWrap = "anywhere";
      if (used.noFail) {
        const [before, after] = marked.split("No Fail");
        const name = document.createElement("span");
        name.style.whiteSpace = "nowrap";
        name.textContent = "No Fail";
        caption.append(before, name, after);
      } else {
        caption.textContent = marked;
      }
      label3.replaceChildren(caption);
    }
    __name(update, "update");
    service?.onChange((reason) => {
      if (reason === "seek") update(true);
    });
    api.hook("start", (next, h) => {
      restore();
      const result = next(h);
      update();
      return result;
    });
    api.hook("toTitle", (next) => {
      restore();
      return next();
    });
    if (api.original("i18nDom")) {
      api.hook("i18nDom", (next) => {
        next();
        update();
      });
    }
    update();
    return { update, restore };
  }
  __name(trackScore, "trackScore");

  // src/coremods/qol/combo.ts
  var ROW_ID = "kanaderu-combo";
  var row = null;
  var label2 = null;
  var value = null;
  var shown = -1;
  function copyBox(from, to) {
    const style = getComputedStyle(from);
    to.style.display = style.display;
    to.style.justifyContent = style.justifyContent;
    to.style.alignItems = style.alignItems;
    to.style.gap = style.gap;
    to.style.marginTop = style.marginTop;
    to.style.paddingRight = style.paddingRight;
  }
  __name(copyBox, "copyBox");
  function copyText(from, to) {
    const style = getComputedStyle(from);
    to.style.fontSize = style.fontSize;
    to.style.letterSpacing = style.letterSpacing;
    to.style.fontVariantNumeric = style.fontVariantNumeric;
    to.style.display = style.display;
    to.style.transformOrigin = style.transformOrigin;
    to.style.willChange = style.willChange;
  }
  __name(copyText, "copyText");
  function mountCombo() {
    const host = document.getElementById("jd");
    const miss = document.getElementById("ms");
    const missLabel = document.getElementById("jl");
    const missValue = document.getElementById("jn");
    if (!host || !miss || !missLabel || !missValue) return;
    if (!row) {
      row = miss.cloneNode(true);
      row.id = ROW_ID;
      const spans = row.querySelectorAll("span");
      label2 = spans[0] || null;
      value = spans[1] || null;
      if (label2) {
        label2.removeAttribute("id");
        label2.textContent = "COMBO";
      }
      if (value) value.removeAttribute("id");
    }
    copyBox(miss, row);
    if (label2) copyText(missLabel, label2);
    if (value) copyText(missValue, value);
    if (row.parentElement !== host) host.appendChild(row);
  }
  __name(mountCombo, "mountCombo");
  function syncCombo(api) {
    mountCombo();
    if (!value) return;
    const next = Math.max(0, api.getStreak() | 0);
    if (next === shown) return;
    shown = next;
    value.textContent = String(next);
  }
  __name(syncCombo, "syncCombo");
  function resetCombo() {
    shown = -1;
  }
  __name(resetCombo, "resetCombo");
  function hideCombo() {
    row?.remove();
    row = null;
    label2 = null;
    value = null;
    shown = -1;
  }
  __name(hideCombo, "hideCombo");

  // src/coremods/qol/sfx.ts
  var sfxState = {
    nailSfx: true,
    hammerSfx: true,
    bgSfx: true,
    muteSfx: false
  };
  var madeSound = false;
  var sfxScope = "";
  function markMadeSound() {
    madeSound = true;
    queueMicrotask(() => {
      madeSound = false;
    });
  }
  __name(markMadeSound, "markMadeSound");
  function clearMadeSound() {
    madeSound = false;
  }
  __name(clearMadeSound, "clearMadeSound");
  function setSfxScope(scope) {
    sfxScope = scope;
  }
  __name(setSfxScope, "setSfxScope");
  function sfxKind(k, bus) {
    if (madeSound || sfxScope === "bg") return "bg";
    try {
      if (calibrationActive()) return "music";
      if (bus && bus === getBusMus()) return "music";
    } catch {
    }
    const mode2 = getMode();
    if (mode2 === "title" || mode2 === "result" || mode2 === "pull") return "bg";
    const key = String(k || "");
    if (SFX_KEYS.nail.test(key) || SFX_KEYS.nailExact.has(key)) return "nail";
    if (SFX_KEYS.hammer.has(key)) return "hammer";
    return "bg";
  }
  __name(sfxKind, "sfxKind");
  function shouldMuteSfx(k, bus) {
    const kind = sfxKind(k, bus);
    if (kind === "music") return false;
    if (sfxState.muteSfx) return true;
    if (kind === "nail") return !sfxState.nailSfx;
    if (kind === "hammer") return !sfxState.hammerSfx;
    return !sfxState.bgSfx;
  }
  __name(shouldMuteSfx, "shouldMuteSfx");
  function setMuteSfx(on) {
    sfxState.muteSfx = !!on;
  }
  __name(setMuteSfx, "setMuteSfx");

  // src/coremods/qol/storage.ts
  var KEY2 = "kanaderu-qol";
  var defaultQolSettings = {
    noFail: false,
    autoplay: false,
    combo: true,
    nailSfx: true,
    hammerSfx: true,
    bgSfx: true,
    muteSfx: false,
    scrollPct: 100
  };
  var current2 = { ...defaultQolSettings };
  function asBool(value2, fallback) {
    return typeof value2 === "boolean" ? value2 : fallback;
  }
  __name(asBool, "asBool");
  function asScroll(value2, fallback) {
    const n = typeof value2 === "number" ? value2 : Number(value2);
    return Number.isFinite(n) ? n : fallback;
  }
  __name(asScroll, "asScroll");
  function readLegacyFlag(key) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === "1") return true;
      if (raw === "0") return false;
    } catch {
    }
    return null;
  }
  __name(readLegacyFlag, "readLegacyFlag");
  function readLegacyScroll() {
    try {
      const raw = localStorage.getItem("adofai-scroll-pct");
      if (raw == null || raw === "") return null;
      const n = Number(raw);
      return Number.isFinite(n) ? n : null;
    } catch {
      return null;
    }
  }
  __name(readLegacyScroll, "readLegacyScroll");
  function normalize(raw) {
    const next = { ...defaultQolSettings, ...raw || {} };
    return {
      noFail: asBool(next.noFail, defaultQolSettings.noFail),
      autoplay: asBool(next.autoplay, defaultQolSettings.autoplay),
      combo: asBool(next.combo, defaultQolSettings.combo),
      nailSfx: asBool(next.nailSfx, defaultQolSettings.nailSfx),
      hammerSfx: asBool(next.hammerSfx, defaultQolSettings.hammerSfx),
      bgSfx: asBool(next.bgSfx, defaultQolSettings.bgSfx),
      muteSfx: asBool(next.muteSfx, defaultQolSettings.muteSfx),
      scrollPct: asScroll(next.scrollPct, defaultQolSettings.scrollPct)
    };
  }
  __name(normalize, "normalize");
  function readStored() {
    try {
      const raw = localStorage.getItem(KEY2);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return null;
      return normalize(parsed);
    } catch {
      return null;
    }
  }
  __name(readStored, "readStored");
  function writeStored(settings) {
    try {
      localStorage.setItem(KEY2, JSON.stringify(settings));
    } catch {
    }
  }
  __name(writeStored, "writeStored");
  function loadQolSettings() {
    const stored = readStored();
    if (stored) {
      current2 = stored;
      return current2;
    }
    current2 = { ...defaultQolSettings };
    const noFail = readLegacyFlag("adofai-nofail");
    const autoplay = readLegacyFlag("adofai-auto");
    const scrollPct2 = readLegacyScroll();
    if (noFail != null) current2.noFail = noFail;
    if (autoplay != null) current2.autoplay = autoplay;
    if (scrollPct2 != null) current2.scrollPct = scrollPct2;
    writeStored(current2);
    return current2;
  }
  __name(loadQolSettings, "loadQolSettings");
  function saveQolSettings(patch) {
    current2 = normalize({ ...current2, ...patch });
    writeStored(current2);
    return current2;
  }
  __name(saveQolSettings, "saveQolSettings");

  // src/coremods/qol/ui.ts
  var DIALOG_ID2 = "kanaderu-qol";
  var OPEN_ID2 = "kanaderu-qol-open";
  var dialog2 = null;
  var openButton2 = null;
  var seek = null;
  var seekLabel = null;
  var scroll = null;
  var scrollPct = null;
  var muteButton = null;
  var scrubbing = false;
  var serviceRef = null;
  var onComboChange = null;
  function formatTime(value2) {
    const tValue = Math.max(0, value2 || 0);
    const m = Math.floor(tValue / 60);
    const s = tValue - m * 60;
    return m + ":" + (s < 10 ? "0" : "") + s.toFixed(1);
  }
  __name(formatTime, "formatTime");
  function updateScrubber(service, ts) {
    if (!seek || !seekLabel || !dialog2 || dialog2.hidden) return;
    if (!service || !service.chart() || !service.isCustomTrack()) {
      scrubbing = false;
      seek.disabled = true;
      seek.max = "1";
      seek.value = "0";
      seekLabel.textContent = "0:00.0 / 0:00.0";
      return;
    }
    const max = service.scrubMax();
    const maxText = String(max || 1);
    seek.disabled = false;
    if (seek.max !== maxText) seek.max = maxText;
    const shown2 = scrubbing ? Number(seek.value) : Math.max(0, ts ?? service.now());
    const shownText = String(Math.min(max || 0, shown2));
    if (!scrubbing && seek.value !== shownText) seek.value = shownText;
    const label3 = formatTime(shown2) + " / " + formatTime(max);
    if (seekLabel.textContent !== label3) seekLabel.textContent = label3;
  }
  __name(updateScrubber, "updateScrubber");
  function updateScrollControls(service) {
    if (!scroll || !scrollPct) return;
    const enabled = !!(service && service.isCustomTrack());
    scroll.disabled = !enabled;
    scrollPct.disabled = !enabled;
    if (document.activeElement === scroll || document.activeElement === scrollPct) return;
    const pct = service ? service.scrollPct() : 100;
    const slider = String(Math.max(SCROLL_SLIDER_MIN, Math.min(SCROLL_SLIDER_MAX, pct)));
    if (scroll.value !== slider) scroll.value = slider;
    if (scrollPct.value !== String(pct)) scrollPct.value = String(pct);
  }
  __name(updateScrollControls, "updateScrollControls");
  function bindSwitch(api, id, label3, checked, onChange2) {
    const button = api.ui.cloneSwitch(id, label3, checked);
    button.style.whiteSpace = "normal";
    button.style.height = "auto";
    button.style.lineHeight = "1.3";
    button.addEventListener("click", () => {
      const next = !api.ui.switchChecked(button);
      api.ui.setSwitch(button, next);
      onChange2(next);
    });
    return button;
  }
  __name(bindSwitch, "bindSwitch");
  function setSwitchLabel(id, label3) {
    const button = document.getElementById(id);
    if (!button) return;
    const span = button.querySelector("span");
    if (span) span.textContent = label3;
    else button.textContent = label3;
  }
  __name(setSwitchLabel, "setSwitchLabel");
  function refreshQolUi() {
    if (openButton2) openButton2.textContent = "QOL";
    const heading = dialog2?.querySelector("p");
    if (heading) heading.textContent = "QOL";
    setSwitchLabel("adofai-nofail", t("No Fail (custom only)"));
    setSwitchLabel("adofai-auto", t("Autoplay (custom only)"));
    setSwitchLabel("qol-combo", t("Combo counter"));
    setSwitchLabel("adofai-nail-sfx", t("Nail sounds"));
    setSwitchLabel("adofai-hammer-sfx", t("Hammer sounds"));
    setSwitchLabel("adofai-bg-sfx", t("Background sounds"));
    if (muteButton) muteButton.textContent = t(sfxState.muteSfx ? "Unmute all SFX" : "Mute all SFX");
    const seekTitle = document.getElementById("adofai-seek-label");
    if (seekTitle) seekTitle.textContent = t("Scrubber (custom only)");
    const scrollTitle = document.getElementById("adofai-scroll-label");
    if (scrollTitle) scrollTitle.textContent = t("Scroll speed (custom only)");
    const close = document.getElementById("kanaderu-qol-close");
    if (close) close.textContent = t("Close");
  }
  __name(refreshQolUi, "refreshQolUi");
  function mountQolUi(api, flags2, service, assists, comboChange) {
    serviceRef = service;
    onComboChange = comboChange || null;
    if (!openButton2) {
      openButton2 = api.ui.cloneFooterButton("QOL", OPEN_ID2);
      openButton2.addEventListener("click", () => {
        if (!dialog2) return;
        api.ui.openDialog(dialog2);
        updateScrubber(serviceRef);
        updateScrollControls(serviceRef);
      });
      api.ui.insertFooterButton(openButton2);
    }
    if (dialog2) return;
    const parts = api.ui.cloneDialog(DIALOG_ID2, "QOL");
    dialog2 = parts.box;
    parts.body.append(
      bindSwitch(api, "adofai-nofail", t("No Fail (custom only)"), flags2.noFail, assists.setNoFail),
      bindSwitch(api, "adofai-auto", t("Autoplay (custom only)"), flags2.autoplay, assists.setAutoplay),
      bindSwitch(api, "qol-combo", t("Combo counter"), flags2.combo, (value2) => {
        flags2.combo = value2;
        saveQolSettings({ combo: value2 });
        onComboChange?.(value2);
      }),
      bindSwitch(api, "adofai-nail-sfx", t("Nail sounds"), sfxState.nailSfx, (value2) => {
        sfxState.nailSfx = value2;
        saveQolSettings({ nailSfx: value2 });
      }),
      bindSwitch(api, "adofai-hammer-sfx", t("Hammer sounds"), sfxState.hammerSfx, (value2) => {
        sfxState.hammerSfx = value2;
        saveQolSettings({ hammerSfx: value2 });
      }),
      bindSwitch(api, "adofai-bg-sfx", t("Background sounds"), sfxState.bgSfx, (value2) => {
        sfxState.bgSfx = value2;
        saveQolSettings({ bgSfx: value2 });
      })
    );
    const mute = api.ui.cloneButton(t(sfxState.muteSfx ? "Unmute all SFX" : "Mute all SFX"), "adofai-mute-sfx");
    muteButton = mute;
    mute.addEventListener("click", () => {
      setMuteSfx(!sfxState.muteSfx);
      saveQolSettings({ muteSfx: sfxState.muteSfx });
      mute.textContent = t(sfxState.muteSfx ? "Unmute all SFX" : "Mute all SFX");
    });
    const muteRow = document.createElement("div");
    muteRow.className = "bt";
    muteRow.appendChild(mute);
    parts.body.appendChild(muteRow);
    const seekTitle = api.ui.statusText("adofai-seek-label");
    seekTitle.textContent = t("Scrubber (custom only)");
    seekTitle.style.fontWeight = "700";
    seekTitle.style.marginTop = "4px";
    seek = api.ui.rangeInput("adofai-seek", 0, 1, 0.1, 0);
    seekLabel = api.ui.statusText("adofai-seek-time");
    seekLabel.style.textAlign = "center";
    seek.addEventListener("pointercancel", () => {
      scrubbing = false;
      updateScrubber(serviceRef);
    });
    seek.addEventListener("input", () => {
      if (!seek || seek.disabled || !serviceRef?.isCustomTrack()) return;
      scrubbing = true;
      updateScrubber(serviceRef, Number(seek.value));
    });
    const finishSeek = /* @__PURE__ */ __name(() => {
      if (!scrubbing || !seek) return;
      scrubbing = false;
      if (!serviceRef?.isCustomTrack()) return;
      serviceRef.seekTo(Number(seek.value));
    }, "finishSeek");
    seek.addEventListener("change", finishSeek);
    seek.addEventListener("pointerup", finishSeek);
    parts.body.append(seekTitle, seek, seekLabel);
    const scrollTitle = api.ui.statusText("adofai-scroll-label");
    scrollTitle.textContent = t("Scroll speed (custom only)");
    scrollTitle.style.fontWeight = "700";
    scroll = api.ui.rangeInput("adofai-scroll", SCROLL_SLIDER_MIN, SCROLL_SLIDER_MAX, 5, service?.scrollPct() || 100);
    scrollPct = api.ui.numberInput("adofai-scroll-pct", SCROLL_MIN, SCROLL_MAX, service?.scrollPct() || 100);
    scroll.addEventListener("input", () => {
      if (!scroll || scroll.disabled || !serviceRef?.isCustomTrack()) return;
      const next = serviceRef.setScrollPct(scroll.value);
      if (scrollPct) scrollPct.value = String(next);
      saveQolSettings({ scrollPct: next });
    });
    scrollPct.addEventListener("change", () => {
      if (!scrollPct || scrollPct.disabled || !serviceRef?.isCustomTrack()) return;
      const next = serviceRef.setScrollPct(scrollPct.value);
      if (scroll) scroll.value = String(Math.max(SCROLL_SLIDER_MIN, Math.min(SCROLL_SLIDER_MAX, next)));
      scrollPct.value = String(next);
      saveQolSettings({ scrollPct: next });
    });
    const scrollRow = document.createElement("div");
    scrollRow.style.display = "flex";
    scrollRow.style.alignItems = "center";
    scrollRow.style.gap = "10px";
    scrollRow.append(scroll, scrollPct);
    parts.body.append(scrollTitle, scrollRow);
    const close = api.ui.cloneButton(t("Close"), "kanaderu-qol-close");
    close.classList.add("k");
    close.addEventListener("click", () => {
      if (dialog2) api.ui.closeDialog(dialog2);
    });
    parts.actions.appendChild(close);
    updateScrubber(service);
    updateScrollControls(service);
  }
  __name(mountQolUi, "mountQolUi");
  function syncQolUi(service) {
    serviceRef = service;
    if (service && scroll && scrollPct) {
      scroll.value = String(Math.max(SCROLL_SLIDER_MIN, Math.min(SCROLL_SLIDER_MAX, service.scrollPct())));
      scrollPct.value = String(service.scrollPct());
    }
    updateScrubber(service);
    updateScrollControls(service);
  }
  __name(syncQolUi, "syncQolUi");
  function unmountQolUi() {
    dialog2?.remove();
    openButton2?.remove();
    dialog2 = null;
    openButton2 = null;
    seek = null;
    seekLabel = null;
    scroll = null;
    scrollPct = null;
    muteButton = null;
    serviceRef = null;
    onComboChange = null;
    scrubbing = false;
  }
  __name(unmountQolUi, "unmountQolUi");

  // src/coremods/qol/index.ts
  var flags = {
    noFail: false,
    autoplay: false,
    combo: true
  };
  var stopWatch = null;
  var restoreScore = null;
  var apiRef = null;
  function serviceOf(api) {
    return api.use("custom");
  }
  __name(serviceOf, "serviceOf");
  function autoplayActive(api, service) {
    if (!flags.autoplay || !service?.isCustomTrack()) return false;
    const mode2 = api.getMode();
    return mode2 === "play" || mode2 === "wait";
  }
  __name(autoplayActive, "autoplayActive");
  function applyCombo(api) {
    if (flags.combo) syncCombo(api);
    else hideCombo();
  }
  __name(applyCombo, "applyCombo");
  function bindService(api) {
    stopWatch?.();
    stopWatch = null;
    const service = serviceOf(api) || null;
    if (service) {
      service.setScrollPct(loadQolSettings().scrollPct);
      stopWatch = service.onChange(() => {
        updateScrubber(service);
        updateScrollControls(service);
      });
    }
    syncQolUi(service);
  }
  __name(bindService, "bindService");
  var qolMod = {
    id: "qol",
    name: "QOL",
    version: "1.0.0",
    load(api) {
      apiRef = api;
      const settings = loadQolSettings();
      flags.noFail = settings.noFail;
      flags.autoplay = settings.autoplay;
      flags.combo = settings.combo;
      sfxState.nailSfx = settings.nailSfx;
      sfxState.hammerSfx = settings.hammerSfx;
      sfxState.bgSfx = settings.bgSfx;
      setMuteSfx(settings.muteSfx);
      const service = serviceOf(api);
      const score = trackScore(api, service, flags);
      restoreScore = score.restore;
      function setAssist(key, value2) {
        flags[key] = !!value2;
        score.update();
        saveQolSettings({ [key]: flags[key] });
        const button = document.getElementById(key === "autoplay" ? "adofai-auto" : "adofai-nofail");
        if (button) api.ui.setSwitch(button, flags[key]);
      }
      __name(setAssist, "setAssist");
      const assists = {
        setNoFail: /* @__PURE__ */ __name((value2) => setAssist("noFail", value2), "setNoFail"),
        setAutoplay: /* @__PURE__ */ __name((value2) => setAssist("autoplay", value2), "setAutoplay")
      };
      mountQolUi(api, flags, service || null, assists, () => applyCombo(api));
      bindService(api);
      applyCombo(api);
      api.hook("strikeAt", (next, ...args) => {
        if (!autoplayActive(api, service)) return next(...args);
      });
      api.hook("releaseAt", (next, ts, lane, pid) => {
        if (pid == null || !autoplayActive(api, service)) return next(ts, lane, pid);
      });
      api.hook("hurt", (next, p, x) => {
        next(p, x);
        if (flags.noFail && service?.isCustomTrack() && p) p.hp = Math.min(p.hp || 0, Math.max(0, api.getMd().life - 1));
      });
      api.hook("snap", (next, q, x) => {
        if (flags.noFail && service?.isCustomTrack()) return;
        return next(q, x);
      });
      api.hook("hit", (next, k, vol, rate, when, bus) => {
        const mute = shouldMuteSfx(k, bus);
        clearMadeSound();
        if (mute) return;
        return next(k, vol, rate, when, bus);
      });
      api.hook("label", (next) => {
        const result = next();
        markMadeSound();
        return result;
      });
      api.hook("resumeRun", (next) => {
        setSfxScope("bg");
        try {
          return next();
        } finally {
          setSfxScope("");
        }
      });
      api.hook("grow", (next, ts) => {
        const result = next(ts);
        if (autoplayActive(api, service)) {
          runAutoplay(service, ts);
        }
        return result;
      });
      api.hook("tick", (next, dt) => {
        if (service && !stopWatch) bindService(api);
        if (autoplayActive(api, service)) {
          runAutoplay(service, service.now());
        }
        next(dt);
        if (autoplayActive(api, service)) {
          runAutoplay(service, service.now());
        }
        if (flags.combo) syncCombo(api);
        updateScrubber(service || null);
        updateScrollControls(service || null);
      });
      api.hook("start", (next, h) => {
        const result = next(h);
        bindService(api);
        resetCombo();
        applyCombo(api);
        return result;
      });
      if (api.original("i18nDom")) {
        api.hook("i18nDom", (next) => {
          next();
          refreshQolUi();
          applyCombo(api);
        });
      }
      api.provide({
        ...assists,
        setCombo(v) {
          flags.combo = !!v;
          saveQolSettings({ combo: flags.combo });
          applyCombo(api);
        },
        setNailSfx(v) {
          sfxState.nailSfx = !!v;
          saveQolSettings({ nailSfx: sfxState.nailSfx });
        },
        setHammerSfx(v) {
          sfxState.hammerSfx = !!v;
          saveQolSettings({ hammerSfx: sfxState.hammerSfx });
        },
        setBgSfx(v) {
          sfxState.bgSfx = !!v;
          saveQolSettings({ bgSfx: sfxState.bgSfx });
        },
        setMuteSfx(v) {
          setMuteSfx(v);
          saveQolSettings({ muteSfx: sfxState.muteSfx });
        }
      });
    },
    unload() {
      restoreScore?.();
      restoreScore = null;
      stopWatch?.();
      stopWatch = null;
      flags.noFail = false;
      flags.autoplay = false;
      flags.combo = true;
      sfxState.nailSfx = true;
      sfxState.hammerSfx = true;
      sfxState.bgSfx = true;
      setMuteSfx(false);
      hideCombo();
      const service = apiRef ? serviceOf(apiRef) : void 0;
      service?.setScrollPct(100);
      unmountQolUi();
      apiRef = null;
    }
  };

  // src/coremods/version/index.ts
  var SMALL_ID = "kanaderu-modloader-version";
  var TITLE_SUFFIX = " \\xB7 Modloader v" + META.version;
  var SMALL_TEXT = "Modloader v" + META.version;
  function withSuffix(text) {
    const trimmed = text.replace(/\\s+$/, "");
    if (trimmed.endsWith(TITLE_SUFFIX.trim()) || trimmed.endsWith(TITLE_SUFFIX)) return trimmed;
    return trimmed + TITLE_SUFFIX;
  }
  __name(withSuffix, "withSuffix");
  function applyTitleSuffix() {
    document.title = withSuffix(document.title || "Kanaderu");
    const titleDiv = document.querySelector("div.title");
    if (titleDiv) titleDiv.textContent = withSuffix(titleDiv.textContent || "\\u304B\\u306A\\u3067\\u308B");
  }
  __name(applyTitleSuffix, "applyTitleSuffix");
  function ensureVersionSmall() {
    const heading = document.getElementById("ttl");
    if (!heading) return;
    let small = document.getElementById(SMALL_ID);
    if (!small) {
      small = document.createElement("small");
      small.id = SMALL_ID;
      heading.appendChild(small);
    }
    small.textContent = SMALL_TEXT;
  }
  __name(ensureVersionSmall, "ensureVersionSmall");
  function applyVersionLabels() {
    ensureVersionSmall();
    applyTitleSuffix();
  }
  __name(applyVersionLabels, "applyVersionLabels");
  function removeVersionLabels() {
    document.getElementById(SMALL_ID)?.remove();
    document.title = (document.title || "").replace(TITLE_SUFFIX, "");
    const titleDiv = document.querySelector("div.title");
    if (titleDiv) titleDiv.textContent = (titleDiv.textContent || "").replace(TITLE_SUFFIX, "");
  }
  __name(removeVersionLabels, "removeVersionLabels");
  var versionMod = {
    id: "version",
    name: "Version label",
    version: "1.0.0",
    core: true,
    load(api) {
      if (api.original("i18nDom")) {
        api.hook("i18nDom", (next) => {
          next();
          applyVersionLabels();
        });
      }
      applyVersionLabels();
    },
    unload() {
      removeVersionLabels();
    }
  };

  // src/coremods/index.ts
  var coreMods = [versionMod, customMod, adofaiMod, qolMod];

  // src/modloader/external-mods.ts
  var externalMods = [];

  // src/modloader/registry.ts
  var bundledMods = [...coreMods, ...externalMods];

  // src/modloader/storage.ts
  var KEY3 = "kanaderu-disabled-mods";
  function readDisabledIds() {
    const injected = window.__kanaderuDisabled;
    if (Array.isArray(injected)) return injected.filter((id) => typeof id === "string");
    try {
      const raw = localStorage.getItem(KEY3);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
    } catch (err) {
      log.warn("Could not read disabled mod flags", err);
      return [];
    }
  }
  __name(readDisabledIds, "readDisabledIds");
  function writeDisabledIds(ids) {
    window.__kanaderuDisabled = ids.slice();
    try {
      localStorage.setItem(KEY3, JSON.stringify(ids));
    } catch (err) {
      log.warn("Could not persist disabled mod flags", err);
    }
  }
  __name(writeDisabledIds, "writeDisabledIds");

  // src/modloader/runtime.ts
  var API_VERSION = 1;
  var records = /* @__PURE__ */ new Map();
  var ready = false;
  var publicApi = null;
  function disabledSet() {
    return new Set(readDisabledIds());
  }
  __name(disabledSet, "disabledSet");
  function persistDisabled() {
    const ids = [...records.values()].filter((record) => !record.mod.core && !record.enabled).map((record) => record.mod.id);
    writeDisabledIds(ids);
  }
  __name(persistDisabled, "persistDisabled");
  function makeApi(modId, signal) {
    const api = {
      ...hookApi,
      ui: kanaderuUi,
      lang,
      t,
      provide(service) {
        provideService(modId, service);
      },
      use(id) {
        return useService(id, signal);
      },
      unhookAll() {
        unhookOwner(modId);
      },
      hook(name, handler) {
        return hookApi.hook(name, handler, modId);
      }
    };
    return api;
  }
  __name(makeApi, "makeApi");
  function validMod(mod) {
    return !!mod && typeof mod.id === "string" && !!mod.id && typeof mod.load === "function";
  }
  __name(validMod, "validMod");
  function modVersion(mod) {
    return typeof mod.version === "string" && mod.version ? mod.version : "0.0.0";
  }
  __name(modVersion, "modVersion");
  function modLabel(record) {
    return record.mod.name ? record.mod.id + " (" + record.mod.name + ")" : record.mod.id;
  }
  __name(modLabel, "modLabel");
  function loadRecord(record) {
    if (record.loaded || !ready) return;
    if (!record.enabled) {
      log.info("Skipping disabled mod", modLabel(record));
      return;
    }
    record.lifetime = new AbortController();
    const api = makeApi(record.mod.id, record.lifetime.signal);
    setHookOwner(record.mod.id);
    try {
      record.mod.load(api);
      record.loaded = true;
      log.info("Loaded mod", modLabel(record));
    } catch (err) {
      unhookOwner(record.mod.id);
      record.lifetime.abort();
      dropService(record.mod.id);
      record.loaded = false;
      log.error("Failed to load mod", record.mod.id, err);
    } finally {
      setHookOwner("loader");
    }
  }
  __name(loadRecord, "loadRecord");
  function unloadRecord(record) {
    if (!record.loaded) return;
    try {
      record.mod.unload?.();
    } catch (err) {
      log.error("Failed to unload mod", record.mod.id, err);
    }
    unhookOwner(record.mod.id);
    record.lifetime?.abort();
    dropService(record.mod.id);
    record.loaded = false;
    log.info("Unloaded mod", modLabel(record));
  }
  __name(unloadRecord, "unloadRecord");
  function registerMod(mod, bundled = false) {
    if (!validMod(mod)) throw new Error("Invalid Kanaderu mod");
    if (!ready && !bundled) {
      (window.__kanaderuPending ?? (window.__kanaderuPending = [])).push(mod);
      return;
    }
    if (records.has(mod.id)) {
      log.warn("Ignoring duplicate mod id", mod.id);
      return;
    }
    if (typeof mod.version !== "string" || !mod.version) {
      log.warn("Mod is missing a version", mod.id);
    }
    const enabled = !!mod.core || !disabledSet().has(mod.id);
    const record = { mod, bundled, loaded: false, enabled };
    records.set(mod.id, record);
    if (!ready) log.info("Registered mod", modLabel(record), bundled ? "bundled" : "external");
    if (ready) loadRecord(record);
  }
  __name(registerMod, "registerMod");
  function unregisterMod(id) {
    const record = records.get(id);
    if (!record) {
      log.warn("Cannot unregister unknown mod", id);
      return;
    }
    if (record.mod.core) {
      log.warn("Cannot unregister core mod", id);
      return;
    }
    unloadRecord(record);
    records.delete(id);
  }
  __name(unregisterMod, "unregisterMod");
  function setModEnabled(id, enabled) {
    const record = records.get(id);
    if (!record) {
      log.warn("Cannot toggle unknown mod", id);
      return;
    }
    if (record.mod.core) {
      log.warn("Cannot toggle core mod", id);
      return;
    }
    if (record.enabled === enabled) return;
    record.enabled = enabled;
    persistDisabled();
    log.info(enabled ? "Enabling mod" : "Disabling mod", modLabel(record));
    if (enabled) loadRecord(record);
    else unloadRecord(record);
  }
  __name(setModEnabled, "setModEnabled");
  function listMods() {
    return [...records.values()].map((record) => ({
      id: record.mod.id,
      name: t(record.mod.name || record.mod.id),
      version: modVersion(record.mod),
      enabled: record.enabled,
      loaded: record.loaded,
      core: !!record.mod.core,
      bundled: record.bundled
    }));
  }
  __name(listMods, "listMods");
  function prepareBundled() {
    const disabled = disabledSet();
    for (const mod of bundledMods) {
      if (mod.core || !disabled.has(mod.id)) {
        try {
          mod.prepare?.();
        } catch (err) {
          log.error("Failed to prepare mod", mod.id, err);
        }
      }
    }
  }
  __name(prepareBundled, "prepareBundled");
  function drainPending() {
    const pending = window.__kanaderuPending;
    if (!Array.isArray(pending)) return;
    window.__kanaderuPending = [];
    for (const item of pending) {
      try {
        registerMod(item, false);
      } catch (err) {
        log.error("Failed to register pending mod", err);
      }
    }
  }
  __name(drainPending, "drainPending");
  function publishLoader() {
    publicApi = makeApi("loader", new AbortController().signal);
    const loader = {
      apiVersion: API_VERSION,
      version: META.version,
      ready: false,
      api: publicApi,
      register(mod) {
        registerMod(mod, false);
      },
      unregister(id) {
        unregisterMod(id);
      },
      setEnabled(id, enabled) {
        setModEnabled(id, enabled);
      },
      list() {
        return listMods();
      }
    };
    window.__kanaderu = loader;
    log.info("Published window.__kanaderu API", API_VERSION);
  }
  __name(publishLoader, "publishLoader");
  function finishBoot() {
    ready = true;
    for (const mod of bundledMods) registerMod(mod, true);
    drainPending();
    const loader = window.__kanaderu;
    if (loader) loader.ready = true;
    const loaded = [...records.values()].filter((record) => record.loaded).map((record) => record.mod.id);
    log.info("Modloader ready", loaded);
  }
  __name(finishBoot, "finishBoot");

  // src/modloader/index.ts
  function bootModLoader() {
    const win = window;
    if (win.__kanaderuModLoaderPage) {
      log.warn("Page bundle already started");
      return;
    }
    win.__kanaderuModLoaderPage = true;
    setLiveLangReader(readGameLang);
    log.info("Starting modloader", META.version);
    prepareBundled();
    publishLoader();
    const boot = /* @__PURE__ */ __name(() => {
      if (!gameReady()) {
        setTimeout(boot, 50);
        return;
      }
      try {
        installDispatcher();
      } catch (err) {
        log.error("Failed to install game hooks", err);
        return;
      }
      log.info("Game ready, hooks installed");
      finishBoot();
    }, "boot");
    boot();
  }
  __name(bootModLoader, "bootModLoader");

  // src/page/main.ts
  bootModLoader();
})();
`;
      doc.documentElement.appendChild(script);
      script.remove();
      log.info("Injected page bundle");
    }
    __name(injectInto, "injectInto");
    function gameWindow() {
      if (/\/games\/kanaderu\/?/.test(location.pathname)) return pageWin;
      const frame2 = document.querySelector(GAME_DOM.parentFrame);
      try {
        return frame2 && frame2.contentWindow;
      } catch {
        return null;
      }
    }
    __name(gameWindow, "gameWindow");
    function copyParentPending(target) {
      const pending = pageWin.__kanaderuPending;
      if (!Array.isArray(pending) || !pending.length) return;
      target.__kanaderuPending = [...target.__kanaderuPending || [], ...pending];
      pageWin.__kanaderuPending = [];
      const loader = target.__kanaderu;
      if (loader && loader.ready) {
        for (const mod of (target.__kanaderuPending || []).splice(0)) loader.register(mod);
      }
    }
    __name(copyParentPending, "copyParentPending");
    if (/\/games\/kanaderu\/?/.test(location.pathname)) {
      injectInto(document, pageWin);
    } else {
      const watch = /* @__PURE__ */ __name(() => {
        const frame2 = document.querySelector(GAME_DOM.parentFrame);
        if (!frame2) return;
        const run = /* @__PURE__ */ __name(() => {
          try {
            const doc = frame2.contentDocument;
            const win = frame2.contentWindow;
            if (!doc || !win) return;
            copyParentPending(win);
            if (win.__kanaderuModLoaderPage || win.__kanaderu) return;
            injectInto(doc, win);
            if (window.top === window) refreshMenu();
          } catch {
          }
        }, "run");
        frame2.addEventListener("load", run);
        run();
      }, "watch");
      watch();
      new MutationObserver(watch).observe(document.documentElement, { childList: true, subtree: true });
    }
    if (window.top !== window) return;
    const menuIds = /* @__PURE__ */ new Map();
    function refreshMenu() {
      if (typeof GM_registerMenuCommand !== "function") return;
      for (const id of menuIds.values()) {
        try {
          if (typeof GM_unregisterMenuCommand === "function") GM_unregisterMenuCommand(id);
        } catch {
        }
      }
      menuIds.clear();
      const win = gameWindow();
      const loader = win && win.__kanaderu;
      if (!loader || !loader.ready) {
        setTimeout(refreshMenu, 200);
        return;
      }
      const menuWin = gameWindow() || pageWin;
      const mods = loader.list().map((mod) => ({
        ...mod,
        name: t(mod.name, void 0, menuWin),
        version: mod.version || "0.0.0"
      }));
      mods.sort((a, b) => {
        if (a.core !== b.core) return a.core ? 1 : -1;
        const byName = a.name.localeCompare(b.name, void 0, { sensitivity: "base" });
        return byName || a.id.localeCompare(b.id);
      });
      const enabledCount = mods.filter((mod) => mod.enabled).length;
      const header = "Modloader v" + loader.version + " \xB7 " + t(
        enabledCount === 1 ? "{count} mod enabled" : "{count} mods enabled",
        { count: enabledCount },
        menuWin
      );
      const addStatic = /* @__PURE__ */ __name((id, label) => {
        menuIds.set(id, GM_registerMenuCommand(label, () => {
        }));
      }, "addStatic");
      const addMod = /* @__PURE__ */ __name((mod) => {
        const status = t(mod.enabled ? "Enabled" : "Disabled", void 0, menuWin);
        let label = mod.name + " v" + mod.version + " \xB7 " + status;
        if (mod.core) label += t(" (required)", void 0, menuWin);
        const commandId = GM_registerMenuCommand(label, () => {
          if (mod.core) return;
          const enabled = !mod.enabled;
          loader.setEnabled(mod.id, enabled);
          const disabled = loader.list().filter((item) => !item.core && !item.enabled).map((item) => item.id);
          gmSetDisabled(disabled);
          refreshMenu();
        });
        menuIds.set(mod.id, commandId);
      }, "addMod");
      addStatic("__loader__", header);
      addStatic("__hint__", t("Click a mod to enable/disable", void 0, menuWin));
      addStatic("__blank1__", "\xA0");
      addStatic("__mods__", t("Mods:", void 0, menuWin));
      for (const mod of mods.filter((item) => !item.core)) addMod(mod);
      addStatic("__blank2__", "\xA0\xA0");
      addStatic("__core__", t("Core mods:", void 0, menuWin));
      for (const mod of mods.filter((item) => item.core)) addMod(mod);
    }
    __name(refreshMenu, "refreshMenu");
    const langSelect = document.getElementById("lang");
    langSelect?.addEventListener("change", () => {
      refreshMenu();
    });
    window.addEventListener("storage", (event) => {
      if (event.key === "sbcg-lang") refreshMenu();
    });
    const frame = document.querySelector(GAME_DOM.parentFrame);
    frame?.addEventListener("load", () => {
      refreshMenu();
    });
    refreshMenu();
  })();
})();
