import { calcBatchScale } from "./calc-core.mjs";
import { SAVORY_RECIPES } from "./data.mjs";
import { setWarnings, setTableRows } from "./ui-common.mjs";

const recipeSel = document.getElementById("recipeId");
const scaleInput = document.getElementById("scaleFactor");
const servInput = document.getElementById("targetServings");

for (const [id, r] of Object.entries(SAVORY_RECIPES)) {
  const opt = document.createElement("option");
  opt.value = id;
  opt.textContent = r.name;
  recipeSel.appendChild(opt);
}
recipeSel.value = "9.0";

function update(source) {
  try {
    const useServ = source === "servings";
    const res = calcBatchScale({
      recipeId: recipeSel.value,
      scaleFactor: useServ ? 1 : Number(scaleInput.value),
      targetServings: useServ ? Number(servInput.value) : null,
    });
    if (useServ) scaleInput.value = res.scaleFactor;
    else servInput.value = res.servings;

    document.getElementById("dMass").textContent = `${res.totalMassG} g`;
    document.getElementById("dScale").textContent = `${res.scaleFactor}× (${res.servings} servings)`;
    document.getElementById("dBase").textContent = res.baselineName;
    setWarnings(document.getElementById("warn"), [res.nonLinearNote]);

    setTableRows(document.getElementById("outRows"), res.rows.map((r) => [
      r.nonLinearFlag ? `${r.name} — Note: ${r.nonLinearFlag}` : r.name,
      { text: `${r.scaledG} g`, cls: "num" },
      { text: `${r.savoryPct}%`, cls: "num" },
    ]));
  } catch (err) {
    setWarnings(document.getElementById("warn"), [err.message]);
  }
}

recipeSel.addEventListener("change", () => update("factor"));
scaleInput.addEventListener("input", () => update("factor"));
servInput.addEventListener("input", () => update("servings"));
update("factor");
