import { normalizeLang, resolveLang } from "../src/i18n/lang.ts";
import { tFor } from "../src/i18n/index.ts";
import { editorText, translate as editorLabel } from "../src/coremods/editor/labels.ts";
import { songsText, translate as songLabel } from "../src/coremods/my-songs/labels.ts";
import { STRINGS } from "../src/i18n/strings.ts";

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

assert(normalizeLang("ja-JP") === "ja", "ja-JP");
assert(normalizeLang("ko-KR") === "ko", "ko-KR");
assert(normalizeLang("th-TH") === "th", "th-TH");
assert(normalizeLang("en-US") === "en", "en-US");
assert(normalizeLang("fr-FR") === "en", "unknown codes fall back to English");
assert(normalizeLang("") === "ja", "empty language defaults to Japanese");

assert(resolveLang({ query: "en", stored: "ja", navigator: "ko" }) === "en", "?lang wins");
assert(resolveLang({ stored: "th", navigator: "en-US" }) === "th", "sbcg-lang wins over navigator");
assert(resolveLang({ navigator: "ko-KR" }) === "ko", "navigator Korean");
assert(resolveLang({ live: "ja", query: "en" }) === "ja", "live LANG wins");
assert(resolveLang({}) === "ja", "missing inputs default to Japanese");

assert(tFor("en", "Load level") === "Load level", "English Load level stays unchanged");
assert(tFor("en", "Close") === "Close", "English Close stays unchanged");
for (const key of ["Autoplay", "No Fail", "Scrubber", "Scroll speed"]) {
  assert(tFor("en", key) === key, key);
  for (const lang of ["ja", "ko", "th"]) {
    const name = tFor(lang, key);
    assert(name.startsWith(key) && name !== key, lang + " translation for " + key);
    assert(!name.includes(tFor(lang, "Custom")), lang + " uses a separate badge");
  }
}
assert(tFor("en", "Enabled") === "Enabled", "English Enabled stays unchanged");
assert(tFor("en", "Disabled") === "Disabled", "English Disabled stays unchanged");
assert(tFor("en", " (required)") === " (required)", "English required suffix stays unchanged");
assert(tFor("en", "{count} mods enabled", { count: 4 }) === "4 mods enabled", "English enabled-count label stays unchanged");
assert(tFor("en", "Click a mod to enable/disable") === "Click a mod to enable/disable", "English menu hint stays unchanged");
assert(tFor("en", "Mods:") === "Mods:", "English Mods heading stays unchanged");
assert(tFor("en", "Core mods:") === "Core mods:", "English Core mods heading stays unchanged");
assert(tFor("ja", "Enabled") === "有効", "Japanese Enabled");
assert(tFor("ko", "Disabled") === "꺼짐", "Korean Disabled");
assert(tFor("ja", "Close") === "閉じる", "Japanese Close");
assert(tFor("ko", "Close") === "닫기", "Korean Close");
assert(tFor("th", "Close") === "ปิด", "Thai Close");
assert(tFor("ja", "Reading {name}…", { name: "chart.zip" }) === "chart.zipを読み込んでいます…", "Japanese interpolation");
assert(
  tFor("en", "{title}\n{count} notes, {holds} holds\nSong: {song}\nChoose this chart at the top of the Song mode list.", {
    title: "Test",
    count: 12,
    holds: 2,
    song: "song.ogg"
  }) === "Test\n12 notes, 2 holds\nSong: song.ogg\nChoose this chart at the top of the Song mode list.",
  "English loaded status stays unchanged"
);

const custom = { en: "Hello", ja: "こんにちは", ko: "안녕", th: "สวัสดี" };
assert(tFor("en", custom) === "Hello", "custom map English");
assert(tFor("ko", custom) === "안녕", "custom map Korean");
assert(tFor("th", { en: "Hello" }) === "Hello", "custom map falls back to English");

for (const lang of ["en", "ja", "ko", "th"]) {
  for (const key of ["No Fail", "Score (No Fail used)", "Score (Autoplay & No Fail used)"]) {
    assert(tFor(lang, key).includes("No Fail"), lang + " keeps No Fail in English");
  }
  for (const key of ["Autoplay", "Score (Autoplay used)", "Score (Autoplay & No Fail used)"]) {
    assert(tFor(lang, key).includes("Autoplay"), lang + " keeps Autoplay in English");
  }
}

const placeholders = text => (text.match(/[{]\w+[}]/g) || []).sort().join(",");
const locales = ["en","ja","ko","th"];
for (const [key, labels] of Object.entries({ ...editorText, ...songsText })) {
  assert(labels.length === locales.length, "Missing editor or library label " + key);
  for (const [i, lang] of locales.entries()) {
    const api = { t: (input, vars) => tFor(lang, input, vars) };
    assert(labels[i].trim() && placeholders(labels[i]) === placeholders(labels[0]), lang + " " + key);
    assert(editorLabel(api,key,2) === labels[i].replace("{count}","2"), lang + " editor " + key);
    if (key in songsText) assert(songLabel(api,key,2) === editorLabel(api,key,2), lang + " library " + key);
    if (key === "count") assert(songLabel(api,key,1) === songLabel(api,"single"), lang + " singular");
  }
}
for (const [key, row] of Object.entries(STRINGS)) {
  for (const lang of locales.slice(1)) {
    assert(placeholders(key) === placeholders(row[lang]), "Mismatched placeholders in " + lang + " " + key);
  }
  assert(tFor("en", key) === key, "English table key stays unchanged: " + key);
  assert(row.ja && row.ko && row.th, "missing translation for " + key);
}

console.log("i18n ok", { keys: Object.keys(STRINGS).length });
