export const META = {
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
} as const;
