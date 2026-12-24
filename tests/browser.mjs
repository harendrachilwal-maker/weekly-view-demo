// Clicks through the page in real Chrome at phone and laptop sizes, against the copy on this Mac and the stand-in for Claude.
// Run: node tests/browser.mjs <folder for screenshots>
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const SITE = process.env.SITE ?? "http://127.0.0.1:3211/", OUT = process.argv[2] ?? "screenshots";
mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const reset = () => execFileSync("npx", ["convex", "import", "--table", "runs", "--replace", "-y", "--format", "jsonArray", join(OUT, ".none.json")], { stdio: "ignore" });
writeFileSync(join(OUT, ".none.json"), "[]");
const prof = mkdtempSync(join(tmpdir(), "demo-"));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless", "--remote-debugging-port=9333", `--user-data-dir=${prof}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
let tabs; for (let i = 0; i < 40 && !tabs; i++) { await sleep(250); tabs = await fetch("http://127.0.0.1:9333/json").then((r) => r.json()).catch(() => null); }
const ws = new WebSocket(tabs.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const waiting = new Map(), errors = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id) waiting.get(d.id)?.(d.result ?? d.error);
  if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.text);
  if (d.method === "Log.entryAdded" && d.params.entry.level === "error" && !/status of 4|status of 5/.test(d.params.entry.text)) errors.push(d.params.entry.text);
};
const cdp = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const js = async (expression) => (await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.value;
await cdp("Page.enable"); await cdp("Runtime.enable"); await cdp("Log.enable");

let bad = 0;
const check = (name, ok, got = "") => { if (!ok) bad++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  -> ${JSON.stringify(got)}`}`); };
const until = async (expr, ms = 15000) => { for (let t = 0; t < ms; t += 100) { if (await js(expr)) return true; await sleep(100); } return false; };
const shown = (s) => `!document.getElementById(${JSON.stringify(s)}).hidden`;
const click = async (sel) => {
  await js(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({block:"center"})`);
  const p = await js(`(()=>{const r=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  for (const type of ["mousePressed", "mouseReleased"]) await cdp("Input.dispatchMouseEvent", { type, x: p.x, y: p.y, button: "left", clickCount: 1 });
};
const paste = async (text) => { await js(`messages.value="";messages.focus()`); await cdp("Input.insertText", { text }); await sleep(80); };
const shot = async (name, full = false) => {
  await sleep(full ? 1100 : 250);
  const r = await cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: full });
  writeFileSync(join(OUT, `${name}.png`), Buffer.from(r.data, "base64"));
};
const fits = () => js("document.documentElement.scrollWidth <= innerWidth");
const problem = () => js("problem.textContent");
const seen = () => fetch("http://127.0.0.1:8787/seen").then((r) => r.json()).then((s) => s.length);
const GOOD = "Mia, Mon: login fix is live\nLeo, Wed: can you pick a price before Friday?\nMia, Thu: new home screen is with Apple for review";

for (const [size, width, height, mobile] of [["laptop", 1280, 800, false], ["phone", 390, 844, true]]) {
  console.log(`\n${size} (${width}x${height})`);
  reset();
  await cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 2, mobile });
  await cdp("Page.navigate", { url: SITE }); await until("document.readyState==='complete' && !!window.EXAMPLE"); await sleep(300);
  check("first screen fits the width", await fits());
  check("says it doesn't save, names Claude, asks to change names", await js(`/don't save or log/.test(document.body.innerText)&&/Claude, by Anthropic/.test(document.body.innerText)&&/change real names first/i.test(document.body.innerText)`));
  await shot(`1-first-screen-${size}`, true);

  let before = await seen();
  await click("#go"); await sleep(200);
  check("empty box: friendly message", (await problem()) === "Paste a few team messages first.", await problem());
  await shot(`2-empty-box-${size}`);
  await paste("   \n  "); await click("#go"); await sleep(200);
  check("only spaces: same message", (await problem()) === "Paste a few team messages first.", await problem());
  await paste("Mia, Mon: login fix is live. ".repeat(1500)); await click("#go"); await sleep(200);
  check("43,500 characters: says how much too long", /31,\d{3} characters too long/.test(await problem()), await problem());
  check("very long text is kept, not cut", (await js("messages.value.length")) > 43000);
  check("very long text still fits the width", await fits());
  await shot(`3-too-long-${size}`);
  check("none of these called Claude", (await seen()) === before);

  await paste(GOOD); await click("#go"); await until(shown("working"), 2000);
  check("progress message shows", /Reading/.test(await js("step.textContent"))); await shot(`4-progress-${size}`);
  check("weekly view appears", await until(shown("view")));
  check("headline is right", (await js(`document.querySelector("#view h1").textContent`)) === "1 thing shipped. 1 needs you.", await js(`document.querySelector("#view h1").textContent`));
  check("code in a message shows as plain text", await js(`!document.querySelector("#view img") && document.querySelector("#view").textContent.includes("<img src=x")`));
  check("view fits the width", await fits());
  check("tries left shown", /4 tries left/.test(await js(`document.querySelector(".foot").textContent`)));
  await shot(`5-weekly-view-standin-${size}`, true);
  await click("#view summary"); await js(`[...document.querySelectorAll(".chip")].find(b=>b.textContent==="Blocked").click()`);
  check("filter works", (await js(`document.querySelectorAll("#view .item").length`)) === 1);
  await click("#view .home"); check("Start over goes back", await js(shown("start")));

  await paste(GOOD + " TEST-RECIPE"); await click("#go"); await sleep(300); await until(shown("start"));
  check("text with no updates: explains", /couldn't find any team updates/.test(await problem()), await problem());
  await paste(GOOD + " TEST-REFUSE"); await click("#go"); await sleep(300); await until(shown("start"));
  check("Claude declines: explains", /declined/.test(await problem()), await problem());
  await paste(GOOD + " TEST-HUGE"); await click("#go"); await sleep(300); await until(shown("start"));
  check("answer cut short: explains", /too much in there/.test(await problem()), await problem());
  await paste(GOOD + " TEST-ERROR"); await click("#go"); await sleep(300); await until(shown("start"), 30000);
  check("Claude is down: explains, try not counted", /wasn't counted/.test(await problem()), await problem());
  check("the pasted text is still in the box after an error", (await js("messages.value")).includes("login fix"));
  await paste(GOOD); await click("#go"); await sleep(300); await until(shown("view"));
  check("5th try works and says it's the last", /last try today/.test(await js(`document.querySelector(".foot").textContent`)), await js(`document.querySelector(".foot")?.textContent`));
  before = await seen();
  await click("#view .home"); await paste(GOOD); await click("#go"); await sleep(300); await until(shown("start"));
  check("6th try is stopped", /used your 5 tries/.test(await problem()), await problem());
  check("6th try never reached Claude", (await seen()) === before);
  await shot(`6-limit-reached-${size}`);

  await click("#see-example"); check("example opens", await js(shown("raw"))); check("example fits the width", await fits());
  await shot(`7-example-messages-${size}`);
  await click("#sort"); await until(shown("view"));
  check("example turns into the view", (await js(`document.querySelector("#view h1").textContent`)) === "6 things shipped. 2 need you.");
  check("example view fits the width", await fits());
  await shot(`8-example-view-${size}`, true);
}
check("\nno errors in the browser", !errors.length, errors);
ws.close(); chrome.kill(); await sleep(500); rmSync(prof, { recursive: true, force: true }); rmSync(join(OUT, ".none.json"));
console.log(bad ? `\n${bad} FAILED` : "\nALL PASSED");
process.exit(bad ? 1 : 0);
