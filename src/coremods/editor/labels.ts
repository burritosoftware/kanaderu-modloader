import type { KanaderuApi } from "../../modloader/types.ts";

import { songsText } from "../my-songs/labels.ts";

const text = {
  ...songsText,
  editor: ["Editor", "エディター", "에디터", "ตัวแก้ไข"],
  new: ["New", "新規", "새로 만들기", "สร้างใหม่"],
  copy: ["Save a copy", "別名で保存", "사본 저장", "บันทึกสำเนา"],
  test: ["Test play", "テストプレイ", "테스트 플레이", "ทดลองเล่น"],
  testHere: ["Test from here", "ここからテスト", "여기서 테스트", "ทดลองจากจุดนี้"],
  song: ["Title", "曲名", "곡명", "ชื่อเพลง"],
  artist: ["Artist", "アーティスト", "아티스트", "ศิลปิน"],
  stars: ["Stars", "難しさ", "난이도", "ความยาก"],
  unrated: ["Unrated", "未設定", "미지정", "ยังไม่ระบุ"],
  bpm: ["BPM", "BPM", "BPM", "BPM"],
  offset: ["Beat offset (ms)", "拍の位置 (ms)", "박자 오프셋 (ms)", "ออฟเซ็ตจังหวะ (ms)"],
  length: ["End (s)", "終了 (秒)", "종료 (초)", "จบ (วินาที)"],
  volume: ["Volume %", "音量 %", "음량 %", "ความดัง %"],
  grid: ["Snap", "拍に合わせる", "스냅", "จัดเข้าจังหวะ"],
  free: ["Free", "自由", "자유", "อิสระ"],
  beat: ["beat", "拍", "박", "จังหวะ"],
  regular: ["Standard", "普通", "일반", "ปกติ"],
  dome: ["Round", "丸頭", "둥근 머리", "หัวกลม"],
  large: ["Large", "大", "대형", "ใหญ่"],
  hold: ["Hold", "長押し", "길게 누르기", "กดค้าง"],
  erase: ["Eraser", "消しゴム", "지우개", "ยางลบ"],
  add: ["Place here", "ここに配置", "여기에 놓기", "วางตรงนี้"],
  undo: ["Undo", "元に戻す", "실행 취소", "เลิกทำ"],
  redo: ["Redo", "やり直す", "다시 실행", "ทำซ้ำ"],
  start: ["Start (s)", "開始 (秒)", "시작 (초)", "เริ่ม (วินาที)"],
  release: ["Release (s)", "離す (秒)", "놓기 (초)", "ปล่อย (วินาที)"],
  size: ["Size %", "大きさ %", "크기 %", "ขนาด %"],
  type: ["Nail", "釘", "못", "ตะปู"],
  pause: ["Pause", "一時停止", "일시 정지", "หยุดชั่วคราว"],
  position: ["Position", "再生位置", "재생 위치", "ตำแหน่ง"],
  camera: ["View", "視点", "시점", "มุมมอง"],
  zoom: ["Zoom", "拡大", "확대", "ซูม"],
  instructions: ["Tap the board to place a nail. Drag a nail to move it. Drag the ruler to seek.", "板をタップして釘を配置。釘をドラッグして移動。目盛りをドラッグして再生位置を変更。", "판을 눌러 못을 놓고 드래그해 옮기세요. 눈금자를 드래그하면 재생 위치가 바뀝니다.", "แตะกระดานเพื่อวางตะปู ลากตะปูเพื่อย้าย ลากแถบเวลาเพื่อเลื่อนเพลง"],
  holdHint: ["Drag across the board to draw a hold. Drag the end dot to change its release.", "板をドラッグして長押しを作成。終点をドラッグして長さを調整。", "판을 드래그해 긴 노트를 만들고 끝점을 드래그해 길이를 조절하세요.", "ลากบนกระดานเพื่อสร้างโน้ตกดค้าง ลากจุดปลายเพื่อปรับความยาว"],
  eraseHint: ["Tap a nail to remove it.", "釘をタップして削除。", "못을 눌러 삭제하세요.", "แตะตะปูเพื่อลบ"],
  discard: ["Discard unsaved edits?", "未保存の編集を破棄しますか？", "저장하지 않은 변경 사항을 버릴까요?", "ทิ้งการแก้ไขที่ยังไม่ได้บันทึกไหม"],
  collision: ["Nails cannot overlap. Move the note or shorten the hold.", "釘が重なります。位置や長さを調整してください。", "못이 겹칩니다. 위치나 길이를 조절하세요.", "ตะปูซ้อนกัน โปรดย้ายหรือย่อโน้ตกดค้าง"],
  range: ["Check the time, size and release values.", "時刻、大きさ、終了位置を確認してください。", "시간, 크기와 종료 위치를 확인하세요.", "ตรวจสอบเวลา ขนาด และเวลาปล่อย"],
  settings: ["Song settings", "曲の設定", "곡 설정", "ตั้งค่าเพลง"],
  duplicate: ["Duplicate", "複製", "복제", "ทำสำเนา"],
} as const;

export type Key = keyof typeof text;

export function translate(api: KanaderuApi, key: Key, count = 0): string {
  const [en, ja, ko, th] = text[key];
  return api.t({ en: key === "count" && count === 1 ? "1 nail" : en, ja, ko, th }, { count });
}
