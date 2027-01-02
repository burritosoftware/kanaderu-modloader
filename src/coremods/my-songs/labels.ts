import type { KanaderuApi } from "../../modloader/types.ts";

export const songsText = {
  library: ["My songs", "マイ楽曲", "내 곡", "เพลงของฉัน"],
  open: ["Edit", "編集", "편집", "แก้ไข"],
  import: ["Import", "読み込む", "가져오기", "นำเข้า"],
  export: ["Export", "書き出す", "내보내기", "ส่งออก"],
  save: ["Save", "保存", "저장", "บันทึก"],
  saved: ["Saved in Song mode", "曲モードに保存しました", "곡 모드에 저장됨", "บันทึกในโหมดเพลงแล้ว"],
  close: ["Close", "閉じる", "닫기", "ปิด"],
  detach: ["Remove audio", "音源を外す", "오디오 제거", "นำเสียงออก"],
  audio: ["Load audio", "音源を選択", "오디오 선택", "เลือกไฟล์เสียง"],
  silent: ["No audio", "音源なし", "오디오 없음", "ไม่มีเสียง"],
  missing: ["Select the audio file", "音源を選択してください", "오디오 파일을 선택하세요", "เลือกไฟล์เสียง"],
  untitled: ["Untitled", "無題", "제목 없음", "ไม่มีชื่อ"],
  delete: ["Delete", "削除", "삭제", "ลบ"],
  single: ["1 nail", "釘 1 本", "못 1개", "ตะปู 1 ตัว"],
  count: ["{count} nails", "釘 {count} 本", "못 {count}개", "ตะปู {count} ตัว"],
  playSong: ["Play", "プレイ", "플레이", "เล่น"],
  emptyChart: ["This chart has no nails.", "この譜面には釘がありません。", "이 채보에는 못이 없습니다.", "ชาร์ตนี้ไม่มีตะปู"],
  play: ["Play", "再生", "재생", "เล่น"],
  libraryHint: ["Saved songs appear in Song mode on this device. Export a .kanaderu chart and keep its audio separately.", "保存した曲はこの端末の曲モードに表示されます。.kanaderu 譜面と音源は別々に保管してください。", "저장한 곡은 이 기기의 곡 모드에 표시됩니다. .kanaderu 채보와 오디오는 따로 보관하세요.", "เพลงที่บันทึกจะแสดงในโหมดเพลงบนอุปกรณ์นี้ เก็บไฟล์เสียงแยกจากชาร์ต .kanaderu"],
  remove: ["Delete this saved song and its audio from this device?", "この端末から保存した曲と音源を削除しますか？", "이 기기에서 저장한 곡과 오디오를 삭제할까요?", "ลบเพลงและไฟล์เสียงที่เก็บไว้ในอุปกรณ์นี้ไหม"],
  storage: ["Local storage unavailable. Export your chart before leaving.", "保存できません。閉じる前に譜面を書き出してください。", "저장할 수 없습니다. 닫기 전에 채보를 내보내세요.", "บันทึกไม่ได้ โปรดส่งออกชาร์ตก่อนออก"],
  invalid: ["Could not open this chart or audio file.", "譜面または音源を開けません。", "채보 또는 오디오를 열 수 없습니다.", "เปิดชาร์ตหรือไฟล์เสียงไม่ได้"],
  loading: ["Loading…", "読み込み中…", "불러오는 중…", "กำลังโหลด…"],
  empty: ["Place a nail first.", "先に釘を配置してください。", "먼저 못을 놓으세요.", "วางตะปูก่อน"],
  exported: ["Chart exported. Keep the audio separately.", "譜面を書き出しました。音源は別に保管してください。", "채보를 내보냈습니다. 오디오는 따로 보관하세요.", "ส่งออกชาร์ตแล้ว โปรดเก็บเสียงแยกต่างหาก"],
  cancel: ["Cancel", "キャンセル", "취소", "ยกเลิก"],
  back: ["Back to editor", "編集に戻る", "편집기로 돌아가기", "กลับไปแก้ไข"]
} as const;

export type Key = keyof typeof songsText;

export function formatLabel(api: KanaderuApi, labels: readonly [string, string, string, string], count: number): string {
  const [en, ja, ko, th] = labels;
  return api.t({ en, ja, ko, th }, { count });
}

export function translate(api: KanaderuApi, key: Key, count = 0): string {
  return formatLabel(api, songsText[key === "count" && count === 1 ? "single" : key], count);
}
