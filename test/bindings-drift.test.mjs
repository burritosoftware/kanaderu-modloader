import assert from "node:assert/strict";
import {
  buildDriftReport,
  checkDom,
  extractGameScript,
  readTypedSignatures,
  scanGameScript
} from "../scripts/generate-bindings.mjs";

const html = `<!doctype html>
<html>
<body data-m="title">
<script>
self.LANG=(()=>{let l="";try{l=new URLSearchParams(location.search).get("lang")||localStorage.getItem("sbcg-lang")||""}catch(e){}l=(l||navigator.language||"ja").toLowerCase();return l})();
</script>
<div class="title">かなでる</div>
<div id="menu"><h1 id="ttl">かなでる<small id="tts"></small></h1>
<button id="edl" role="switch"><span>Endless</span><i></i></button></div>
<div id="sgs"></div><div id="sgl"></div>
<div id="ask" class="box"><div><p>Paused</p><div class="bt"><button id="sgx">Close</button></div></div></div>
<div class="foot"><button id="rk"><span id="rkn"></span></button><button id="calb"></button><button id="snd"></button></div>
<div id="ms"><span id="jl"></span><span id="jn"></span></div>
<div id="jd"></div><div id="scl"></div><div id="sgb"></div>
<script>
window.__k = {};
function tick(dt) {}
function start(h) {}
function plan(i) { return { c: "", hb: 0 }; }
function chart(i) { return []; }
function addRow(i) { return { i }; }
function grow(ts) {}
function drum(ts) {}
function buildRun() {}
function hurt(p, x) {}
function snap(q, x) {}
function finish(c) {}
function audioOn() {}
function audioFresh() {}
function pauseRun() {}
function resumeRun() {}
function hit(k, vol, rate, when, bus) {}
function toTitle() {}
function label() {}
function boardDone(i) {}
const b = document.createElement("button");
b.className = "sg";
</script>
</body>
</html>`;

const script = extractGameScript(html);
const scan = scanGameScript(script);
assert.equal(scan.callables.hit.params.join(","), "k,vol,rate,when,bus");
assert.equal(scan.callables.start.params.join(","), "h");

const typed = readTypedSignatures();
assert.equal(typed.hit.required, 1);
assert.equal(typed.start.required, 0);
assert.ok(typed.strikeAt.max >= 3);

assert.deepEqual(checkDom(html, script), []);
assert.ok(checkDom(html.replace('id="sgl"', 'id="gone"'), script).some((item) => item.target === "#sgl"));

const report = buildDriftReport({
  source: "fixture",
  previousCatalog: { functions: scan.functions, lets: scan.lets, consts: scan.consts },
  scan,
  html,
  script,
  parentHtml: ""
});
assert.equal(report.types.length, 0);
assert.equal(report.dom.length, 0);

const drifted = scanGameScript(script.replace("function hit(k, vol, rate, when, bus)", "function hit(k)"));
assert.equal(drifted.callables.hit.params.join(","), "k");
assert.ok(drifted.callables.hit.params.length < scan.callables.hit.params.length);

console.log("bindings drift tests passed");
