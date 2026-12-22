// Pure calculation engine for Engineering Savory Calculators (zero DOM dependencies).
import {
  SALT_DENSITIES,
  CURE_NO_1_PCT,
  ROUX_COLORS,
  ROUX_BODIES,
  MOTHER_SAUCES,
  FSIS_CHICKEN_HOLDS,
  CARRYOVER_PROFILES,
  GRAINS,
  STOCK_PROFILES,
  SAVORY_RECIPES,
} from "./data.mjs";

const round = (n, digits = 2) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

export const fToC = (f) => round((f - 32) * (5 / 9), 1);
export const cToF = (c) => round(c * (9 / 5) + 32, 1);

function assertPositive(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new Error(`${name} must be a positive number.`);
  }
}

function assertNonNegative(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new Error(`${name} must be zero or positive.`);
  }
}

// 1. Equilibrium Brine & Salt Scaler
export function calcBrineSalt({
  mode = "dry",
  meatMassG = 1800,
  waterMassG = 0,
  saltPct = 1.25,
  sugarPct = 0,
  saltType = "diamond_crystal",
  includeCure1 = false,
  thicknessCm = 5,
}) {
  const density = SALT_DENSITIES[saltType];
  if (!density) throw new Error(`Unknown salt type: ${saltType}`);
  assertNonNegative(saltPct, "Target salt %");
  assertNonNegative(sugarPct, "Sugar %");

  const warnings = [];
  let basisMassG = 0;
  let timingHint = "";

  if (mode === "dry") {
    assertPositive(meatMassG, "Meat mass");
    basisMassG = meatMassG;
    if (saltPct < 0.8 || saltPct > 2.0) {
      warnings.push("Typical equilibrium dry brines for poultry and roasts run 1.0–1.5% salt.");
    }
    timingHint = thicknessCm <= 3
      ? "2–6 hours uncovered in refrigerator"
      : thicknessCm <= 7
        ? "12–24 hours uncovered in refrigerator"
        : "24–48 hours uncovered in refrigerator";
  } else if (mode === "eq_wet") {
    assertPositive(meatMassG, "Meat mass");
    assertPositive(waterMassG, "Water mass");
    basisMassG = meatMassG + waterMassG;
    if (saltPct < 0.8 || saltPct > 2.0) {
      warnings.push("Equilibrium wet brines typically target 1.0–1.5% of combined meat + water mass.");
    }
    timingHint = thicknessCm <= 3
      ? "12–24 hours refrigerated (cannot over-salt past equilibrium)"
      : "24–48 hours refrigerated (cannot over-salt past equilibrium)";
  } else if (mode === "trad_wet") {
    assertPositive(waterMassG, "Water mass");
    assertNonNegative(meatMassG, "Meat mass");
    basisMassG = waterMassG;
    if (saltPct < 4 || saltPct > 8) {
      warnings.push("Traditional non-equilibrium wet brines usually sit at 5–6% salt by water mass.");
    }
    timingHint = thicknessCm <= 3
      ? "1–3 hours refrigerated — pull on time so meat does not over-salt"
      : "4–12 hours refrigerated — time is the control";
  } else if (mode === "cure") {
    assertPositive(meatMassG, "Meat mass");
    basisMassG = meatMassG;
    if (saltPct < 2.0 || saltPct > 3.5) {
      warnings.push("Dry cures typically use 2.0–3.0% salt by meat mass.");
    }
    timingHint = "3–7 days refrigerated (roughly 1 day per 1.25 cm of half-thickness, plus 2 days)";
  } else if (mode === "ferment") {
    assertPositive(meatMassG, "Vegetable mass");
    assertNonNegative(waterMassG, "Water mass");
    basisMassG = meatMassG + waterMassG;
    if (saltPct < 2.0) {
      warnings.push("Warning: below 2.0% salt is under the standard safety floor for lacto-fermentation.");
    } else if (saltPct > 5.0) {
      warnings.push("Above 5.0% salt slows lactobacilli significantly.");
    }
    timingHint = "5–14 days at 65–72 °F / 18–22 °C until tangy and pH < 4.6";
  } else {
    throw new Error(`Unknown brine mode: ${mode}`);
  }

  const saltG = round(basisMassG * (saltPct / 100), 2);
  const sugarG = round(basisMassG * (sugarPct / 100), 2);
  const cure1G = (mode === "cure" && includeCure1) ? round(meatMassG * (CURE_NO_1_PCT / 100), 2) : 0;
  const nitritePpm = cure1G > 0 ? round((cure1G * 0.0625 / meatMassG) * 1e6, 0) : 0;

  return {
    mode,
    basisMassG: round(basisMassG, 1),
    saltG,
    saltTsp: round(saltG / density.gPerTsp, 2),
    saltTbsp: round(saltG / density.gPerTbsp, 2),
    saltLabel: density.label,
    sugarG,
    cure1G,
    nitritePpm,
    timingHint,
    warnings,
  };
}

// 2. Mother Sauce & Roux Ratio Calculator
export function calcMotherSauce({
  sauce = "bechamel",
  targetYieldMl = 1000,
  body = "medium",
  rouxColor = null,
  compensateRouxColor = true,
}) {
  const spec = MOTHER_SAUCES[sauce];
  if (!spec) throw new Error(`Unknown mother sauce: ${sauce}`);
  assertPositive(targetYieldMl, "Target yield");

  const warnings = [];
  if (sauce === "hollandaise") {
    // Clarified butter is ~70% of finished volume; 225 g butter yields ~300 mL sauce
    const batches = targetYieldMl / 300;
    const butterG = round(225 * batches, 1);
    const yolks = Math.max(1, Math.round(butterG / spec.butterPerYolkG));
    const yolkG = round(yolks * 18, 1);
    const acidG = round(yolks * spec.acidPerYolkG, 1);
    const waterG = round(yolks * 5, 1);
    const butterPerYolk = round(butterG / yolks, 1);
    if (butterPerYolk > 85) {
      warnings.push("Butter load exceeds 85 g per yolk; add another yolk or 10 g warm water to avoid splitting.");
    }
    return {
      sauce,
      label: spec.label,
      isRoux: false,
      targetYieldMl: round(targetYieldMl, 0),
      startingLiquidMl: 0,
      butterG,
      flourG: 0,
      yolks,
      yolkG,
      acidG,
      waterG,
      aromaticsNote: spec.aromaticsPerL,
      daughters: spec.daughters,
      warnings,
    };
  }

  const lossFactor = 1 - spec.simmerLossPct / 100;
  const startingLiquidMl = round(targetYieldMl / lossFactor, 0);

  if (sauce === "tomate") {
    const scale = startingLiquidMl / 1000;
    return {
      sauce,
      label: spec.label,
      isRoux: false,
      targetYieldMl: round(targetYieldMl, 0),
      startingLiquidMl,
      tomatoesG: round(800 * scale, 0),
      stockG: round(200 * scale, 0),
      fatG: round(32 * scale, 1),
      mirepoixG: round(120 * scale, 0),
      butterG: 0,
      flourG: 0,
      aromaticsNote: spec.aromaticsPerL,
      daughters: spec.daughters,
      warnings,
    };
  }

  const bodySpec = ROUX_BODIES[body];
  if (!bodySpec) throw new Error(`Unknown sauce body: ${body}`);
  const colorKey = rouxColor || spec.defaultRouxColor;
  const colorSpec = ROUX_COLORS[colorKey];
  if (!colorSpec) throw new Error(`Unknown roux color: ${colorKey}`);

  const liters = startingLiquidMl / 1000;
  const mult = compensateRouxColor ? colorSpec.flourMultiplier : 1.0;
  const butterG = round(bodySpec.fatPerL * liters * mult, 1);
  const flourG = round(bodySpec.flourPerL * liters * mult, 1);
  const totalRouxG = round(butterG + flourG, 1);
  const rouxPctOfLiquid = round((totalRouxG / startingLiquidMl) * 100, 1);

  if (colorKey === "dark" && sauce === "bechamel") {
    warnings.push("Dark roux will color and toast Béchamel far past a classic white sauce.");
  }

  return {
    sauce,
    label: spec.label,
    isRoux: true,
    bodyLabel: bodySpec.label,
    rouxColorLabel: colorSpec.label,
    cookMin: colorSpec.cookMin,
    thickeningPowerPct: round(colorSpec.thickeningPower * 100, 0),
    targetYieldMl: round(targetYieldMl, 0),
    startingLiquidMl,
    butterG,
    flourG,
    totalRouxG,
    rouxPctOfLiquid,
    aromaticsNote: spec.aromaticsPerL,
    daughters: spec.daughters,
    warnings,
  };
}

// 3. Carryover & Pull-Temp Estimator
export function calcCarryover({
  cut = "whole_bird",
  massG = 1800,
  method = "roast_425",
  targetTempF = 165,
}) {
  const profile = CARRYOVER_PROFILES[cut];
  if (!profile) throw new Error(`Unknown cut: ${cut}`);
  assertPositive(massG, "Mass");
  assertPositive(targetTempF, "Target core temperature");

  const warnings = [];
  const mFactor = profile.methodFactor[method] ?? 1.0;
  // Mass scaling gently adjusts carryover around the profile's default mass
  const massScale = Math.min(1.35, Math.max(0.75, Math.pow(massG / profile.defaultMassG, 0.25)));

  const minCarryF = round(profile.minCarryF * mFactor * massScale, 1);
  const maxCarryF = round(profile.maxCarryF * mFactor * massScale, 1);
  const expectedCarryF = round((minCarryF + maxCarryF) / 2, 1);
  const pullTempF = round(targetTempF - expectedCarryF, 1);

  // Look up USDA FSIS Appendix A hold time if target < 165 °F
  let fsisNote = "Safe instantaneously at 165 °F / 73.9 °C (USDA consumer default).";
  let hold1PctSec = 0;
  let hold12PctSec = 0;

  if (targetTempF < 150) {
    warnings.push("Below 150 °F / 65.6 °C requires extended sous-vide pasteurization times and is not recommended for pan or oven poultry.");
    fsisNote = "Below standard 150 °F pan/oven chart; consult full FSIS Appendix A pasteurization tables.";
  } else if (targetTempF < 165) {
    // Pick the conservative lower threshold in FSIS_CHICKEN_HOLDS
    const bracket = [...FSIS_CHICKEN_HOLDS].reverse().find((row) => targetTempF >= row.tempF) || FSIS_CHICKEN_HOLDS[0];
    hold1PctSec = bracket.hold1PctSec;
    hold12PctSec = bracket.hold12PctSec;
    fsisNote = `Hold at or above ${bracket.tempF} °F / ${bracket.tempC} °C for ${bracket.note}.`;
    if (cut === "breast_pan" && targetTempF < 155) {
      warnings.push("A thin pan-seared breast cools quickly off heat; use sous-vide or a warm foil rest to guarantee the full FSIS hold time.");
    }
  }

  if ((cut === "thigh_braise") && targetTempF < 175) {
    warnings.push("Dark meat is safe at 165 °F, but collagen converts best between 175–185 °F / 79–85 °C.");
  }

  return {
    cutLabel: profile.label,
    targetTempF,
    targetTempC: fToC(targetTempF),
    pullTempF,
    pullTempC: fToC(pullTempF),
    minCarryF,
    maxCarryF,
    expectedCarryF,
    restMin: profile.restMin,
    hold1PctSec,
    hold12PctSec,
    fsisNote,
    warnings,
  };
}

// 4. Emulsion & Vinaigrette Balancer
export function calcEmulsion({
  type = "vinaigrette",
  fatMassG = 135,
  oilToAcidRatio = 3,
  ratioMode = "volume", // "volume" or "weight" for vinaigrette
  yolks = 1,
}) {
  assertPositive(fatMassG, "Oil / butter mass");
  const warnings = [];
  const OIL_DENSITY = 0.915; // g/mL
  const VINEGAR_DENSITY = 1.01; // g/mL

  if (type === "vinaigrette") {
    assertPositive(oilToAcidRatio, "Oil-to-acid ratio");
    let acidMassG = 0;
    let weightRatio = oilToAcidRatio;
    if (ratioMode === "volume") {
      const oilMl = fatMassG / OIL_DENSITY;
      const acidMl = oilMl / oilToAcidRatio;
      acidMassG = round(acidMl * VINEGAR_DENSITY, 1);
      weightRatio = round(fatMassG / acidMassG, 2);
    } else {
      acidMassG = round(fatMassG / oilToAcidRatio, 1);
      weightRatio = round(oilToAcidRatio, 2);
    }
    const mustardG = round(fatMassG * 0.1, 1); // 10% of oil mass for stable emulsion
    const saltG = round((fatMassG + acidMassG) * 0.015, 1);
    const dispersedVolPct = round(((fatMassG / OIL_DENSITY) / ((fatMassG / OIL_DENSITY) + (acidMassG / VINEGAR_DENSITY))) * 100, 1);
    if (oilToAcidRatio > 4) {
      warnings.push("Above 4:1 oil:acid tastes flat and breaks quickly without mustard or shallot.");
    }
    return {
      type,
      fatMassG: round(fatMassG, 1),
      acidMassG,
      emulsifierG: mustardG,
      emulsifierLabel: "Dijon mustard (optional stabilizer)",
      waterG: 0,
      saltG,
      weightRatio,
      dispersedVolPct,
      maxSafeFatG: null,
      warnings,
    };
  }

  if (type === "mayonnaise") {
    assertPositive(yolks, "Yolk count");
    const yolkMassG = yolks * 18;
    const acidMassG = round(yolks * 15, 1);
    const mustardG = round(yolks * 10, 1);
    const waterG = round(yolks * 15, 1);
    const saltG = round((fatMassG + yolkMassG + acidMassG + waterG) * 0.011, 1);
    const maxSafeFatG = yolks * 240;
    // Yolk is ~50% water; aqueous volume = yolk*9 + acid + water + mustard*0.7
    const aqueousMl = yolkMassG * 0.5 + acidMassG + waterG + mustardG * 0.7;
    const oilMl = fatMassG / OIL_DENSITY;
    const dispersedVolPct = round((oilMl / (oilMl + aqueousMl)) * 100, 1);
    if (fatMassG > maxSafeFatG) {
      warnings.push(`Oil exceeds ~240 g per yolk (${maxSafeFatG} g max). Add another yolk or reduce oil.`);
    }
    if (dispersedVolPct >= 78) {
      warnings.push(`Dispersed oil phase is ${dispersedVolPct}% (close to the ~80% packing ceiling). Whisk in 10–15 g water to keep it stable.`);
    }
    return {
      type,
      fatMassG: round(fatMassG, 1),
      acidMassG,
      emulsifierG: mustardG,
      emulsifierLabel: `${yolks} large egg yolk(s) (${yolkMassG} g) + Dijon mustard`,
      waterG,
      saltG,
      dispersedVolPct,
      maxSafeFatG,
      warnings,
    };
  }

  if (type === "hollandaise") {
    assertPositive(yolks, "Yolk count");
    const yolkMassG = yolks * 18;
    const acidMassG = round(yolks * 10, 1);
    const waterG = round(yolks * 5, 1);
    const saltG = round((fatMassG + yolkMassG + acidMassG) * 0.008, 1);
    const maxSafeFatG = yolks * 85;
    const butterPerYolk = round(fatMassG / yolks, 1);
    if (fatMassG > maxSafeFatG) {
      warnings.push(`Clarified butter (${butterPerYolk} g/yolk) exceeds the safe ~85 g/yolk ceiling. Add a yolk or warm water.`);
    }
    return {
      type,
      fatMassG: round(fatMassG, 1),
      acidMassG,
      emulsifierG: yolkMassG,
      emulsifierLabel: `${yolks} large egg yolk(s) (${yolkMassG} g)`,
      waterG,
      saltG,
      butterPerYolk,
      maxSafeFatG,
      holdWindow: "110–140 °F / 43–60 °C",
      warnings,
    };
  }

  if (type === "pan_sauce") {
    // Monter au beurre: typically 1 part cold butter to 3–4 parts reduced stock/wine
    const reducedLiquidG = round(fatMassG * 3.5, 0);
    const startingLiquidG = round(reducedLiquidG * 2.5, 0);
    const acidMassG = round(fatMassG * 0.25, 1);
    const saltG = round((reducedLiquidG + fatMassG) * 0.008, 1);
    return {
      type,
      fatMassG: round(fatMassG, 1),
      reducedLiquidG,
      startingLiquidG,
      acidMassG,
      emulsifierG: reducedLiquidG,
      emulsifierLabel: "Gelatin in reduced stock (mount off heat at 140–160 °F / 60–71 °C)",
      waterG: 0,
      saltG,
      warnings,
    };
  }

  throw new Error(`Unknown emulsion type: ${type}`);
}

// 5. Grain & Stock Yield Scaler
export function calcGrain({ grain = "long_grain_white", dryMassG = 300, extraEvapG = 0 }) {
  const spec = GRAINS[grain];
  if (!spec) throw new Error(`Unknown grain: ${grain}`);
  assertPositive(dryMassG, "Dry grain mass");
  assertNonNegative(extraEvapG, "Extra evaporation allowance");

  const waterG = round(dryMassG * spec.waterRatio + extraEvapG, 0);
  const saltG = round(dryMassG * (spec.saltPct / 100), 1);
  const cookedYieldG = round(dryMassG * spec.yieldFactor, 0);
  const servings = round(dryMassG / 75, 1); // ~75 g dry grain per standard side serving

  return {
    grainLabel: spec.label,
    dryMassG: round(dryMassG, 0),
    waterG,
    saltG,
    cookedYieldG,
    servings,
    waterRatio: spec.waterRatio,
    cookMin: spec.cookMin,
  };
}

export function calcStock({ stockType = "chicken_white", boneMassG = 1200 }) {
  const spec = STOCK_PROFILES[stockType];
  if (!spec) throw new Error(`Unknown stock type: ${stockType}`);
  assertPositive(boneMassG, "Bone / carcass mass");

  const waterG = round(boneMassG * spec.waterRatio, 0);
  const mirepoixTotalG = round(boneMassG * (spec.mirepoixPct / 100), 0);
  const onionG = round(mirepoixTotalG * 0.5, 0);
  const carrotG = round(mirepoixTotalG * 0.25, 0);
  const celeryG = round(mirepoixTotalG * 0.25, 0);
  const expectedYieldMl = round(waterG * (spec.yieldPctOfWater / 100), 0);

  return {
    stockLabel: spec.label,
    boneMassG: round(boneMassG, 0),
    waterG,
    mirepoixTotalG,
    onionG,
    carrotG,
    celeryG,
    expectedYieldMl,
    simmerTempF: spec.simmerTempF,
    simmerHours: spec.simmerHours,
  };
}

// 6. Savory Recipe Batch Scaler
export function calcBatchScale({ recipeId = "9.0", scaleFactor = 1, targetServings = null }) {
  const recipe = SAVORY_RECIPES[recipeId];
  if (!recipe) throw new Error(`Unknown recipe: ${recipeId}`);

  let factor = scaleFactor;
  if (targetServings !== null && targetServings !== undefined) {
    assertPositive(targetServings, "Target servings");
    factor = targetServings / recipe.baseServings;
  } else {
    assertPositive(scaleFactor, "Scale factor");
  }

  const baseItem = recipe.ingredients.find((i) => i.baseline) || recipe.ingredients[0];
  const baseG = baseItem.g;
  const rows = recipe.ingredients.map((item) => {
    const scaledG = round(item.g * factor, item.g < 5 ? 2 : 1);
    const savoryPct = round((item.g / baseG) * 100, 2);
    return {
      name: item.name,
      baseG: item.g,
      scaledG,
      savoryPct,
      baseline: Boolean(item.baseline),
      nonLinearFlag: item.nonLinearFlag || null,
    };
  });

  const totalMassG = round(rows.reduce((sum, r) => sum + r.scaledG, 0), 1);

  return {
    recipeId,
    name: recipe.name,
    baselineName: recipe.baselineName,
    scaleFactor: round(factor, 3),
    servings: round(recipe.baseServings * factor, 1),
    totalMassG,
    nonLinearNote: recipe.nonLinearNote,
    rows,
  };
}
