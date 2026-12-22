import { calcCarryover } from "./calc-core.mjs";
import { setWarnings, setTableRows } from "./ui-common.mjs";

const ids = ["cut", "mass", "method", "targetF"];
const els = Object.fromEntries(ids.map((id) => [id, document.getElementById(id)]));

function update() {
  try {
    const res = calcCarryover({
      cut: els.cut.value,
      massG: Number(els.mass.value),
      method: els.method.value,
      targetTempF: Number(els.targetF.value),
    });
    document.getElementById("dPull").textContent = `${res.pullTempF} °F / ${res.pullTempC} °C`;
    document.getElementById("dTarget").textContent = `Target: ${res.targetTempF} °F / ${res.targetTempC} °C`;
    document.getElementById("dCarry").textContent = `+${res.minCarryF}–${res.maxCarryF} °F`;
    document.getElementById("dRest").textContent = `Rest ${res.restMin}`;
    document.getElementById("dFsis").textContent = res.hold1PctSec > 0 ? `${res.hold1PctSec}s / ${res.hold12PctSec}s` : "Instant (0 s)";
    document.getElementById("dFsisNote").textContent = res.fsisNote;
    setWarnings(document.getElementById("warn"), res.warnings);

    setTableRows(document.getElementById("outRows"), [
      ["Cut", res.cutLabel],
      ["Pull temperature", { text: `${res.pullTempF} °F / ${res.pullTempC} °C`, cls: "num" }],
      ["Expected carryover rise", { text: `+${res.expectedCarryF} °F (range +${res.minCarryF} to +${res.maxCarryF} °F)`, cls: "num" }],
      ["Final core target", { text: `${res.targetTempF} °F / ${res.targetTempC} °C`, cls: "num" }],
      ["Recommended rest", res.restMin],
      ["USDA FSIS Appendix A (2021)", res.fsisNote],
    ]);
  } catch (err) {
    setWarnings(document.getElementById("warn"), [err.message]);
  }
}

for (const el of Object.values(els)) el.addEventListener("input", update);
els.cut.addEventListener("change", update);
els.method.addEventListener("change", update);
update();
