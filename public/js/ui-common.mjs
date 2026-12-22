// Shared UI helpers for the Savory Calculators pages: theme toggle, warnings, and table rendering.
// All DOM writes use textContent or createElement, never HTML strings.

const KEY = "savory-theme";

function currentTheme() {
  const set = document.documentElement.getAttribute("data-theme");
  if (set === "dark" || set === "light") return set;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function syncButton(btn) {
  const dark = currentTheme() === "dark";
  btn.setAttribute("aria-pressed", String(dark));
  btn.textContent = dark ? "Light mode" : "Dark mode";
}

export function initThemeToggle() {
  const btn = document.getElementById("themeToggle");
  if (!btn) return;
  syncButton(btn);
  btn.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem(KEY, next); } catch (e) { /* ignore */ }
    syncButton(btn);
  });
}

export function setWarnings(el, warnings) {
  el.textContent = "";
  if (!warnings || warnings.length === 0) return;
  el.textContent = warnings.join(" ");
}

export function setTableRows(tbody, rows) {
  tbody.textContent = "";
  for (const cols of rows) {
    const tr = document.createElement("tr");
    for (const col of cols) {
      const td = document.createElement("td");
      if (typeof col === "object" && col !== null) {
        td.textContent = col.text;
        if (col.cls) td.className = col.cls;
      } else {
        td.textContent = String(col);
      }
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
}

initThemeToggle();
