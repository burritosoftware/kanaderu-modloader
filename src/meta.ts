export const META = {
  name: "Kanaderu Modloader",
  namespace: "kanaderu-modloader",
  version: "1.8.3",
  description: "Modloader for Kanaderu. Bundled: ADOFAI Importer Mod",
  matches: [
    "https://sbcg.succi-brand.com/games/kanaderu/*",
    "https://sbcg.succi-brand.com/kanaderu/*"
  ],
  runAt: "document-idle",
  grant: "none"
} as const;

export function userscriptHeader(): string {
  const lines = [
    "// ==UserScript==",
    `// @name         ${META.name}`,
    `// @namespace    ${META.namespace}`,
    `// @version      ${META.version}`,
    `// @description  ${META.description}`,
    ...META.matches.map((match) => `// @match        ${match}`),
    `// @run-at       ${META.runAt}`,
    `// @grant        ${META.grant}`,
    "// ==/UserScript==",
    ""
  ];
  return lines.join("\n");
}
