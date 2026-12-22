import { calcBrineSalt } from "./calc-core.mjs";
import { setWarnings, setTableRows } from "./ui-common.mjs";

const ids = ["mode", "meatMass", "waterMass", "saltPct", "sugarPct", "saltType", "thickness", "includeCure1"];
const els = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]));

function update() {
  try {
    const res = calcBrineSalt({
      mode: els.mode.value,
      meatMassG: Number(els.meatMass.value),
      waterMassG: Number(els.waterMass.value),
      saltPct: Number(els.saltPct.value),
      sugarPct: Number(els.sugarPct.value),
      saltType: els.saltType.value,
      thicknessCm: Number(els.thickness.value),
      includeCure1: els.includeCure1.checked,
    });
    document.getElementById("dSalt").textContent = `${res.saltG} g`;
    document.getElementById("dVol").textContent = `${res.saltTsp} tsp (${res.saltTbsp} tbsp) ${res.saltLabel}`;
    document.getElementById("dBasis").textContent = `${res.basisMassG} g`;
    document.getElementById("dTime").textContent = res.timingHint;
    document.getElementById("dCure").textContent = res.cure1G > 0 ? `${res.cure1G} g (${res.nitritePpm} ppm)` : "Not used";
    setWarnings(document.getElementById("warn"), res.warnings);

    const rows = [
      ["Basis mass (100%)", { text: `${res.basisMassG} g`, cls: "num" }],
      ["Salt", { text: `${res.saltG} g (${res.saltTsp} tsp)`, cls: "num" }],
    ];
    if (res.sugarG > 0) rows.push(["Sugar", { text: `${res.sugarG} g`, cls: "num" }]);
    if (res.cure1G > 0) rows.push(["Curing Salt #1 (fixed 0.25% meat)", { text: `${res.cure1G} g (${res.nitritePpm} ppm nitrite)`, cls: "num" }]);
    setTableRows(document.getElementById("outRows"), rows);
  } catch (err) {
    setWarnings(document.getElementById("warn"), [err.message]);
  }
}

for (const el of Object.values(els)) el.addEventListener("input", update);
els.mode.addEventListener("change", update);
els.includeCure1.addEventListener("change", update);
update();
