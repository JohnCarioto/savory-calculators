import test from "node:test";
import assert from "node:assert/strict";
import {
  fToC,
  cToF,
  calcBrineSalt,
  calcMotherSauce,
  calcCarryover,
  calcEmulsion,
  calcGrain,
  calcStock,
  calcBatchScale,
} from "../public/js/calc-core.mjs";

test("temperature conversions round cleanly", () => {
  assert.equal(fToC(32), 0);
  assert.equal(fToC(212), 100);
  assert.equal(fToC(165), 73.9);
  assert.equal(cToF(100), 212);
});

test("Brine & Salt: Ch. 2 worked example — 1.8 kg chicken dry brine at 1.25%", () => {
  const res = calcBrineSalt({ mode: "dry", meatMassG: 1800, saltPct: 1.25, saltType: "diamond_crystal" });
  assert.equal(res.saltG, 22.5);
  assert.equal(res.basisMassG, 1800);
  assert.equal(res.saltTsp, 8.04);
  assert.equal(res.cure1G, 0);
  assert.equal(res.warnings.length, 0);
});

test("Brine & Salt: equilibrium wet brine uses meat + water mass", () => {
  const res = calcBrineSalt({ mode: "eq_wet", meatMassG: 1000, waterMassG: 1000, saltPct: 1.25 });
  assert.equal(res.basisMassG, 2000);
  assert.equal(res.saltG, 25);
});

test("Brine & Salt: cure mode fixes Curing Salt #1 at 0.25% = 156 ppm nitrite", () => {
  const res = calcBrineSalt({ mode: "cure", meatMassG: 1000, saltPct: 2.5, includeCure1: true });
  assert.equal(res.saltG, 25);
  assert.equal(res.cure1G, 2.5);
  assert.equal(res.nitritePpm, 156);
});

test("Brine & Salt: ferment warns below 2% floor and works at 2% for 1 kg cabbage", () => {
  const ok = calcBrineSalt({ mode: "ferment", meatMassG: 1000, waterMassG: 0, saltPct: 2.0 });
  assert.equal(ok.saltG, 20);
  assert.equal(ok.warnings.length, 0);
  const low = calcBrineSalt({ mode: "ferment", meatMassG: 1000, waterMassG: 0, saltPct: 1.5 });
  assert.ok(low.warnings.some((w) => w.includes("2.0%")));
});

test("Brine & Salt: rejects zero or negative meat mass", () => {
  assert.throws(() => calcBrineSalt({ mode: "dry", meatMassG: 0, saltPct: 1.25 }));
  assert.throws(() => calcBrineSalt({ mode: "dry", meatMassG: -500, saltPct: 1.25 }));
});

test("Mother Sauce: Béchamel medium white roux and simmer loss", () => {
  const res = calcMotherSauce({ sauce: "bechamel", targetYieldMl: 880, body: "medium" });
  assert.equal(res.startingLiquidMl, 1000);
  assert.equal(res.butterG, 50);
  assert.equal(res.flourG, 50);
  assert.equal(res.totalRouxG, 100);
  assert.equal(res.daughters.length, 3);
});

test("Mother Sauce: Espagnole compensates brown roux for dextrinization", () => {
  const comp = calcMotherSauce({ sauce: "espagnole", targetYieldMl: 750, body: "medium", compensateRouxColor: true });
  const raw = calcMotherSauce({ sauce: "espagnole", targetYieldMl: 750, body: "medium", compensateRouxColor: false });
  assert.equal(comp.startingLiquidMl, 1000);
  assert.ok(comp.flourG > raw.flourG);
  assert.equal(comp.daughters.length, 4);
});

test("Mother Sauce: Hollandaise and Sauce Tomate non-roux formulas", () => {
  const hol = calcMotherSauce({ sauce: "hollandaise", targetYieldMl: 300 });
  assert.equal(hol.isRoux, false);
  assert.equal(hol.butterG, 225);
  assert.equal(hol.yolks, 3);
  const tom = calcMotherSauce({ sauce: "tomate", targetYieldMl: 800 });
  assert.equal(tom.startingLiquidMl, 1000);
  assert.equal(tom.tomatoesG, 800);
});

test("Carryover & Pull-Temp: roast whole chicken at 165 °F and breast at 155 °F FSIS hold", () => {
  const bird = calcCarryover({ cut: "whole_bird", massG: 1800, method: "roast_425", targetTempF: 165 });
  assert.equal(bird.minCarryF, 5);
  assert.equal(bird.maxCarryF, 10);
  assert.equal(bird.pullTempF, 157.5);
  assert.equal(bird.hold1PctSec, 0);

  const breast = calcCarryover({ cut: "breast_pan", massG: 200, method: "pan", targetTempF: 155 });
  assert.equal(breast.hold1PctSec, 44);
  assert.equal(breast.hold12PctSec, 54);
  assert.ok(breast.pullTempF < 155);

  const sv = calcCarryover({ cut: "breast_pan", massG: 200, method: "sous_vide", targetTempF: 150 });
  assert.equal(sv.expectedCarryF, 0);
  assert.equal(sv.pullTempF, 150);
  assert.equal(sv.hold1PctSec, 162);
});

test("Emulsion: 3:1 volume vinaigrette converts to ~2.72:1 by weight", () => {
  const v = calcEmulsion({ type: "vinaigrette", fatMassG: 135, oilToAcidRatio: 3, ratioMode: "volume" });
  assert.ok(v.weightRatio >= 2.65 && v.weightRatio <= 2.8);
  assert.ok(v.acidMassG > 48 && v.acidMassG < 52);
});

test("Emulsion: mayonnaise checks ~80% dispersed-phase ceiling and yolk load", () => {
  const ok = calcEmulsion({ type: "mayonnaise", fatMassG: 200, yolks: 1 });
  assert.equal(ok.maxSafeFatG, 240);
  const over = calcEmulsion({ type: "mayonnaise", fatMassG: 300, yolks: 1 });
  assert.ok(over.warnings.length >= 1);
});

test("Grain & Stock scalers match book ratios", () => {
  const rice = calcGrain({ grain: "long_grain_white", dryMassG: 300 });
  assert.equal(rice.waterG, 405);
  assert.equal(rice.saltG, 3);

  const stock = calcStock({ stockType: "chicken_white", boneMassG: 1200 });
  assert.equal(stock.waterG, 2640);
  assert.equal(stock.mirepoixTotalG, 180);
  assert.equal(stock.onionG, 90);
  assert.equal(stock.carrotG, 45);
  assert.equal(stock.celeryG, 45);
});

test("Savory Batch Scaler scales linearly and preserves Savory %", () => {
  const res = calcBatchScale({ recipeId: "9.0", scaleFactor: 2 });
  assert.equal(res.servings, 8);
  const bird = res.rows.find((r) => r.baseline);
  const salt = res.rows.find((r) => r.name.includes("salt"));
  assert.equal(bird.scaledG, 3600);
  assert.equal(bird.savoryPct, 100);
  assert.equal(salt.scaledG, 45);
  assert.equal(salt.savoryPct, 1.25);
});
