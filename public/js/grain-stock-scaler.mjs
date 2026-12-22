import { calcGrain, calcStock } from "./calc-core.mjs";
import { setWarnings, setTableRows } from "./ui-common.mjs";

const gIds = ["grain", "dryMass", "extraEvap"];
const sIds = ["stockType", "boneMass"];
const gEls = Object.fromEntries(gIds.map((id) => [id, document.getElementById(id)]));
const sEls = Object.fromEntries(sIds.map((id) => [id, document.getElementById(id)]));

function update() {
  try {
    const g = calcGrain({ grain: gEls.grain.value, dryMassG: Number(gEls.dryMass.value), extraEvapG: Number(gEls.extraEvap.value) });
    const s = calcStock({ stockType: sEls.stockType.value, boneMassG: Number(sEls.boneMass.value) });

    document.getElementById("dGrain").textContent = `${g.waterG} g water`;
    document.getElementById("dGrainNote").textContent = `Yield ~${g.cookedYieldG} g (${g.servings} servings) · ${g.cookMin}`;
    document.getElementById("dStock").textContent = `${s.expectedYieldMl} mL stock`;
    document.getElementById("dStockNote").textContent = `${s.waterG} g water · ${s.mirepoixTotalG} g mirepoix · ${s.simmerHours}`;
    setWarnings(document.getElementById("warn"), []);

    setTableRows(document.getElementById("grainRows"), [
      ["Dry grain (100%)", { text: `${g.dryMassG} g`, cls: "num" }],
      ["Water", { text: `${g.waterG} g (${g.waterRatio}:1 + evap)`, cls: "num" }],
      ["Salt", { text: `${g.saltG} g`, cls: "num" }],
      ["Expected cooked yield", { text: `~${g.cookedYieldG} g (${g.servings} servings)`, cls: "num" }],
      ["Cook & rest", g.cookMin],
    ]);

    setTableRows(document.getElementById("stockRows"), [
      ["Bones / carcasses (100%)", { text: `${s.boneMassG} g`, cls: "num" }],
      ["Cold water", { text: `${s.waterG} g`, cls: "num" }],
      ["Onion (50% mirepoix)", { text: `${s.onionG} g`, cls: "num" }],
      ["Carrot (25% mirepoix)", { text: `${s.carrotG} g`, cls: "num" }],
      ["Celery (25% mirepoix)", { text: `${s.celeryG} g`, cls: "num" }],
      ["Simmer checkpoint", `${s.simmerTempF} for ${s.simmerHours}`],
      ["Expected strained yield", { text: `~${s.expectedYieldMl} mL`, cls: "num" }],
    ]);
  } catch (err) {
    setWarnings(document.getElementById("warn"), [err.message]);
  }
}

for (const el of [...Object.values(gEls), ...Object.values(sEls)]) {
  el.addEventListener("input", update);
  el.addEventListener("change", update);
}
update();
