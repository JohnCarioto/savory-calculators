# Savory Calculators

Six interactive, engineering-minded savory cooking calculators that run entirely in your browser. No build step, no dependencies, no tracking, nothing is sent anywhere. This is the savory sibling of [Baking Calculators](https://github.com/JohnCarioto/baking-calculators).

| Calculator | What it computes |
| --- | --- |
| **Equilibrium Brine & Salt Scaler** (`brine-salt-scaler.html`) | Dry brines, equilibrium wet brines, traditional wet brines, salt cures (with fixed 0.25% Curing Salt #1 = 156 ppm nitrite), and 2–5% lacto-ferments, with volume conversions for four salt brands. |
| **Mother Sauce & Roux Ratio** (`mother-sauce-roux.html`) | Béchamel, Velouté, Espagnole, Sauce Tomate, and Hollandaise scaled by target yield, body, and roux color, with simmer-loss compensation and daughter-sauce add-ins. |
| **Carryover & Pull-Temp Estimator** (`carryover-pull-temp.html`) | Cut-, mass-, and method-adjusted pull temperatures, paired with USDA FSIS Revised Appendix A (Dec 2021) 7-log *Salmonella* hold times for chicken. |
| **Emulsion & Vinaigrette Balancer** (`emulsion-vinaigrette.html`) | Vinaigrettes by volume or weight, mayonnaise dispersed-phase ceiling warnings (~80%), hollandaise yolk capacity, and butter-mounted pan sauces. |
| **Grain & Stock Yield Scaler** (`grain-stock-scaler.html`) | Absorption + evaporation water ratios for white, jasmine, basmati, and brown rice and farro, plus 50/25/25 mirepoix stock scaling. |
| **Savory Recipe Batch Scaler** (`savory-batch-scaler.html`) | Scales eight anchor savory formulas by multiplier or servings, with Savory % tables and flags for non-linear heat, pan, and salt behavior. |

## Run it locally

```bash
npm start            # serves public/ at http://127.0.0.1:8080
```

Or serve `public/` with any static file server, for example `python3 -m http.server -d public 8080`. (Opening the files directly with `file://` will not work, because browsers block ES modules there.) Each page carries a strict Content-Security-Policy in a `<meta>` tag, and `public/_headers` adds the same policy plus security headers on hosts that read `_headers` files, such as Cloudflare Pages.

## Tests

```bash
npm test             # unit tests for all calculation code, plus HTML, CSP, link, and privacy checks (Node 22+ built-in test runner)
npm run test:e2e     # headless Chrome checks of every page; skipped if Chrome is missing
npm run check        # both
```

- The calculation code lives in `public/js/calc-core.mjs` as plain functions with no DOM access, so it is tested directly. Each page's module in `public/js/` only reads inputs and renders results.
- The end-to-end tests load each page with the real Content-Security-Policy and fail on any console error, CSP violation, broken link, external request, or `NaN`/`undefined` in the output. They also feed blank, zero, negative, non-numeric, and huge values into the inputs.

## Deploy to Cloudflare Pages

The site is plain static files in `public/`.

- **Dashboard:** create a Pages project from this repository, leave the build command empty, and set the output directory to `public`.
- **CLI:**

  ```bash
  npx wrangler pages deploy public --project-name savory-calculators
  ```

## How the numbers are chosen

These are planning rules of thumb for home and professional kitchens, not laboratory results. Weigh ingredients, use a thermometer, and taste as you go.

- **Mother Sauce roux color:** the calculator uses roux-color multipliers of blond 1.11, brown 1.54, and dark 2.5 (thickening power 0.9, 0.65, and 0.4). *The Engineering Savory Cookbook* §4.1 gives 1.1, 1.7, and 3.0; treat either as a starting point and adjust thickness at the stove.
- **Poultry hold times** reproduce Table 3 of the USDA FSIS Cooking Guideline for Meat and Poultry Products (Revised Appendix A), December 2021.

## Layout

```
public/            the deployable site (hub + 6 calculator pages, css/, js/, favicon, _headers)
scripts/serve.mjs  dependency-free static server used by npm start and the tests
tests/             unit tests, static HTML/CSP checks, and tests/e2e headless-browser tests
```

## License & Attribution

Licensed under the [Apache License 2.0](LICENSE). Copyright 2026 John Carioto.

Attribution is required. If you redistribute this software, in source or binary form, with or without changes, you must keep the [NOTICE](NOTICE) file (or include its attribution text in your own NOTICE file, or in documentation or a display that ships with your work), as Section 4(d) of the license requires. Modified files must also carry a notice that you changed them (Section 4(b)).
