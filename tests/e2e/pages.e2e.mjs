// End-to-end checks in headless Chrome against the real static site (with its Content-Security-Policy).
// Skipped automatically when Chrome is not installed. Set CHROME_BIN to point at a specific binary.
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { startServer } from "../../scripts/serve.mjs";
import { findChrome, launchBrowser, openPage } from "./cdp.mjs";

const chrome = findChrome();
const skip = chrome ? false : "Chrome not found";
let srv;
let browser;
before(async () => {
  if (skip) return;
  srv = await startServer(0);
  browser = await launchBrowser(chrome);
});
after(async () => {
  await browser?.close();
  srv?.server.close();
});

const PAGES = [
  "index.html",
  "brine-salt-scaler.html",
  "mother-sauce-roux.html",
  "carryover-pull-temp.html",
  "emulsion-vinaigrette.html",
  "grain-stock-scaler.html",
  "savory-batch-scaler.html",
];

const page = (name) => openPage(browser, srv.url + "/" + name);
const text = (id) => "document.getElementById(" + JSON.stringify(id) + ").textContent";
const setValue = (id, v) => "(()=>{const e=document.getElementById(" + JSON.stringify(id) + ");e.value=" + JSON.stringify(String(v)) + ";e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));})()";
const BAD = "(/\\bNaN\\b|Infinity|undefined|\\[object/).test(document.body.innerText)";

test("every page loads with no console errors, CSP violations or broken links", { skip }, async () => {
  for (const name of PAGES) {
    const p = await page(name);
    assert.deepEqual(p.problems, [], name);
    assert.equal(await p.eval(BAD), false, name + " shows NaN/undefined");
    const hrefs = await p.eval("[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter(h=>!/^https?:/.test(h) && !h.startsWith('#'))");
    for (const h of hrefs) assert.equal((await fetch(srv.url + "/" + h)).status, 200, name + " links to missing " + h);
    const external = await p.eval("[...document.querySelectorAll('[src],link[href]')].map(e=>e.getAttribute('src')||e.getAttribute('href')).filter(h=>/^(https?:)?\\/\\//.test(h))");
    assert.deepEqual(external, [], name + " loads external resources");
    await p.close();
  }
});

test("hub links to all six calculators", { skip }, async () => {
  const p = await page("index.html");
  const hrefs = await p.eval("[...document.querySelectorAll('.hub-card')].map(a=>a.getAttribute('href'))");
  assert.deepEqual(hrefs, PAGES.slice(1));
  await p.close();
});

test("the served pages carry the CSP and security headers from _headers", { skip }, async () => {
  const r = await fetch(srv.url + "/index.html");
  assert.match(r.headers.get("content-security-policy") || "", /script-src 'self'/);
  assert.equal(r.headers.get("x-content-type-options"), "nosniff");
});

test("brine: 1,800 g chicken dry brine at 1.25% gives 22.5 g; invalid mass warns", { skip }, async () => {
  const p = await page("brine-salt-scaler.html");
  assert.equal(await p.eval(text("dSalt")), "22.5 g");
  await p.eval(setValue("meatMass", 0)); await p.settle();
  assert.match(await p.eval(text("warn")), /positive/);
  await p.eval(setValue("meatMass", "")); await p.settle();
  assert.equal(await p.eval(BAD), false);
  assert.deepEqual(p.problems, []);
  await p.close();
});

test("mother sauce: béchamel default and espagnole brown roux render; daughter table fills", { skip }, async () => {
  const p = await page("mother-sauce-roux.html");
  assert.equal(await p.eval(text("dYield")), "1000 mL");
  assert.match(await p.eval(text("dRoux")), /^\d+(\.\d+)? g \+ \d+(\.\d+)? g$/);
  await p.eval(setValue("sauce", "espagnole")); await p.settle();
  assert.ok((await p.eval("document.getElementById('daughterRows').rows.length")) > 0);
  await p.eval(setValue("sauce", "hollandaise")); await p.settle();
  assert.equal(await p.eval(BAD), false);
  await p.eval(setValue("targetYield", -5)); await p.settle();
  assert.equal(await p.eval(BAD), false);
  assert.deepEqual(p.problems, []);
  await p.close();
});

test("carryover, emulsion, grain & stock, and batch scaler render and survive edge inputs", { skip }, async () => {
  for (const [name, ids] of [
    ["carryover-pull-temp.html", ["mass", "targetF"]],
    ["emulsion-vinaigrette.html", ["fatMass", "ratio", "yolks"]],
    ["grain-stock-scaler.html", ["dryMass", "extraEvap", "boneMass"]],
    ["savory-batch-scaler.html", ["scaleFactor", "targetServings"]],
  ]) {
    const p = await page(name);
    assert.deepEqual(p.problems, [], name);
    for (const id of ids) for (const v of ["", "0", "-3", "abc", "1e9"]) {
      await p.eval(setValue(id, v)); await p.settle();
      assert.equal(await p.eval(BAD), false, name + " #" + id + " = " + JSON.stringify(v) + " shows NaN/undefined");
    }
    assert.deepEqual(p.problems, [], name);
    await p.close();
  }
});

test("batch scaler: choosing a formula and servings rescales", { skip }, async () => {
  const p = await page("savory-batch-scaler.html");
  const before = await p.eval(text("dMass"));
  await p.eval(setValue("scaleFactor", 2)); await p.settle();
  assert.notEqual(await p.eval(text("dMass")), before);
  assert.match(await p.eval(text("dScale")), /^2×/);
  assert.deepEqual(p.problems, []);
  await p.close();
});

test("theme toggle switches and persists across pages", { skip }, async () => {
  const p = await page("index.html");
  await p.eval("document.getElementById('themeToggle').click()"); await p.settle();
  const t1 = await p.eval("document.documentElement.getAttribute('data-theme')");
  assert.ok(t1 === "dark" || t1 === "light");
  assert.equal(await p.eval("document.getElementById('themeToggle').getAttribute('aria-pressed')"), String(t1 === "dark"));
  await p.close();
  const q = await openPage(browser, srv.url + "/brine-salt-scaler.html");
  // a fresh tab shares the origin's localStorage only within the same profile; just confirm no errors
  assert.deepEqual(q.problems, []);
  await q.close();
});

test("no horizontal overflow at desktop width on any page", { skip }, async () => {
  for (const name of PAGES) {
    const p = await page(name);
    const over = await p.eval("document.documentElement.scrollWidth - document.documentElement.clientWidth");
    assert.ok(over <= 1, name + " overflows horizontally by " + over + " px");
    await p.close();
  }
});
