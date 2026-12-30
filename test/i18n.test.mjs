import { normalizeLang, resolveLang } from "../src/i18n/lang.ts";
import { tFor } from "../src/i18n/index.ts";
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
assert(tFor("en", "No Fail (custom only)") === "No Fail (custom only)", "English QOL label stays unchanged");
assert(tFor("en", "Song (custom only)") === "Song (custom only)", "English scrubber label stays unchanged");
assert(tFor("ja", "Song (custom only)") === "曲（カスタムのみ）", "Japanese scrubber label");
assert(tFor("ko", "Song (custom only)") === "곡 (커스텀만)", "Korean scrubber label");
assert(tFor("th", "Song (custom only)") === "เพลง (เฉพาะชาร์ตกำหนดเอง)", "Thai scrubber label");
assert(tFor("en", "Scroll speed (custom only)") === "Scroll speed (custom only)", "English scroll label stays unchanged");
assert(tFor("ja", "Scroll speed (custom only)") === "スクロール速度（カスタムのみ）", "Japanese scroll label");
assert(tFor("ko", "Scroll speed (custom only)") === "스크롤 속도 (커스텀만)", "Korean scroll label");
assert(tFor("th", "Scroll speed (custom only)") === "ความเร็วการเลื่อน (เฉพาะชาร์ตกำหนดเอง)", "Thai scroll label");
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

for (const [key, row] of Object.entries(STRINGS)) {
  assert(tFor("en", key) === key, "English table key stays unchanged: " + key);
  assert(row.ja && row.ko && row.th, "missing translation for " + key);
}

console.log("i18n ok", { keys: Object.keys(STRINGS).length });
