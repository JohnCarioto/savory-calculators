import { calcEmulsion } from "./calc-core.mjs";
import { setWarnings, setTableRows } from "./ui-common.mjs";

const ids = ["type", "fatMass", "ratio", "ratioMode", "yolks"];
const els = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]));

function update() {
  try {
    const res = calcEmulsion({
      type: els.type.value,
      fatMassG: Number(els.fatMass.value),
      oilToAcidRatio: Number(els.ratio.value),
      ratioMode: els.ratioMode.value,
      yolks: Number(els.yolks.value),
    });
    document.getElementById("dFat").textContent = `${res.fatMassG} g`;
    document.getElementById("dAcid").textContent = `${res.acidMassG} g acid`;
    document.getElementById("dEmul").textContent = res.dispersedVolPct ? `${res.dispersedVolPct}% oil vol` : (res.butterPerYolk ? `${res.butterPerYolk} g / yolk` : `${res.reducedLiquidG} g stock`);
    document.getElementById("dEmulNote").textContent = res.emulsifierLabel;
    setWarnings(document.getElementById("warn"), res.warnings);

    const rows = [
      ["Dispersed fat (100%)", { text: `${res.fatMassG} g`, cls: "num" }],
      ["Acid (vinegar / lemon)", { text: `${res.acidMassG} g`, cls: "num" }],
      ["Emulsifier", res.emulsifierLabel],
    ];
    if (res.waterG > 0) rows.push(["Water (aqueous phase buffer)", { text: `${res.waterG} g`, cls: "num" }]);
    if (res.reducedLiquidG) {
      rows.push(["Reduced stock / wine before mount", { text: `${res.reducedLiquidG} g`, cls: "num" }]);
      rows.push(["Starting liquid before reduction (~2.5×)", { text: `${res.startingLiquidG} g`, cls: "num" }]);
    }
    rows.push(["Salt (starting target)", { text: `${res.saltG} g`, cls: "num" }]);
    if (res.maxSafeFatG) rows.push(["Safe fat ceiling for yolk count", { text: `${res.maxSafeFatG} g`, cls: "num" }]);
    setTableRows(document.getElementById("outRows"), rows);
  } catch (err) {
    setWarnings(document.getElementById("warn"), [err.message]);
  }
}

for (const el of Object.values(els)) el.addEventListener("input", update);
els.type.addEventListener("change", update);
els.ratioMode.addEventListener("change", update);
update();
