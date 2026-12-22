// Verified culinary, USDA FSIS (Revised Appendix A, Dec 2021), and CIA reference data
// for The Engineering Savory Cookbook companion calculators.

export const SALT_DENSITIES = {
  diamond_crystal: { label: "Diamond Crystal Kosher", gPerTsp: 2.8, gPerTbsp: 8.4, gPerCup: 137 },
  morton_kosher:   { label: "Morton Kosher",          gPerTsp: 4.8, gPerTbsp: 14.4, gPerCup: 230 },
  table_salt:      { label: "Fine Table / Sea Salt",  gPerTsp: 6.0, gPerTbsp: 18.0, gPerCup: 288 },
  maldon_flake:    { label: "Maldon Flake Salt",      gPerTsp: 2.5, gPerTbsp: 7.5, gPerCup: 120 },
};

export const CURE_NO_1_PCT = 0.25; // Fixed 0.25% of meat mass = 156 ppm ingoing sodium nitrite (6.25% nitrite)

export const ROUX_COLORS = {
  white: { label: "White Roux", cookMin: "2–3 min", thickeningPower: 1.0,  flourMultiplier: 1.0,  use: "Béchamel, cream soups" },
  blond: { label: "Blond Roux", cookMin: "4–6 min", thickeningPower: 0.9,  flourMultiplier: 1.11, use: "Velouté, light sauces" },
  brown: { label: "Brown Roux", cookMin: "8–15 min", thickeningPower: 0.65, flourMultiplier: 1.54, use: "Espagnole, brown sauces" },
  dark:  { label: "Dark Roux",  cookMin: "20–45 min", thickeningPower: 0.4,  flourMultiplier: 2.5,  use: "Gumbo, deeply toasted bases" },
};

// Base roux per liter of liquid (equal parts fat + flour by weight, before roux-color compensation)
export const ROUX_BODIES = {
  light:  { label: "Light (soup / coating)", fatPerL: 30, flourPerL: 30 },
  medium: { label: "Medium (nappe / mother sauce)", fatPerL: 50, flourPerL: 50 },
  heavy:  { label: "Heavy (soufflé / binding)", fatPerL: 85, flourPerL: 85 },
};

export const MOTHER_SAUCES = {
  bechamel: {
    label: "Béchamel (8.0A)",
    liquidLabel: "Whole milk",
    defaultRouxColor: "white",
    simmerLossPct: 12,
    aromaticsPerL: "100 g onion piqué (1 clove, 1 bay leaf), 6 g salt, 0.5 g white pepper, 0.3 g nutmeg",
    daughters: [
      { name: "Mornay", addPerL: "150 g grated Gruyère + 40 g Parmigiano-Reggiano (off heat)" },
      { name: "Soubise", addPerL: "250 g butter-sweated onion purée + 60 g heavy cream" },
      { name: "Crème", addPerL: "200 g heavy cream + 10 g lemon juice" },
    ],
  },
  veloute: {
    label: "Chicken Velouté (8.0B)",
    liquidLabel: "White chicken stock",
    defaultRouxColor: "blond",
    simmerLossPct: 15,
    aromaticsPerL: "6 g salt, 0.5 g white pepper, optional sachet d'épices",
    daughters: [
      { name: "Suprême", addPerL: "200 g heavy cream + 50 g mushroom trimmings + 8 g lemon juice" },
      { name: "Allemande", addPerL: "2 egg yolks (36 g) + 100 g heavy cream liaison (hold < 180 °F / 82 °C) + 8 g lemon juice" },
      { name: "Bercy", addPerL: "Use fish velouté + 40 g shallots + 150 g dry white wine reduced + 15 g parsley + 40 g cold butter" },
    ],
  },
  espagnole: {
    label: "Espagnole (8.0C)",
    liquidLabel: "Brown stock",
    defaultRouxColor: "brown",
    simmerLossPct: 25,
    aromaticsPerL: "150 g browned mirepoix (50/25/25) + 45 g tomato paste + sachet d'épices",
    daughters: [
      { name: "Demi-Glace", addPerL: "1,000 g brown stock (1:1 with espagnole), reduced by 50%" },
      { name: "Bordelaise", addPerL: "250 g dry red wine + 40 g shallots reduced + 40 g poached bone marrow or cold butter" },
      { name: "Chasseur", addPerL: "150 g sautéed mushrooms + 30 g shallots + 120 g white wine + 80 g concassé tomato + tarragon" },
      { name: "Madeira", addPerL: "120 g dry Madeira reduced + 30 g cold butter" },
    ],
  },
  tomate: {
    label: "Sauce Tomate (8.0D)",
    liquidLabel: "Crushed / peeled tomatoes + stock",
    defaultRouxColor: null, // Non-roux reduction mother sauce
    simmerLossPct: 20,
    aromaticsPerL: "40 g olive oil or salt pork + 150 g mirepoix + 15 g garlic + 250 g white stock + 8 g salt",
    daughters: [
      { name: "Creole", addPerL: "150 g trinity (onion/celery/bell pepper) + garlic + thyme + 1 g cayenne" },
      { name: "Provençale", addPerL: "45 g extra-virgin olive oil + 20 g garlic + 60 g olives + 25 g capers + herbs de Provence" },
    ],
  },
  hollandaise: {
    label: "Hollandaise (8.0E)",
    liquidLabel: "Clarified butter (dispersed phase)",
    defaultRouxColor: null, // Emulsion mother sauce
    simmerLossPct: 0,
    butterPerYolkG: 75,
    acidPerYolkG: 10,
    aromaticsPerL: "1 large yolk (18 g) + 10 g vinegar/lemon reduction per 75 g clarified butter; hold 110–140 °F / 43–60 °C",
    daughters: [
      { name: "Béarnaise", addPerL: "Shallot, tarragon stem, cracked peppercorn & white wine vinegar reduction + chopped tarragon & chervil" },
      { name: "Maltaise", addPerL: "45 g reduced blood orange juice + 4 g zest per 225 g butter batch" },
      { name: "Mousseline", addPerL: "Fold in 80 g lightly whipped heavy cream per 225 g butter batch right before service" },
    ],
  },
};

// USDA FSIS Revised Appendix A (Dec 2021) 7-log Salmonella reduction for chicken
export const FSIS_CHICKEN_HOLDS = [
  { tempF: 150, tempC: 65.6, hold1PctSec: 162, hold12PctSec: 252, note: "2.7 min (1% fat) / 4.2 min (12% fat) — sous-vide or tightly controlled rest" },
  { tempF: 155, tempC: 68.3, hold1PctSec: 44,  hold12PctSec: 54,  note: "44 sec (1% fat) / 54 sec (12% fat)" },
  { tempF: 158, tempC: 70.0, hold1PctSec: 22,  hold12PctSec: 27,  note: "22 sec (1% fat) / 27 sec (12% fat)" },
  { tempF: 165, tempC: 73.9, hold1PctSec: 0,   hold12PctSec: 0,   note: "USDA consumer default: safe instantaneously (no hold required)" },
];

export const CARRYOVER_PROFILES = {
  breast_pan: {
    label: "Pan-Seared Chicken Breast (boneless)",
    defaultMassG: 200,
    defaultTargetF: 158,
    minCarryF: 2,
    maxCarryF: 5,
    restMin: "5 min",
    methodFactor: { pan: 1.0, roast_425: 1.15, roast_350: 0.85, sous_vide: 0.0 },
  },
  thigh_braise: {
    label: "Braised / Roasted Chicken Thigh (bone-in)",
    defaultMassG: 225,
    defaultTargetF: 180,
    minCarryF: 3,
    maxCarryF: 6,
    restMin: "5–8 min",
    methodFactor: { pan: 1.0, roast_425: 1.1, roast_350: 0.9, braise_300: 0.7 },
  },
  spatchcock: {
    label: "Spatchcocked Whole Chicken",
    defaultMassG: 1800,
    defaultTargetF: 165,
    minCarryF: 4,
    maxCarryF: 7,
    restMin: "10–15 min",
    methodFactor: { roast_450: 1.15, roast_425: 1.0, roast_350: 0.85 },
  },
  whole_bird: {
    label: "Roast Whole Chicken",
    defaultMassG: 1800,
    defaultTargetF: 165,
    minCarryF: 5,
    maxCarryF: 10,
    restMin: "15–20 min",
    methodFactor: { roast_425: 1.0, roast_450: 1.15, roast_350: 0.85 },
  },
};

export const GRAINS = {
  long_grain_white: { label: "Long-Grain White Rice", waterRatio: 1.35, saltPct: 1.0, cookMin: "15–18 min + 10 min rest", yieldFactor: 2.35 },
  jasmine:          { label: "Jasmine Rice",          waterRatio: 1.25, saltPct: 1.0, cookMin: "14–16 min + 10 min rest", yieldFactor: 2.25 },
  basmati:          { label: "Basmati Rice (rinsed)", waterRatio: 1.50, saltPct: 1.0, cookMin: "15–18 min + 10 min rest", yieldFactor: 2.45 },
  brown_rice:       { label: "Long-Grain Brown Rice", waterRatio: 2.00, saltPct: 1.0, cookMin: "40–45 min + 10 min rest", yieldFactor: 2.70 },
  farro:            { label: "Semi-Pearled Farro",    waterRatio: 2.75, saltPct: 1.2, cookMin: "25–35 min",               yieldFactor: 2.60 },
};

export const STOCK_PROFILES = {
  chicken_white: { label: "White Chicken Stock (9.5)", waterRatio: 2.2, mirepoixPct: 15, simmerTempF: "180–200 °F / 82–93 °C", simmerHours: "3–4 h", yieldPctOfWater: 75 },
  chicken_brown: { label: "Brown Roasted Chicken Stock", waterRatio: 2.2, mirepoixPct: 15, simmerTempF: "180–200 °F / 82–93 °C", simmerHours: "4–5 h", yieldPctOfWater: 70 },
  beef_veal:     { label: "Brown Beef / Veal Stock", waterRatio: 2.0, mirepoixPct: 15, simmerTempF: "180–200 °F / 82–93 °C", simmerHours: "6–10 h", yieldPctOfWater: 65 },
  fish_fumet:    { label: "Fish Fumet", waterRatio: 1.5, mirepoixPct: 12, simmerTempF: "180–190 °F / 82–88 °C", simmerHours: "30–45 min", yieldPctOfWater: 85 },
};

export const SAVORY_RECIPES = {
  "8.0A": {
    name: "8.0A Béchamel (Control White Sauce)",
    baselineName: "Whole milk",
    baseServings: 6,
    nonLinearNote: "Keep saucepan diameter proportional so evaporation stays near 12%. Whisk continuously as milk crosses 170 °F / 77 °C.",
    ingredients: [
      { name: "Whole milk (baseline)", g: 1000, baseline: true },
      { name: "Unsalted butter", g: 50 },
      { name: "All-purpose flour", g: 50 },
      { name: "Yellow onion (piqué)", g: 100 },
      { name: "Diamond Crystal kosher salt", g: 6, nonLinearFlag: "Taste at finish after reduction." },
      { name: "Ground white pepper", g: 0.5 },
      { name: "Freshly grated nutmeg", g: 0.3 },
    ],
  },
  "8.0B": {
    name: "8.0B Chicken Velouté",
    baselineName: "White chicken stock",
    baseServings: 6,
    nonLinearNote: "Skim impurities gently; a wide pan reduces faster and concentrates salt.",
    ingredients: [
      { name: "White chicken stock (baseline)", g: 1000, baseline: true },
      { name: "Unsalted butter", g: 50 },
      { name: "All-purpose flour", g: 50 },
      { name: "Kosher salt (adjust for stock salt)", g: 5, nonLinearFlag: "Adjust if starting stock is already salted." },
      { name: "Ground white pepper", g: 0.5 },
    ],
  },
  "8.0E": {
    name: "8.0E Hollandaise",
    baselineName: "Clarified butter",
    baseServings: 4,
    nonLinearNote: "Keep bowl between 110–140 °F / 43–60 °C. Above 3× batch, use a wider bowl so steam heat stays even.",
    ingredients: [
      { name: "Clarified butter (baseline)", g: 225, baseline: true },
      { name: "Large egg yolks (3 yolks)", g: 54 },
      { name: "White wine vinegar / lemon reduction", g: 30 },
      { name: "Water (for sabayon / thinning)", g: 15 },
      { name: "Fine salt", g: 2.5 },
      { name: "Cayenne pepper", g: 0.2 },
    ],
  },
  "9.0": {
    name: "9.0 Baseline Roast Whole Chicken",
    baselineName: "Whole chicken",
    baseServings: 4,
    nonLinearNote: "Roast time scales with bird thickness, not linearly with bird count. Space birds 5 cm apart on separate pans.",
    ingredients: [
      { name: "Whole chicken (baseline)", g: 1800, baseline: true },
      { name: "Kosher salt (1.25% equilibrium dry brine)", g: 22.5, nonLinearFlag: "Always scale strictly to actual weighed bird mass." },
      { name: "Neutral high-heat oil", g: 15 },
      { name: "Coarsely cracked black pepper", g: 3 },
    ],
  },
  "9.3": {
    name: "9.3 Crispy-Skin Braised Chicken Thighs",
    baselineName: "Bone-in skin-on thighs",
    baseServings: 4,
    nonLinearNote: "Sear in batches so pan surface stays above 300 °F / 149 °C. Keep braising liquid below the crisp skin line.",
    ingredients: [
      { name: "Bone-in skin-on chicken thighs (baseline)", g: 900, baseline: true },
      { name: "Kosher salt (1.25% dry brine)", g: 11.25, nonLinearFlag: "Scale to actual meat mass." },
      { name: "Chicken stock", g: 300 },
      { name: "Dry white wine", g: 120 },
      { name: "Yellow onion, sliced", g: 150 },
      { name: "Garlic cloves, smashed", g: 15 },
      { name: "Cold unsalted butter (to mount)", g: 30 },
    ],
  },
  "9.5": {
    name: "9.5 Chicken Stock from the Carcass",
    baselineName: "Chicken carcasses & bones",
    baseServings: 8,
    nonLinearNote: "Keep bare simmer at 180–200 °F / 82–93 °C. Use enough water to submerge bones by 5–8 cm.",
    ingredients: [
      { name: "Chicken carcasses & bones (baseline)", g: 1200, baseline: true },
      { name: "Cold water", g: 2640 },
      { name: "Yellow onion (50% of mirepoix)", g: 90 },
      { name: "Carrot (25% of mirepoix)", g: 45 },
      { name: "Celery (25% of mirepoix)", g: 45 },
      { name: "Black peppercorns", g: 3 },
      { name: "Bay leaves & thyme sprigs", g: 5 },
    ],
  },
  "10.2": {
    name: "10.2 Baseline Mayonnaise",
    baselineName: "Neutral oil",
    baseServings: 12,
    nonLinearNote: "Do not exceed ~240 g oil per large egg yolk without adding extra aqueous phase (water/acid) to stay below the 80% dispersed-phase ceiling.",
    ingredients: [
      { name: "Neutral oil (baseline)", g: 220, baseline: true },
      { name: "Large egg yolk (1 yolk)", g: 18 },
      { name: "Dijon mustard", g: 10 },
      { name: "Lemon juice or white wine vinegar", g: 15 },
      { name: "Cold water", g: 15 },
      { name: "Fine salt", g: 3 },
    ],
  },
  "12.3": {
    name: "12.3 Cacio e Pepe",
    baselineName: "Dry pasta",
    baseServings: 2,
    nonLinearNote: "Drop pan temperature to 140–155 °F / 60–68 °C before adding Pecorino; higher heat clumps casein.",
    ingredients: [
      { name: "Dry tonnarelli or spaghetti (baseline)", g: 250, baseline: true },
      { name: "Finely grated Pecorino Romano", g: 100 },
      { name: "Reserved starchy pasta water", g: 150 },
      { name: "Coarsely cracked black pepper", g: 4 },
      { name: "Salt for 1.5 L cooking water (1.0%)", g: 15, nonLinearFlag: "Keep pasta water slightly leaner (0.7–1.0%) because Pecorino is salty." },
    ],
  },
};
