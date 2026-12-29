// ==UserScript==
// @name         Kanaderu Modloader
// @namespace    kanaderu-modloader
// @version      1.8.3
// @description  Modloader for Kanaderu. Bundled: ADOFAI Importer Mod
// @match        https://sbcg.succi-brand.com/games/kanaderu/*
// @match        https://sbcg.succi-brand.com/kanaderu/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==
"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

  // src/hooking/dom.ts
  var GAME_DOM = {
    songBox: "sgb",
    songList: "sgl",
    songDifficulty: "sgs",
    songButtonClass: "sg",
    parentFrame: "#frame iframe, iframe[src*='kanaderu']"
  };

  // src/loader/index.ts
  (function() {
    "use strict";
    if (window.__kanaderuModLoader || window.__kanaderuAdoFaiLoader) return;
    window.__kanaderuModLoader = true;
    window.__kanaderuAdoFaiLoader = true;
    function injectInto(doc) {
      const script = doc.createElement("script");
      script.textContent = `"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

  // src/hooking/dom.ts
  var GAME_DOM = {
    songBox: "sgb",
    songList: "sgl",
    songDifficulty: "sgs",
    songButtonClass: "sg",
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
  function setMode(value) {
    mode = value;
  }
  __name(setMode, "setMode");
  function getNotes() {
    return notes;
  }
  __name(getNotes, "getNotes");
  function setNotes(value) {
    notes = value;
  }
  __name(setNotes, "setNotes");
  function getBoards() {
    return boards;
  }
  __name(getBoards, "getBoards");
  function setBoards(value) {
    boards = value;
  }
  __name(setBoards, "setBoards");
  function getNextB() {
    return nextB;
  }
  __name(getNextB, "getNextB");
  function setNextB(value) {
    nextB = value;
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
  function setT0(value) {
    t0 = value;
  }
  __name(setT0, "setT0");
  function setSimT(value) {
    simT = value;
  }
  __name(setSimT, "setSimT");
  function setClkA(value) {
    clkA = value;
  }
  __name(setClkA, "setClkA");
  function setClkP(value) {
    clkP = value;
  }
  __name(setClkP, "setClkP");
  function setLatV(value) {
    latV = value;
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
  function setPz(value) {
    pz = value;
  }
  __name(setPz, "setPz");
  function getMade() {
    return made;
  }
  __name(getMade, "getMade");
  function setMade(value) {
    made = value;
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
  function setPopAt(value) {
    popAt = value;
  }
  __name(setPopAt, "setPopAt");
  function setCur(value) {
    cur = value;
  }
  __name(setCur, "setCur");
  function stockSongActive() {
    try {
      return typeof SONG !== "undefined" && !!SONG;
    } catch {
      return false;
    }
  }
  __name(stockSongActive, "stockSongActive");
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

  // src/hooking/dispatch.ts
  var handlers = {
    plan: [],
    chart: [],
    addRow: [],
    grow: [],
    tick: [],
    drum: [],
    start: [],
    buildRun: [],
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
    i18nDom: []
  };
  var originals = {};
  var installed = false;
  function invoke(name, args) {
    const orig = originals[name];
    const chain = handlers[name];
    const callAt = /* @__PURE__ */ __name((index, callArgs) => {
      if (index >= chain.length) {
        if (!orig) return void 0;
        return orig(...callArgs);
      }
      const next = /* @__PURE__ */ __name(((...nextArgs) => callAt(index + 1, nextArgs)), "next");
      return chain[index](next, ...callArgs);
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
    const songListFn = currentSongList();
    if (songListFn) {
      originals.songList = songListFn;
      replaceSongList((h) => invoke("songList", [h]));
    }
    const i18nDomFn = currentI18nDom();
    if (i18nDomFn) {
      originals.i18nDom = i18nDomFn;
      replaceI18nDom(() => invoke("i18nDom", []));
    }
    installed = true;
  }
  __name(installDispatcher, "installDispatcher");
  function hook(name, handler) {
    handlers[name].push(handler);
  }
  __name(hook, "hook");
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
    if (name === "songList") {
      const live = currentSongList();
      return live || originals.songList;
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
    callStart,
    clearStockSong,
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
    setSimT,
    setT0,
    stockSongActive,
    three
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
  function stripTags(value) {
    return String(value).replace(/<[^>]+>/g, "").trim();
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
    let type = STYLE_NAIL[style] || 1;
    if (twirl) type = Math.min(3, type + 1);
    return type;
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
  function adoPlanetCount(value) {
    const text = String(value == null ? "" : value);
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
    let releaseAt = -1;
    for (let i = 1; i < floors.length; i++) {
      const floor = floors[i];
      const songT = (offset + floor.t - origin) / pitch;
      if (floor.hold < 0 && releaseAt >= 0 && songT <= releaseAt + 1e-3) continue;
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
        releaseAt = end;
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

  // src/coremods/adofai/runtime/state.ts
  var state = {
    chart: null,
    songBytes: null,
    songName: "",
    buffer: null,
    source: null,
    songStarted: false,
    decoding: false,
    active: false,
    noFail: false,
    autoplay: false,
    nailSfx: true,
    hammerSfx: true,
    bgSfx: true,
    muteSfx: false,
    menuOpen: true,
    lastBoard: 0,
    endTime: 0,
    ac: null,
    holding: false,
    startAt: 0,
    scrubbing: false,
    songChart0: 0,
    songCtx0: 0,
    scrollPct: 100,
    scrollDirty: false,
    wantCustom: false,
    relayout: false
  };
  var captured = { ac: null };

  // src/coremods/adofai/notes.ts
  function chartNotes(notes2) {
    return notes2;
  }
  __name(chartNotes, "chartNotes");

  // src/coremods/adofai/runtime/constants.ts
  var SCROLL_BPM = 120;
  var BOARD_SEC = 8 * 60 / SCROLL_BPM;
  var SCROLL_MIN = 10;
  var SCROLL_MAX = 1e4;
  var SCROLL_SLIDER_MIN = 25;
  var SCROLL_SLIDER_MAX = 400;

  // src/coremods/adofai/runtime/sfx.ts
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
    if (state.muteSfx) return true;
    if (kind === "nail") return !state.nailSfx;
    if (kind === "hammer") return !state.hammerSfx;
    return !state.bgSfx;
  }
  __name(shouldMuteSfx, "shouldMuteSfx");
  function setMuteSfx(on) {
    state.muteSfx = !!on;
    const button = document.getElementById("adofai-mute-sfx");
    const group = document.getElementById("adofai-sfx");
    if (button) {
      button.textContent = state.muteSfx ? "Unmute all SFX" : "Mute all SFX";
      button.setAttribute("aria-pressed", String(state.muteSfx));
    }
    if (group) {
      group.classList.toggle("muted", state.muteSfx);
      for (const input of group.querySelectorAll("input")) input.disabled = state.muteSfx;
    }
  }
  __name(setMuteSfx, "setMuteSfx");

  // src/coremods/adofai/ui/song-list.ts
  function songButtonText() {
    if (!state.chart) {
      return { title: "Custom ADOFAI Chart", by: "Load a chart in the panel" };
    }
    return {
      title: state.chart.song || "Custom ADOFAI Chart",
      by: state.chart.artist || state.chart.author || ""
    };
  }
  __name(songButtonText, "songButtonText");
  function refreshSongButton() {
    const btn = document.getElementById("sg_adofai");
    if (!btn) return;
    const text = songButtonText();
    const title = btn.querySelector("b");
    const by = btn.querySelector("small");
    const mark = btn.querySelector("em");
    if (title) title.textContent = text.title;
    if (by) by.textContent = text.by;
    if (mark) mark.textContent = "Custom";
    btn.setAttribute("aria-label", text.title + (text.by ? " " + text.by : "") + " Custom");
  }
  __name(refreshSongButton, "refreshSongButton");
  function playCustomSong() {
    const h = getSongH();
    if (!state.chart) {
      state.menuOpen = true;
      applyMenuOpen();
      setStatus("Load an ADOFAI chart, then choose it from the song list.");
      refreshSongButton();
      return;
    }
    const box = document.getElementById(GAME_DOM.songBox);
    if (box) box.hidden = true;
    hideSongRanking();
    clearStockSong();
    state.wantCustom = true;
    callStart(h);
  }
  __name(playCustomSong, "playCustomSong");
  function installSongButton() {
    const list = document.getElementById(GAME_DOM.songList);
    if (!list) return;
    let btn = document.getElementById("sg_adofai");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = GAME_DOM.songButtonClass;
      btn.id = "sg_adofai";
      const span = document.createElement("span");
      span.appendChild(document.createElement("b"));
      span.appendChild(document.createElement("small"));
      const mark = document.createElement("em");
      mark.textContent = "Custom";
      btn.appendChild(span);
      btn.appendChild(mark);
      btn.addEventListener("click", playCustomSong);
    }
    if (list.firstChild !== btn) list.insertBefore(btn, list.firstChild);
    refreshSongButton();
  }
  __name(installSongButton, "installSongButton");

  // src/coremods/adofai/ui/panel.ts
  function setStatus(text) {
    const el = document.getElementById("adofai-status");
    if (el) el.textContent = text;
  }
  __name(setStatus, "setStatus");
  function formatTime(value) {
    const t = Math.max(0, value || 0);
    const m = Math.floor(t / 60);
    const s = t - m * 60;
    return m + ":" + (s < 10 ? "0" : "") + s.toFixed(1);
  }
  __name(formatTime, "formatTime");
  function updateScrubber(ts) {
    const slider = document.getElementById("adofai-seek");
    const label2 = document.getElementById("adofai-seek-time");
    if (!slider || !label2) return;
    const max = scrubMax();
    slider.disabled = !state.chart;
    slider.max = String(max || 1);
    const shown = state.scrubbing ? Number(slider.value) : state.active ? Math.max(0, ts || 0) : state.startAt;
    if (!state.scrubbing) slider.value = String(Math.min(max || 0, shown));
    label2.textContent = formatTime(shown) + " / " + formatTime(max);
  }
  __name(updateScrubber, "updateScrubber");
  function applyMenuOpen() {
    const box = document.getElementById("adofai-mod");
    const toggle = document.getElementById("adofai-toggle");
    if (!box || !toggle) return;
    box.classList.toggle("collapsed", !state.menuOpen);
    toggle.textContent = state.menuOpen ? "Hide" : "Show";
    try {
      localStorage.setItem("adofai-menu-open", state.menuOpen ? "1" : "0");
    } catch {
    }
  }
  __name(applyMenuOpen, "applyMenuOpen");
  function showLoaded() {
    if (!state.chart) return;
    const holds = state.chart.notes.filter((n) => n.kind === "hold").length;
    const song = state.songName || state.chart.songFilename || "no song yet";
    setStatus(
      (state.chart.song || "Untitled") + "\\n" + state.chart.notes.length + " notes, " + holds + " holds\\nSong: " + song + "\\nStart from Main mode, or choose this chart at the top of the Song mode list."
    );
    refreshSongButton();
    updateScrubber(state.active ? nowSafe() : state.startAt);
  }
  __name(showLoaded, "showLoaded");
  async function onLevel(ev) {
    const input = ev.target;
    const file = input.files && input.files[0];
    if (!file) return;
    try {
      setStatus("Reading " + file.name + "\\u2026");
      if (/\\.zip$/i.test(file.name)) {
        const packed = pickLevelFiles(await unzip(await file.arrayBuffer()));
        state.chart = packed.chart;
        if (packed.ogg) {
          state.songBytes = packed.ogg.data;
          state.songName = packed.ogg.name;
          state.buffer = null;
        }
      } else {
        state.chart = buildTimeline(parseAdoFai(await file.text()));
      }
      await maybeDecode();
      showLoaded();
    } catch (err) {
      setStatus("Could not load level: " + (err instanceof Error ? err.message : String(err)));
    }
  }
  __name(onLevel, "onLevel");
  async function onSong(ev) {
    const input = ev.target;
    const file = input.files && input.files[0];
    if (!file) return;
    state.songBytes = new Uint8Array(await file.arrayBuffer());
    state.songName = file.name;
    state.buffer = null;
    try {
      await maybeDecode();
      showLoaded();
    } catch (err) {
      setStatus("Could not decode song: " + (err instanceof Error ? err.message : String(err)));
    }
  }
  __name(onSong, "onSong");
  function mountPanel() {
    if (document.getElementById("adofai-mod")) return;
    try {
      const saved = localStorage.getItem("adofai-menu-open");
      if (saved === "0") state.menuOpen = false;
    } catch {
    }
    const box = document.createElement("div");
    box.id = "adofai-mod";
    box.innerHTML = [
      "<style>",
      "#adofai-mod{position:fixed;z-index:20;right:12px;bottom:64px;width:min(280px,calc(100vw - 24px));",
      "background:#fffffff2;color:#151515;border:1px solid #15151530;border-radius:10px;",
      "padding:10px 12px;font:13px/1.35 system-ui,sans-serif;box-shadow:0 8px 24px #0002;",
      "max-height:calc(100vh - 100px);overflow-y:auto}",
      "#adofai-mod .head{display:flex;align-items:center;justify-content:space-between;gap:8px}",
      "#adofai-mod h2{margin:0;font-size:14px}",
      "#adofai-mod #adofai-toggle{flex:0 0 auto;min-width:64px;padding:5px 8px}",
      "#adofai-mod.collapsed{width:auto;padding:8px 10px}",
      "#adofai-mod.collapsed #adofai-body{display:none}",
      "#adofai-mod label{display:flex;align-items:center;gap:8px;margin:6px 0}",
      "#adofai-mod input[type=file]{width:100%;font-size:12px}",
      "#adofai-mod .seek{display:block;margin:8px 0 2px}",
      "#adofai-mod input[type=range]{width:100%;margin:4px 0 0}",
      "#adofai-seek-time{display:block;margin-top:2px;color:#555;font-variant-numeric:tabular-nums}",
      "#adofai-mod .scroll{margin:8px 0 2px}",
      "#adofai-mod .scroll-row{display:flex;align-items:center;gap:6px;margin-top:4px}",
      "#adofai-mod #adofai-scroll{flex:1;min-width:0;margin:0}",
      "#adofai-mod #adofai-scroll-pct{width:58px;box-sizing:border-box;padding:3px 4px;border:1px solid #15151540;border-radius:5px;font:inherit;color:#151515;background:#fff}",
      "#adofai-mod .row{display:flex;gap:8px;margin-top:8px}",
      "#adofai-mod button{flex:1;border:0;border-radius:6px;background:#151515;color:#fff;padding:7px 8px;cursor:pointer}",
      "#adofai-mod button.sec{background:#ece7de;color:#151515}",
      "#adofai-mod #adofai-mute-sfx[aria-pressed=true]{background:#151515;color:#fff}",
      "#adofai-sfx.muted{opacity:.4}",
      "#adofai-sfx.muted label,#adofai-sfx.muted input{cursor:not-allowed}",
      "#adofai-status{margin-top:8px;color:#555;white-space:pre-wrap}",
      "body[data-m=play] #adofai-mod,body[data-m=wait] #adofai-mod{opacity:.28}",
      "body[data-m=play] #adofai-mod:hover,body[data-m=wait] #adofai-mod:hover{opacity:1}",
      "</style>",
      "<div class='head'><h2>ADOFAI import</h2><button id='adofai-toggle' class='sec' type='button'>Hide</button></div>",
      "<div id='adofai-body'>",
      "<label>Level zip / .adofai<input id='adofai-level' type='file' accept='.zip,.adofai,application/zip'></label>",
      "<label>Song .ogg / .wav<input id='adofai-song' type='file' accept='.ogg,.wav,audio/ogg,audio/wav,audio/wave,audio/x-wav'></label>",
      "<label><input id='adofai-nofail' type='checkbox'> No Fail</label>",
      "<label><input id='adofai-auto' type='checkbox'> Autoplay</label>",
      "<div class='row'><button id='adofai-mute-sfx' class='sec' type='button' aria-pressed='false'>Mute all SFX</button></div>",
      "<div id='adofai-sfx'>",
      "<label><input id='adofai-nail-sfx' type='checkbox' checked> Nail sounds</label>",
      "<label><input id='adofai-hammer-sfx' type='checkbox' checked> Hammer sounds</label>",
      "<label><input id='adofai-bg-sfx' type='checkbox' checked> Background sounds</label>",
      "</div>",
      "<div class='seek'>Song position<input id='adofai-seek' type='range' min='0' max='1' step='0.1' value='0' disabled><span id='adofai-seek-time'>0:00.0 / 0:00.0</span></div>",
      "<div class='scroll'><span id='adofai-scroll-label'>Scroll speed</span>",
      "<div class='scroll-row'><input id='adofai-scroll' type='range' min='" + SCROLL_SLIDER_MIN + "' max='" + SCROLL_SLIDER_MAX + "' step='5' value='100' aria-labelledby='adofai-scroll-label'>",
      "<input id='adofai-scroll-pct' type='number' min='" + SCROLL_MIN + "' max='" + SCROLL_MAX + "' step='1' value='100' aria-label='Scroll speed percentage'><span>%</span></div></div>",
      "<div class='row'><button id='adofai-clear' class='sec' type='button'>Clear chart</button></div>",
      "<div id='adofai-status'>Load a chart to play it in Kanaderu.</div>",
      "</div>"
    ].join("");
    document.body.appendChild(box);
    applyMenuOpen();
    for (const type of ["pointerdown", "pointerup", "click", "keydown", "keyup"]) {
      box.addEventListener(type, (e) => e.stopPropagation());
    }
    document.getElementById("adofai-toggle").addEventListener("click", () => {
      state.menuOpen = !state.menuOpen;
      applyMenuOpen();
    });
    document.getElementById("adofai-level").addEventListener("change", onLevel);
    document.getElementById("adofai-song").addEventListener("change", onSong);
    document.getElementById("adofai-nofail").addEventListener("change", (e) => {
      state.noFail = e.target.checked;
    });
    document.getElementById("adofai-auto").addEventListener("change", (e) => {
      state.autoplay = e.target.checked;
    });
    document.getElementById("adofai-nail-sfx").addEventListener("change", (e) => {
      state.nailSfx = e.target.checked;
    });
    document.getElementById("adofai-hammer-sfx").addEventListener("change", (e) => {
      state.hammerSfx = e.target.checked;
    });
    document.getElementById("adofai-bg-sfx").addEventListener("change", (e) => {
      state.bgSfx = e.target.checked;
    });
    document.getElementById("adofai-mute-sfx").addEventListener("click", () => setMuteSfx(!state.muteSfx));
    const scroll = document.getElementById("adofai-scroll");
    const scrollPct = document.getElementById("adofai-scroll-pct");
    try {
      const saved = localStorage.getItem("adofai-scroll-pct");
      if (saved) setScrollPct(saved);
    } catch {
    }
    scroll.addEventListener("input", () => setScrollPct(scroll.value));
    scrollPct.addEventListener("input", () => {
      const n = Number(scrollPct.value);
      if (scrollPct.value !== "" && n >= SCROLL_MIN && n <= SCROLL_MAX) setScrollPct(n, true);
    });
    scrollPct.addEventListener("change", () => {
      setScrollPct(scrollPct.value === "" ? state.scrollPct : scrollPct.value);
    });
    const seek = document.getElementById("adofai-seek");
    seek.addEventListener("pointerdown", () => {
      state.scrubbing = true;
    });
    seek.addEventListener("input", () => {
      state.scrubbing = true;
      updateScrubber(Number(seek.value));
    });
    const finishSeek = /* @__PURE__ */ __name(() => {
      if (!state.scrubbing) return;
      state.scrubbing = false;
      seekTo(Number(seek.value));
    }, "finishSeek");
    seek.addEventListener("change", finishSeek);
    seek.addEventListener("pointerup", finishSeek);
    document.getElementById("adofai-clear").addEventListener("click", () => {
      state.chart = null;
      state.songBytes = null;
      state.buffer = null;
      state.songName = "";
      state.active = false;
      state.wantCustom = false;
      state.startAt = 0;
      state.scrubbing = false;
      stopSong();
      updateScrubber(0);
      refreshSongButton();
      setStatus("Chart cleared. Vanilla Kanaderu is active.");
    });
  }
  __name(mountPanel, "mountPanel");

  // src/coremods/adofai/runtime/clock.ts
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
    if (!state.chart) return ts;
    let shift = 0;
    for (const note of state.chart.notes) {
      if (note.kind !== "hold") continue;
      if (ts <= note.t) break;
      if (ts < note.end) return ts - shift - (ts - note.t);
      shift += note.end - note.t;
    }
    return ts - shift;
  }
  __name(visualTime, "visualTime");
  function clearAt() {
    const noteEnd = (state.endTime || 0) + 1.2;
    const songEnd = songDuration();
    return songEnd > 0 ? Math.max(noteEnd, songEnd + 0.15) : noteEnd;
  }
  __name(clearAt, "clearAt");
  function songStillPlaying() {
    if (!state.source || !state.buffer) return false;
    const ctx = getAc() || state.ac;
    if (!ctx) return false;
    return nowSafe() < songDuration() - 0.02;
  }
  __name(songStillPlaying, "songStillPlaying");
  function scrubMax() {
    if (!state.chart) return 0;
    return Math.max(songDuration(), state.chart.endTime || 0, 1e-3);
  }
  __name(scrubMax, "scrubMax");
  function markPassed(ts) {
    if (state.chart) {
      for (const src of state.chart.notes) {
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
    state.scrollDirty = false;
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
    const max = scrubMax();
    const ts = Math.max(0, Math.min(max || 0, Number(raw) || 0));
    if (!state.chart) return 0;
    const mode2 = getMode();
    if (!state.active || mode2 !== "play" && mode2 !== "wait" && mode2 !== "pause") {
      state.startAt = ts;
      updateScrubber(ts);
      return ts;
    }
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
    state.holding = false;
    state.songStarted = false;
    state.startAt = ts;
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
    updateScrubber(ts);
    return ts;
  }
  __name(seekTo, "seekTo");

  // src/coremods/adofai/runtime/spawn.ts
  function pictureStage(n) {
    const last = lastPicture() ?? n;
    const stage = Number(n);
    if (!Number.isFinite(stage)) return 0;
    return Math.max(0, Math.min(stage, last));
  }
  __name(pictureStage, "pictureStage");
  function scrollScale() {
    return state.scrollPct / 100;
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
    if (!state.chart) return [];
    if (!boardIndex || boardIndex.chart !== state.chart || boardIndex.pct !== state.scrollPct) {
      const map = /* @__PURE__ */ new Map();
      for (const n of state.chart.notes) {
        const b = boardOf(n.t);
        if (!map.has(b)) map.set(b, []);
        map.get(b).push(n);
      }
      boardIndex = { chart: state.chart, pct: state.scrollPct, map };
    }
    return boardIndex.map.get(i) || [];
  }
  __name(notesForBoard, "notesForBoard");
  function scrollSpeed() {
    return getSpb() * SCROLL_BPM / 60 * scrollScale();
  }
  __name(scrollSpeed, "scrollSpeed");
  function clampScroll(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return state.scrollPct;
    return Math.round(Math.max(SCROLL_MIN, Math.min(SCROLL_MAX, n)));
  }
  __name(clampScroll, "clampScroll");
  function refreshLastBoard() {
    if (!state.chart) return;
    state.lastBoard = boardOf(Math.max(state.chart.endTime, songDuration())) + 2;
  }
  __name(refreshLastBoard, "refreshLastBoard");
  function setScrollPct(value, keepBox) {
    const next = clampScroll(value);
    if (next !== state.scrollPct) {
      state.scrollPct = next;
      refreshLastBoard();
      if (state.active) state.scrollDirty = true;
      try {
        localStorage.setItem("adofai-scroll-pct", String(next));
      } catch {
      }
    }
    const slider = document.getElementById("adofai-scroll");
    const box = document.getElementById("adofai-scroll-pct");
    if (slider) slider.value = String(Math.max(SCROLL_SLIDER_MIN, Math.min(SCROLL_SLIDER_MAX, next)));
    if (box && !keepBox) box.value = String(next);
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
  function syncScroll(ts) {
    const speed = scrollSpeed();
    const x = visualTime(ts) * speed;
    const seen = /* @__PURE__ */ new Set();
    for (const board of getBoards()) {
      for (const plank of board.pl) {
        const line = plank.m && plank.m.parent;
        if (line && !seen.has(line)) {
          line.position.x = x;
          seen.add(line);
        }
      }
    }
  }
  __name(syncScroll, "syncScroll");
  function relayoutScroll(ts) {
    state.scrollDirty = false;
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
    const current2 = getBoards().find((b) => lines2 && lines2[0] && Math.abs(b.x + lines2[0].position.x) <= md.L / 2);
    if (current2 && current2.pl[0]) hp = current2.pl[0].hp || 0;
    for (const board of getBoards().slice()) callFreeRow(board);
    setBoards([]);
    setNotes([]);
    setNextB(Math.max(-2, boardOf(Math.max(0, ts)) - 2));
    for (const src of held) if (src) setNextB(Math.min(getNextB(), boardOf(src.t)));
    state.relayout = true;
    try {
      callGrow(ts);
    } finally {
      state.relayout = false;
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
    if (!state.active || i < 0) return board;
    const wanted = notesForBoard(i);
    let spawned = getNotes().filter((n) => n.bd === board);
    while (spawned.length < wanted.length) {
      spawnCustomNail(board, i, wanted[spawned.length]);
      spawned = getNotes().filter((n) => n.bd === board);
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
      if (src.twirl && note.k === 3) note.g.scale.multiplyScalar(1.22);
    }
    spawned.sort((a, b) => a.tp - b.tp);
    getNotes().sort((a, b) => a.tp - b.tp);
    return board;
  }
  __name(hookedAddRow, "hookedAddRow");

  // src/coremods/adofai/runtime/audio.ts
  function wrapAudioContexts() {
    wrapAudioContext("AudioContext");
    wrapAudioContext("webkitAudioContext");
  }
  __name(wrapAudioContexts, "wrapAudioContexts");
  function wrapAudioContext(name) {
    const Orig = window[name];
    if (!Orig || Orig.__adofaiWrapped) return;
    const Wrapped = /* @__PURE__ */ __name(function(...args) {
      const ctx = new Orig(...args);
      captured.ac = ctx;
      state.ac = ctx;
      return ctx;
    }, "Wrapped");
    Wrapped.prototype = Orig.prototype;
    Wrapped.__adofaiWrapped = true;
    try {
      window[name] = Wrapped;
    } catch {
    }
  }
  __name(wrapAudioContext, "wrapAudioContext");
  function gameAc() {
    const live = getAc();
    if (live) return live;
    return state.ac || captured.ac;
  }
  __name(gameAc, "gameAc");
  async function decodeSong() {
    if (!state.songBytes) return null;
    const ctx = gameAc();
    if (!ctx) return null;
    state.ac = ctx;
    const copy = state.songBytes.buffer.slice(
      state.songBytes.byteOffset,
      state.songBytes.byteOffset + state.songBytes.byteLength
    );
    state.buffer = await ctx.decodeAudioData(copy);
    refreshLastBoard();
    return state.buffer;
  }
  __name(decodeSong, "decodeSong");
  function startSong(ts) {
    const ctx = gameAc();
    if (!ctx || state.songStarted) return;
    if (!state.buffer) {
      if (state.songBytes && !state.decoding) {
        state.decoding = true;
        decodeSong().then(() => {
          state.decoding = false;
          startSong(nowSafe());
        }).catch(() => {
          state.decoding = false;
        });
      }
      return;
    }
    if (ctx.state !== "running") ctx.resume().catch(() => 0);
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = state.buffer;
    src.playbackRate.value = state.chart ? state.chart.pitch : 1;
    gain.gain.value = state.chart ? state.chart.volume : 1;
    src.connect(gain);
    try {
      gain.connect(getBusMus() || ctx.destination);
    } catch {
      gain.connect(ctx.destination);
    }
    const pitch = state.chart ? state.chart.pitch : 1;
    const when = ctx.currentTime - ts;
    try {
      if (when >= ctx.currentTime - 0.01) {
        src.start(when);
        state.songChart0 = 0;
        state.songCtx0 = when;
      } else {
        src.start(ctx.currentTime, Math.max(0, ts) * pitch);
        state.songChart0 = Math.max(0, ts);
        state.songCtx0 = ctx.currentTime;
      }
    } catch {
      src.start();
      state.songChart0 = Math.max(0, ts);
      state.songCtx0 = ctx.currentTime;
    }
    state.source = src;
    state.songStarted = true;
  }
  __name(startSong, "startSong");
  function songChartTime() {
    const ctx = gameAc();
    if (!ctx || !state.songStarted) return null;
    if (ctx.currentTime < state.songCtx0) return 0;
    return state.songChart0 + (ctx.currentTime - state.songCtx0);
  }
  __name(songChartTime, "songChartTime");
  function stopSong() {
    if (state.source) {
      try {
        state.source.stop();
      } catch {
      }
    }
    state.source = null;
    state.songStarted = false;
  }
  __name(stopSong, "stopSong");
  function songDuration() {
    if (!state.buffer) return 0;
    const pitch = state.chart && state.chart.pitch ? state.chart.pitch : 1;
    return state.buffer.duration / pitch;
  }
  __name(songDuration, "songDuration");
  async function maybeDecode() {
    if (state.songBytes) await decodeSong();
  }
  __name(maybeDecode, "maybeDecode");

  // src/coremods/adofai/debug-api.ts
  function setChecked(id, value) {
    const el = document.getElementById(id);
    if (el) el.checked = value;
  }
  __name(setChecked, "setChecked");
  function exposeDebugApi() {
    const api = {
      state,
      parseAdoFai,
      buildTimeline,
      unzip,
      loadText(text) {
        state.chart = buildTimeline(parseAdoFai(text));
        showLoaded();
        return state.chart;
      },
      async loadSongBytes(bytes, name) {
        state.songBytes = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
        state.songName = name || "song.ogg";
        state.buffer = null;
        await maybeDecode();
        showLoaded();
      },
      setNoFail(v) {
        state.noFail = !!v;
        setChecked("adofai-nofail", state.noFail);
      },
      setAutoplay(v) {
        state.autoplay = !!v;
        setChecked("adofai-auto", state.autoplay);
      },
      setNailSfx(v) {
        state.nailSfx = !!v;
        setChecked("adofai-nail-sfx", state.nailSfx);
      },
      setHammerSfx(v) {
        state.hammerSfx = !!v;
        setChecked("adofai-hammer-sfx", state.hammerSfx);
      },
      setBgSfx(v) {
        state.bgSfx = !!v;
        setChecked("adofai-bg-sfx", state.bgSfx);
      },
      setMuteSfx(v) {
        setMuteSfx(v);
      },
      setMenuOpen(v) {
        state.menuOpen = !!v;
        applyMenuOpen();
      },
      seekTo(ts, opts) {
        return seekTo(ts, opts);
      },
      songChartTime() {
        return songChartTime();
      },
      setScrollPct(v) {
        return setScrollPct(v);
      }
    };
    window.__adofaiMod = api;
  }
  __name(exposeDebugApi, "exposeDebugApi");

  // src/coremods/adofai/runtime/autoplay.ts
  function resetAutoplay() {
    if (!state.chart) return;
    state.scrollDirty = false;
    for (const note of state.chart.notes) {
      note.autoHit = false;
      note.seen = 0;
    }
  }
  __name(resetAutoplay, "resetAutoplay");
  function autoHit(note) {
    const lane = note.l || 0;
    const hammer = getHams()[lane] && getHams()[lane].u;
    if (!hammer || hammer.hold) return false;
    const ts = note.tp;
    if (note.k === 4) {
      note.hd = 1;
      hammer.hold = note;
      hammer.pid = "adofai-auto";
      hammer.tick = 0;
      callPullOn(note, ts);
      state.holding = true;
      return true;
    }
    const ez = readEasy(note.bd.i);
    callDrive(note, ts, hammer, ez);
    return note.st === 1;
  }
  __name(autoHit, "autoHit");
  function runAutoplay(ts) {
    if (!state.chart) return;
    for (const src of state.chart.notes) {
      if (src.t > ts) break;
      if (src.autoHit) continue;
      const note = chartNotes(getNotes()).find((n) => n.custom === src);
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

  // src/coremods/adofai/hooks.ts
  function customPlan() {
    return { c: "", lv: 1, two: false, n: 0, p: -1, up: 2, hb: 0, side: 0, both: false };
  }
  __name(customPlan, "customPlan");
  function customRunWanted(stockSongActive2) {
    if (!state.chart) return false;
    if (state.wantCustom) return true;
    return !stockSongActive2();
  }
  __name(customRunWanted, "customRunWanted");
  function takeNextBoard(api) {
    const value = api.getNextB();
    api.setNextB(value + 1);
    return value;
  }
  __name(takeNextBoard, "takeNextBoard");
  function registerAdoFaiHooks(api) {
    api.hook("plan", (next, i) => {
      if (!state.active) return next(i);
      return customPlan();
    });
    api.hook("chart", (next, i) => {
      if (!state.active) return next(i);
      return notesForBoard(i).map((n) => [0, n.type || (n.kind === "hold" ? 4 : 1), 0]);
    });
    api.hook("addRow", (next, i) => hookedAddRow(i, next));
    api.hook("grow", (next, ts) => {
      if (!state.active) return next(ts);
      const B = boardOf(ts);
      const md = api.getMd();
      while (api.getNextB() <= B + md.ahead && api.getNextB() <= state.lastBoard + md.ahead) {
        api.callAddRow(takeNextBoard(api));
      }
      while (!state.relayout && api.getBoards().length && api.getBoards()[0].i < B - 2) {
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
      if (!state.relayout && state.autoplay && (api.getMode() === "play" || api.getMode() === "wait")) runAutoplay(ts);
    });
    api.hook("drum", (next, ts) => {
      if (!state.active) return next(ts);
      startSong(ts);
    });
    api.hook("start", (next, h) => {
      stopSong();
      const custom = customRunWanted(api.stockSongActive);
      if (!custom) state.wantCustom = false;
      state.active = custom;
      state.holding = false;
      resetAutoplay();
      if (state.active) {
        api.clearStockSong();
        api.markDebugUsed();
        state.endTime = state.chart.endTime;
        refreshLastBoard();
        try {
          const buildRun2 = api.original("buildRun");
          if (buildRun2) buildRun2();
        } catch {
        }
      }
      const result = next(h);
      if (state.active) api.markDebugUsed();
      try {
        if (api.getMode() !== "title") state.wantCustom = false;
      } catch {
        state.wantCustom = false;
      }
      if (state.active && state.startAt > 0.05) seekTo(state.startAt, { resume: true });
      return result;
    });
    api.hook("buildRun", (next) => {
      stopSong();
      state.holding = false;
      resetAutoplay();
      return next();
    });
    api.hook("hurt", (next, p, x) => {
      next(p, x);
      if (state.noFail && p) p.hp = Math.min(p.hp || 0, Math.max(0, api.getMd().life - 1));
    });
    api.hook("snap", (next, q, x) => {
      if (state.noFail) return;
      return next(q, x);
    });
    api.hook("finish", (next, c) => {
      if (state.active && c && nowSafe() < clearAt()) return;
      if (!c || !songStillPlaying()) stopSong();
      const result = next(c);
      state.active = false;
      return result;
    });
    api.hook("tick", (next, dt) => {
      if (state.scrollDirty && state.active && (api.getMode() === "play" || api.getMode() === "wait" || api.getMode() === "pause")) {
        relayoutScroll(nowSafe());
      }
      if (state.active && state.autoplay && (api.getMode() === "play" || api.getMode() === "wait")) {
        runAutoplay(nowSafe());
      }
      next(dt);
      if (!state.active) return;
      const ts = nowSafe();
      syncScroll(ts);
      try {
        api.callPoseHammer(dt, ts);
      } catch {
      }
      if (state.autoplay && (api.getMode() === "play" || api.getMode() === "wait")) runAutoplay(ts);
      updateScrubber(ts);
      if (api.getMode() === "play" && ts > clearAt()) {
        try {
          api.callFinish(true);
        } catch {
        }
      }
    });
    api.hook("audioOn", (next) => {
      next();
      const ctx = api.getAc();
      if (ctx) state.ac = ctx;
    });
    api.hook("audioFresh", (next) => {
      next();
      const ctx = api.getAc();
      if (ctx) state.ac = ctx;
    });
    api.hook("pauseRun", (next) => {
      stopSong();
      return next();
    });
    api.hook("resumeRun", (next) => {
      setSfxScope("bg");
      let result;
      try {
        result = next();
      } finally {
        setSfxScope("");
      }
      state.songStarted = false;
      return result;
    });
    api.hook("label", (next) => {
      const saved = api.getMade();
      let result;
      try {
        if (state.active) api.setMade(pictureStage(saved));
        result = next();
      } finally {
        api.setMade(saved);
      }
      markMadeSound();
      return result;
    });
    api.hook("boardDone", (next, i) => {
      if (!state.active) return next(i);
      api.markDebugUsed();
      const bpm = api.readBpmOf(i + 1, SCROLL_BPM);
      const P = 60 / (bpm || SCROLL_BPM);
      api.setMade(i + 1);
      api.callScBoard(i);
      const stage = pictureStage(api.getMade());
      const last = pictureStage(1e9);
      const pic2 = api.getPic();
      if (api.getMade() > last && pic2 && pic2.n === stage) {
        api.setPopAt(api.getTm() + P * 0.8);
        return;
      }
      api.callPicGo(stage, P * 1.6);
      api.setPopAt(api.getTm() + P * 0.8);
      api.callSetBack(api.readPlaceSky(stage));
    });
    api.hook("hit", (next, k, vol, rate, when, bus) => {
      const mute = shouldMuteSfx(k, bus);
      clearMadeSound();
      if (mute) return;
      return next(k, vol, rate, when, bus);
    });
    api.hook("toTitle", (next) => {
      stopSong();
      state.active = false;
      state.wantCustom = false;
      state.scrubbing = false;
      const result = next();
      refreshSongButton();
      return result;
    });
    if (api.original("songList")) {
      api.hook("songList", (next, h) => {
        const result = next(h);
        installSongButton();
        return result;
      });
    }
  }
  __name(registerAdoFaiHooks, "registerAdoFaiHooks");

  // src/coremods/adofai/index.ts
  var adofaiMod = {
    id: "adofai",
    prepare() {
      wrapAudioContexts();
    },
    setup(api) {
      registerAdoFaiHooks(api);
    },
    afterReady() {
      mountPanel();
      installSongButton();
      exposeDebugApi();
    }
  };

  // src/meta.ts
  var META = {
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
  var versionMod = {
    id: "version",
    setup(api) {
      if (api.original("i18nDom")) {
        api.hook("i18nDom", (next) => {
          next();
          applyVersionLabels();
        });
      }
    },
    afterReady() {
      applyVersionLabels();
    }
  };

  // src/coremods/index.ts
  var coreMods = [versionMod, adofaiMod];

  // src/modloader/external-mods.ts
  var externalMods = [];

  // src/modloader/registry.ts
  var bundledMods = [...coreMods, ...externalMods];

  // src/modloader/index.ts
  function bootModLoader() {
    const win = window;
    if (win.__kanaderuModLoaderPage || win.__adofaiMod) return;
    win.__kanaderuModLoaderPage = true;
    for (const mod of bundledMods) mod.prepare?.();
    const boot = /* @__PURE__ */ __name(() => {
      if (!gameReady()) {
        setTimeout(boot, 50);
        return;
      }
      installDispatcher();
      for (const mod of bundledMods) mod.setup(hookApi);
      for (const mod of bundledMods) mod.afterReady?.();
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
    }
    __name(injectInto, "injectInto");
    if (/\/games\/kanaderu\/?/.test(location.pathname)) {
      injectInto(document);
      return;
    }
    const watch = /* @__PURE__ */ __name(() => {
      const frame = document.querySelector(GAME_DOM.parentFrame);
      if (!frame) return;
      const run = /* @__PURE__ */ __name(() => {
        try {
          const doc = frame.contentDocument;
          const win = frame.contentWindow;
          if (!doc) return;
          if (doc.getElementById("adofai-mod")) return;
          if (win && (win.__adofaiMod || win.__kanaderuModLoaderPage)) return;
          injectInto(doc);
        } catch {
        }
      }, "run");
      frame.addEventListener("load", run);
      run();
    }, "watch");
    watch();
    new MutationObserver(watch).observe(document.documentElement, { childList: true, subtree: true });
  })();
})();
