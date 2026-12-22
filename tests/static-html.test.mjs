import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { resolve, join, relative } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const PUB = resolve(ROOT, "public");
const PAGES = [
  "index.html",
  "brine-salt-scaler.html",
  "mother-sauce-roux.html",
  "carryover-pull-temp.html",
  "emulsion-vinaigrette.html",
  "grain-stock-scaler.html",
  "savory-batch-scaler.html",
];
const read = (f) => readFileSync(resolve(PUB, f), "utf8");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if ([".git", "node_modules"].includes(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

test("the hub, all 6 calculator pages, LICENSE, NOTICE, README, and _headers exist", () => {
  for (const f of PAGES) assert.ok(existsSync(resolve(PUB, f)), "Missing public/" + f);
  for (const f of ["LICENSE", "NOTICE", "README.md"]) assert.ok(existsSync(resolve(ROOT, f)), "Missing " + f);
  assert.ok(existsSync(resolve(PUB, "_headers")), "Missing public/_headers");
  assert.deepEqual(readdirSync(PUB).filter((f) => f.endsWith(".html")).sort(), [...PAGES].sort(), "exactly the hub and 6 calculators");
  assert.ok(readFileSync(resolve(ROOT, "NOTICE"), "utf8").includes("John Carioto"), "NOTICE must attribute John Carioto");
  assert.ok(readFileSync(resolve(ROOT, "LICENSE"), "utf8").includes("Apache License"), "LICENSE must be Apache-2.0");
});

test("the hub links to all 6 calculators, and every page links back to the hub", () => {
  const hub = read("index.html");
  for (const f of PAGES.slice(1)) assert.ok(hub.includes('href="' + f + '"'), "hub missing " + f);
  for (const f of PAGES) assert.ok(read(f).includes('href="index.html"'), f + " has no hub link");
});

test("HTML pages have no inline scripts, inline handlers, or inline styles", () => {
  for (const page of PAGES) {
    const html = read(page);
    assert.ok(!/<script(?![^>]*\bsrc=)/i.test(html), "Inline <script> in " + page);
    assert.ok(!/\son[a-z]+\s*=/i.test(html), "Inline event handler in " + page);
    assert.ok(!/\sstyle\s*=/i.test(html) && !/<style/i.test(html), "Inline style in " + page);
    assert.ok(!/javascript:/i.test(html), "javascript: URL in " + page);
  }
});

test("every page carries the strict Content-Security-Policy meta tag", () => {
  for (const page of PAGES) {
    const m = read(page).match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
    assert.ok(m, page + " has no CSP meta");
    for (const d of ["default-src 'self'", "script-src 'self'", "style-src 'self'", "object-src 'none'", "base-uri 'none'", "form-action 'none'"]) {
      assert.ok(m[1].includes(d), page + " CSP missing " + d);
    }
    assert.ok(!/unsafe-inline|unsafe-eval/.test(m[1]), page + " CSP allows unsafe code");
  }
});

test("_headers ships a strict CSP and security headers", () => {
  const h = read("_headers");
  for (const d of ["Content-Security-Policy:", "script-src 'self'", "frame-ancestors 'none'", "X-Content-Type-Options: nosniff", "Referrer-Policy: no-referrer"]) {
    assert.ok(h.includes(d), "_headers missing " + d);
  }
  assert.ok(!/unsafe-inline|unsafe-eval/.test(h));
});

test("every local link, asset, and module import resolves, with no external resources", () => {
  for (const page of PAGES) {
    const html = read(page);
    for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = m[1];
      if (/^https?:\/\//.test(target)) continue;
      if (target.startsWith("#")) { assert.ok(html.includes('id="' + target.slice(1) + '"'), page + " missing fragment " + target); continue; }
      assert.ok(existsSync(resolve(PUB, target)), "Broken local link " + target + " in " + page);
    }
  }
  for (const f of walk(resolve(PUB, "js"))) {
    const src = readFileSync(f, "utf8");
    for (const m of src.matchAll(/from\s+"([^"]+)"/g)) assert.ok(existsSync(resolve(f, "..", m[1])), "Broken import " + m[1] + " in " + f);
  }
});

test("every form control has a label", () => {
  for (const page of PAGES.slice(1)) {
    const html = read(page);
    for (const m of html.matchAll(/<(input|select)\b[^>]*\bid="([^"]+)"/g)) {
      const before = html.slice(0, m.index);
      const open = before.lastIndexOf("<label");
      const close = before.lastIndexOf("</label>");
      assert.ok(open > close || html.includes('for="' + m[2] + '"'), page + ": #" + m[2] + " has no label");
    }
  }
});

test("JavaScript uses no HTML-string sinks, eval, or inline style writes", () => {
  for (const f of walk(resolve(PUB, "js"))) {
    const src = readFileSync(f, "utf8");
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function|\.style\b|setAttribute\(\s*["']style/.test(src), relative(ROOT, f) + " uses an unsafe sink");
  }
});

test("no leaked secrets, emails, private paths, or placeholder text anywhere in the repo", () => {
  // Patterns are assembled from pieces so this file does not itself contain the strings it forbids.
  const j = (...parts) => parts.join("");
  const bad = [new RegExp(j("/", "work", "space")), new RegExp(j("/", "home", "/", "box")), new RegExp(j("gm", "ail"), "i"),
    new RegExp(j("Hot", "Onion", "Juice"), "i"), new RegExp(j("John", "C", "1009"), "i"), new RegExp(j("gr", "ok"), "i"),
    new RegExp(j("\\bcurs", "or\\b(?!\\s*:)"), "i"), new RegExp(j("btu", "logic"), "i"),
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/, /gh[pousr]_[A-Za-z0-9]{20,}/, /AKIA[0-9A-Z]{16}/, new RegExp(j("BEGIN [A-Z ]*PRIV", "ATE KEY")),
    new RegExp(j("lor", "em ips", "um"), "i"), new RegExp(j("\\bTO", "DO\\b"))];
  for (const f of walk(ROOT)) {
    if (!/\.(html|m?js|css|txt|md|svg|yml|json)$|_headers$|NOTICE$|LICENSE$/.test(f)) continue;
    const src = readFileSync(f, "utf8");
    for (const re of bad) assert.ok(!re.test(src), relative(ROOT, f) + " matches " + re);
  }
});
