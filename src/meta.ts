export const META = {
  name: "Kanaderu Modloader",
  namespace: "kanaderu-modloader",
  version: "2.0.3",
  description: "Kanaderu mods for importing ADOFAI levels, creating charts, managing songs and adjusting gameplay.",
  descriptionJa: "ADOFAI譜面の読み込み、譜面作成、楽曲管理、プレイ設定の調整ができるKanaderu用Modです。",
  descriptionKo: "ADOFAI 채보 가져오기, 채보 제작, 곡 관리 및 플레이 설정을 지원하는 Kanaderu 모드입니다.",
  descriptionTh: "ม็อดสำหรับ Kanaderu ใช้นำเข้าชาร์ต ADOFAI สร้างชาร์ต จัดการเพลง และปรับการตั้งค่าการเล่น",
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
} as const;
