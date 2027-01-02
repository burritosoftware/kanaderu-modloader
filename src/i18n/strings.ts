import type { Lang } from "./lang.ts";

export type Translation = {
  ja: string;
  ko: string;
  th: string;
};

export const STRINGS: Record<string, Translation> = {
  "Enabled": {
    ja: "有効",
    ko: "켜짐",
    th: "เปิดใช้"
  },
  "Disabled": {
    ja: "無効",
    ko: "꺼짐",
    th: "ปิดใช้"
  },
  " (required)": {
    ja: "（必須）",
    ko: " (필수)",
    th: " (จำเป็น)"
  },
  "{count} mod enabled": {
    ja: "{count}個のModが有効",
    ko: "{count}개 모드 사용 중",
    th: "เปิดใช้ {count} ม็อด"
  },
  "{count} mods enabled": {
    ja: "{count}個のModが有効",
    ko: "{count}개 모드 사용 중",
    th: "เปิดใช้ {count} ม็อด"
  },
  "Click a mod to enable/disable": {
    ja: "Modをクリックして有効/無効",
    ko: "모드를 클릭해 켜거나 끄기",
    th: "คลิกม็อดเพื่อเปิดหรือปิด"
  },
  "Mods:": {
    ja: "Mod:",
    ko: "모드:",
    th: "ม็อด:"
  },
  "Core mods:": {
    ja: "コアMod:",
    ko: "코어 모드:",
    th: "ม็อดหลัก:"
  },
  "Version label": {
    ja: "バージョン表示",
    ko: "버전 표시",
    th: "ป้ายเวอร์ชัน"
  },
  "ADOFAI Importer": {
    ja: "ADOFAIインポーター",
    ko: "ADOFAI 가져오기",
    th: "ตัวนำเข้า ADOFAI"
  },
  "Custom charts": {
    ja: "カスタム譜面",
    ko: "커스텀 채보",
    th: "ชาร์ตกำหนดเอง"
  },
  "My songs": {
    ja: "マイ楽曲",
    ko: "내 곡",
    th: "เพลงของฉัน"
  },
  "Chart editor": {
    ja: "譜面エディター",
    ko: "채보 에디터",
    th: "ตัวแก้ไขชาร์ต"
  },
  "QOL": {
    ja: "QOL",
    ko: "QOL",
    th: "QOL"
  },
  "ADOFAI chart": {
    ja: "ADOFAI譜面",
    ko: "ADOFAI 채보",
    th: "ชาร์ต ADOFAI"
  },
  "Load level": {
    ja: "譜面を読み込む",
    ko: "레벨 불러오기",
    th: "โหลดเลเวล"
  },
  "Load song": {
    ja: "曲を読み込む",
    ko: "곡 불러오기",
    th: "โหลดเพลง"
  },
  "Clear chart": {
    ja: "譜面を消す",
    ko: "채보 지우기",
    th: "ล้างชาร์ต"
  },
  "Close": {
    ja: "閉じる",
    ko: "닫기",
    th: "ปิด"
  },
  "Load a chart, then pick it from the Song mode list.": {
    ja: "譜面を読み込んでから、曲モードのリストで選んでください。",
    ko: "채보를 불러온 뒤 곡 모드 목록에서 고르세요.",
    th: "โหลดชาร์ต แล้วเลือกจากรายการโหมดเพลง"
  },
  "Untitled": {
    ja: "無題",
    ko: "제목 없음",
    th: "ไม่มีชื่อ"
  },
  "no song yet": {
    ja: "曲がまだありません",
    ko: "아직 곡이 없습니다",
    th: "ยังไม่มีเพลง"
  },
  "{title}\n{count} notes, {holds} holds\nSong: {song}\nChoose this chart at the top of the Song mode list.": {
    ja: "{title}\nノーツ {count}、ホールド {holds}\n曲: {song}\nこの譜面は曲モードのリストの一番上から選べます。",
    ko: "{title}\n노트 {count}개, 홀드 {holds}개\n곡: {song}\n이 채보는 곡 모드 목록 맨 위에서 고를 수 있습니다.",
    th: "{title}\nโน้ต {count} ตัว โฮลด์ {holds} ตัว\nเพลง: {song}\nเลือกชาร์ตนี้ได้ที่ด้านบนของรายการโหมดเพลง"
  },
  "Invalid or unsupported level file": {
    ja: "譜面ファイルが壊れているか、形式に対応していません",
    ko: "잘못되었거나 지원하지 않는 채보 파일입니다",
    th: "ไฟล์ชาร์ตไม่ถูกต้องหรือเป็นรูปแบบที่ไม่รองรับ"
  },
  "Invalid or unsupported audio file": {
    ja: "音源ファイルが壊れているか、形式に対応していません",
    ko: "잘못되었거나 지원하지 않는 오디오 파일입니다",
    th: "ไฟล์เสียงไม่ถูกต้องหรือเป็นรูปแบบที่ไม่รองรับ"
  },
  "Custom song exceeds the 24-hour limit": {
    ja: "曲の長さが上限の24時間を超えています",
    ko: "곡 길이가 제한 시간인 24시간을 초과합니다",
    th: "เพลงยาวเกินขีดจำกัด 24 ชั่วโมง"
  },
  "Overlapping holds are not supported": {
    ja: "長押しの区間が重なっている譜面には対応していません",
    ko: "긴 노트가 서로 겹치는 채보는 지원하지 않습니다",
    th: "ไม่รองรับโน้ตกดค้างที่ซ้อนกัน"
  },
  "Could not restore the saved chart.": {
    ja: "保存した譜面を復元できませんでした。",
    ko: "저장한 채보를 복원하지 못했습니다.",
    th: "กู้คืนชาร์ตที่บันทึกไว้ไม่สำเร็จ"
  },
  "Reading {name}…": {
    ja: "{name}を読み込んでいます…",
    ko: "{name}을(를) 읽는 중…",
    th: "กำลังอ่าน {name}…"
  },
  "Could not load level: {error}": {
    ja: "譜面を読み込めませんでした: {error}",
    ko: "레벨을 불러오지 못했습니다: {error}",
    th: "โหลดเลเวลไม่สำเร็จ: {error}"
  },
  "Could not decode song: {error}": {
    ja: "曲をデコードできませんでした: {error}",
    ko: "곡을 디코드하지 못했습니다: {error}",
    th: "ถอดรหัสเพลงไม่สำเร็จ: {error}"
  },
  "Chart cleared. Vanilla Kanaderu is active.": {
    ja: "譜面を消しました。通常のかなでるに戻りました。",
    ko: "채보를 지웠습니다. 기본 카나데루로 돌아갑니다.",
    th: "ล้างชาร์ตแล้ว กลับไปใช้ Kanaderu ปกติ"
  },
  "This browser cannot unzip deflated level archives": {
    ja: "このブラウザは圧縮された譜面アーカイブを展開できません",
    ko: "이 브라우저는 압축된 레벨 파일을 풀 수 없습니다",
    th: "เบราว์เซอร์นี้แตกไฟล์เลเวลที่บีบอัดไม่ได้"
  },
  "Not a zip file": {
    ja: "zipファイルではありません",
    ko: "zip 파일이 아닙니다",
    th: "ไม่ใช่ไฟล์ zip"
  },
  "Bad zip directory": {
    ja: "zipの目次が壊れています",
    ko: "zip 목록이 올바르지 않습니다",
    th: "สารบัญ zip เสียหาย"
  },
  "Unsupported zip compression": {
    ja: "対応していないzip圧縮です",
    ko: "지원하지 않는 zip 압축입니다",
    th: "ไม่รองรับการบีบอัด zip นี้"
  },
  "Zip has no .adofai file": {
    ja: "zipに.adofaiファイルがありません",
    ko: "zip에 .adofai 파일이 없습니다",
    th: "ใน zip ไม่มีไฟล์ .adofai"
  },
  "Level has no angleData or pathData": {
    ja: "譜面にangleDataもpathDataもありません",
    ko: "레벨에 angleData 또는 pathData가 없습니다",
    th: "เลเวลไม่มี angleData หรือ pathData"
  },
  "ADOFAI Chart": {
    ja: "ADOFAI譜面",
    ko: "ADOFAI 채보",
    th: "ชาร์ต ADOFAI"
  },
  "Load in the ADOFAI menu": {
    ja: "ADOFAIメニューで読み込んでください",
    ko: "ADOFAI 메뉴에서 불러오세요",
    th: "โหลดจากเมนู ADOFAI"
  },
  "NEW": { ja: "新着", ko: "신규", th: "ใหม่" },
  "Endless": { ja: "エンドレス", ko: "엔드리스", th: "ไม่มีที่สิ้นสุด" },
  "Unrated": { ja: "未設定", ko: "미지정", th: "ยังไม่ระบุ" },
  "Difficulty": {
    ja: "難しさ",
    ko: "난이도",
    th: "ความยาก"
  },
  "Custom": {
    ja: "カスタム",
    ko: "커스텀",
    th: "กำหนดเอง"
  },
  "Load an ADOFAI chart, then choose it from the song list.": {
    ja: "ADOFAI譜面を読み込んでから、曲リストで選んでください。",
    ko: "ADOFAI 채보를 불러온 뒤 곡 목록에서 고르세요.",
    th: "โหลดชาร์ต ADOFAI แล้วเลือกจากรายการเพลง"
  },
  "No Fail": {
    ja: "No Fail（ゲームオーバーなし）",
    ko: "No Fail (실패 방지)",
    th: "No Fail (เล่นต่อแม้พลาด)"
  },
  "Score ({features} used)": {
    ja: "得点（{features}使用）",
    ko: "점수 ({features} 사용)",
    th: "คะแนน (ใช้ {features})"
  },
  "Score (No Fail used)": {
    ja: "得点（No Fail使用）",
    ko: "점수 (No Fail 사용)",
    th: "คะแนน (ใช้ No Fail)"
  },
  "Score (Autoplay & No Fail used)": {
    ja: "得点（Autoplay & No Fail使用）",
    ko: "점수 (Autoplay & No Fail 사용)",
    th: "คะแนน (ใช้ Autoplay & No Fail)"
  },
  "Score (Autoplay used)": {
    ja: "得点（Autoplay使用）",
    ko: "점수 (Autoplay 사용)",
    th: "คะแนน (ใช้ Autoplay)"
  },
  "Autoplay": {
    ja: "Autoplay（自動プレイ）",
    ko: "Autoplay (자동 플레이)",
    th: "Autoplay (เล่นอัตโนมัติ)"
  },
  "COMBO": {
    ja: "コンボ",
    ko: "콤보",
    th: "คอมโบ"
  },
  "Combo counter": {
    ja: "コンボ表示",
    ko: "콤보 표시",
    th: "ตัวนับคอมโบ"
  },
  "Skip intro": { ja: "カウントインをスキップ", ko: "카운트인 건너뛰기", th: "ข้ามช่วงนับถอยหลัง" },
  "Skip outro": { ja: "結果へ進む", ko: "결과로 건너뛰기", th: "ข้ามไปหน้าผลลัพธ์" },
  "Gameplay": { ja: "ゲームプレイ", ko: "게임 플레이", th: "การเล่นเกม" },
  "SFX": { ja: "効果音", ko: "효과음", th: "เสียงเอฟเฟกต์" },
  "{name} volume": { ja: "{name}の音量", ko: "{name} 음량", th: "ระดับเสียง{name}" },
  "Nail sounds": {
    ja: "釘の音",
    ko: "못 소리",
    th: "เสียงตะปู"
  },
  "Hammer sounds": {
    ja: "ハンマーの音",
    ko: "망치 소리",
    th: "เสียงค้อน"
  },
  "Background sounds": {
    ja: "背景の音",
    ko: "배경 소리",
    th: "เสียงพื้นหลัง"
  },
  "Mute all SFX": {
    ja: "効果音をすべてミュート",
    ko: "효과음 모두 끄기",
    th: "ปิดเสียงเอฟเฟกต์ทั้งหมด"
  },
  "Unmute all SFX": {
    ja: "効果音のミュートを解除",
    ko: "효과음 다시 켜기",
    th: "เปิดเสียงเอฟเฟกต์ทั้งหมด"
  },
  "Scrubber": {
    ja: "Scrubber（再生位置の調整）",
    ko: "Scrubber (재생 위치 조절)",
    th: "Scrubber (เลื่อนตำแหน่งเพลง)"
  },
  "Scroll speed": {
    ja: "Scroll speed（スクロール速度）",
    ko: "Scroll speed (스크롤 속도)",
    th: "Scroll speed (ความเร็วการเลื่อน)"
  }
};

export function lookup(text: string, lang: Lang): string {
  if (lang === "en") return text;
  return STRINGS[text]?.[lang] || text;
}
