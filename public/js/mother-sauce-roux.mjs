import { calcMotherSauce } from "./calc-core.mjs";
import { setWarnings, setTableRows } from "./ui-common.mjs";

const ids = ["sauce", "targetYield", "body", "rouxColor", "compensate"];
const els = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]));

function update() {
  try {
    const res = calcMotherSauce({
      sauce: els.sauce.value,
      targetYieldMl: Number(els.targetYield.value),
      body: els.body.value,
      rouxColor: els.rouxColor.value === "auto" ? null : els.rouxColor.value,
      compensateRouxColor: els.compensate.checked,
    });
    document.getElementById("dYield").textContent = `${res.targetYieldMl} mL`;
    document.getElementById("dLiquid").textContent = res.isRoux ? `${res.startingLiquidMl} mL starting liquid` : (res.sauce === "hollandaise" ? `${res.butterG} g clarified butter` : `${res.startingLiquidMl} mL pre-simmer`);
    document.getElementById("dRoux").textContent = res.isRoux ? `${res.butterG} g + ${res.flourG} g` : (res.sauce === "hollandaise" ? `${res.yolks} yolks (${res.yolkG} g)` : "Reduction (no roux)");
    document.getElementById("dRouxNote").textContent = res.isRoux ? `${res.rouxColorLabel} (${res.thickeningPowerPct}% power, ${res.cookMin})` : res.aromaticsNote;
    setWarnings(document.getElementById("warn"), res.warnings);

    const rows = [];
    if (res.isRoux) {
      rows.push(["Starting liquid (100%)", { text: `${res.startingLiquidMl} mL`, cls: "num" }]);
      rows.push(["Butter / fat", { text: `${res.butterG} g`, cls: "num" }]);
      rows.push(["All-purpose flour", { text: `${res.flourG} g`, cls: "num" }]);
      rows.push(["Total roux (% of liquid)", { text: `${res.totalRouxG} g (${res.rouxPctOfLiquid}%)`, cls: "num" }]);
    } else if (res.sauce === "hollandaise") {
      rows.push(["Clarified butter (100%)", { text: `${res.butterG} g`, cls: "num" }]);
      rows.push(["Large egg yolks", { text: `${res.yolks} (${res.yolkG} g)`, cls: "num" }]);
      rows.push(["Vinegar / lemon reduction", { text: `${res.acidG} g`, cls: "num" }]);
      rows.push(["Warm water", { text: `${res.waterG} g`, cls: "num" }]);
    } else {
      rows.push(["Crushed / peeled tomatoes", { text: `${res.tomatoesG} g`, cls: "num" }]);
      rows.push(["White stock", { text: `${res.stockG} g`, cls: "num" }]);
      rows.push(["Olive oil or salt pork", { text: `${res.fatG} g`, cls: "num" }]);
      rows.push(["Mirepoix", { text: `${res.mirepoixG} g`, cls: "num" }]);
    }
    rows.push(["Aromatics & seasoning (per L)", res.aromaticsNote]);
    setTableRows(document.getElementById("outRows"), rows);

    setTableRows(document.getElementById("daughterRows"), res.daughters.map((d) => [d.name, d.addPerL]));
  } catch (err) {
    setWarnings(document.getElementById("warn"), [err.message]);
  }
}

for (const el of Object.values(els)) el.addEventListener("input", update);
els.sauce.addEventListener("change", update);
els.body.addEventListener("change", update);
els.rouxColor.addEventListener("change", update);
els.compensate.addEventListener("change", update);
update();
