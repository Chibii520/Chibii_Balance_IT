import { INGREDIENTS, RECIPES, AAFCO_PER_1000, LA_TARGET_PER_1000, ADDONS, BROTHS, DRY_BASES, BROTH_G_PER_CUP, COOKING_FATS, COOK_METHODS, COOK_YIELD } from './data.js?v=20261212b';

export const round = (n, d = 0) => {
  if (n == null || !isFinite(n)) return 0;
  const f = 10 ** d;
  return Math.round(n * f) / f;
};

export function ingredient(key, settings) {
  return INGREDIENTS[key] || settings?.customIngredients?.[key] || null;
}

// A prepared ingredient (e.g. rice cooked in broth) stands in for its plain version (baseKey) when
// matching Balance IT recipes, while its own nutrition is used for calories.
export function canonKey(key, settings) {
  return ingredient(key, settings)?.baseKey || key;
}

// Nutrition per 100 g of a grain cooked in broth/water.
// dryG: grams of dry grain; liquids: [{ broth, grams }]; cookedG: weighed cooked weight (optional).
// Without a weighed weight, the cooked weight is estimated from the plain cooked ingredient's calories.
export function preparedNutrition(baseKey, dryG, liquids, cookedG) {
  const dry = DRY_BASES[baseKey], plain = INGREDIENTS[baseKey];
  if (!dry || !(dryG > 0)) return null;
  const est = dryG * dry.kcal / plain.kcal;
  const weight = cookedG > 0 ? cookedG : est;
  const tot = { kcal: 0, protein: 0, fat: 0, carb: 0, la: 0 };
  const add = (src, g) => { for (const k in tot) tot[k] += (src[k] || 0) * g / 100; };
  add(dry, dryG);
  let liquidG = 0;
  for (const l of liquids || []) { const b = BROTHS[l.broth] || l.custom; if (b && l.grams > 0) { add(b, l.grams); liquidG += l.grams; } }
  const per100 = Object.fromEntries(Object.entries(tot).map(([k, v]) => [k, round(v / weight * 100, 2)]));
  return { ...per100, cookedG: weight, estimated: !(cookedG > 0), liquidG, plainKcal: plain.kcal };
}
// ---- cooking variations (e.g. skirt steak grilled with olive oil, rice cooked in broth) ----
// spec: { base, method, fat, fatAmt, fatUnit ('tsp'|'tbsp'), keep, rawG, cookedG, dryCups, liquids }
// Returns nutrition per 100 g of the food as served, plus what the cooking fat adds.
const MOIST_RE = /boiled|stewed|simmered|braised|poached|steamed|canned|in water/i;
const DRY_RE = /grilled|roasted|broiled|baked|pan|seared|dry heat/i;
export const DRY_HEAT_FACTOR = 1.08; // USDA chicken breast: 151 kcal/100 g stewed vs 165 roasted
export function methodInfo(role, method) {
  return (COOK_METHODS[role] || COOK_METHODS.veg).find(m => m[0] === method) || null;
}
export function variationNutrition(spec) {
  const base = INGREDIENTS[spec.base];
  if (!base) return null;
  const K = ['kcal', 'protein', 'fat', 'carb', 'la'];
  const dry = DRY_BASES[spec.base];
  let per100, weight = 0, estimated = false, factor = 1;
  if (dry) {
    const liquids = (spec.liquids || []).map(l => ({
      broth: l.broth, grams: num(l.cups) * BROTH_G_PER_CUP,
      custom: l.broth === 'custom' ? { kcal: num(spec.ck) / 10, protein: num(spec.cp), fat: num(spec.cf), carb: 0, la: 0 } : null,
    }));
    const r = preparedNutrition(spec.base, num(spec.dryCups) * dry.gPerCup, liquids, num(spec.cookedG));
    if (!r) return null;
    per100 = Object.fromEntries(K.map(k => [k, r[k]]));
    weight = r.cookedG; estimated = r.estimated;
  } else {
    const m = methodInfo(base.role, spec.method);
    if (base.role === 'protein' && m) {
      const baseDry = DRY_RE.test(base.name) && !MOIST_RE.test(base.name);
      if (m[2] === 'dry' && !baseDry) factor = DRY_HEAT_FACTOR;
      else if (m[2] === 'moist' && baseDry) factor = 1 / DRY_HEAT_FACTOR;
    }
    per100 = Object.fromEntries(K.map(k => [k, (base[k] || 0) * factor]));
    if (num(spec.cookedG) > 0) weight = num(spec.cookedG);
    else if (num(spec.rawG) > 0) { weight = num(spec.rawG) * (COOK_YIELD[base.role] || 1); estimated = true; }
  }
  const f = COOKING_FATS[spec.fat];
  const fatG = f ? num(spec.fatAmt) * f.gPerTsp * (spec.fatUnit === 'tbsp' ? 3 : 1) * (num(spec.keep) || 1) : 0;
  let addedLa = 0, addedFat = 0;
  if (fatG > 0) {
    if (!(weight > 0)) return { needWeight: true, plain: base, factor };
    for (const k of K) per100[k] += (f[k] || 0) * fatG / weight;
    addedLa = f.la * fatG / weight; addedFat = f.fat * fatG / weight;
  }
  return {
    ...Object.fromEntries(K.map(k => [k, round(per100[k], 2)])),
    weight, estimated, factor, fatG, addedLa: round(addedLa, 3), addedFat: round(addedFat, 2), plain: base,
  };
}

export const brothPerCup = key => { const b = BROTHS[key] || BROTHS.brutus_chicken; return { ...b, kcalPerCup: b.kcal * BROTH_G_PER_CUP / 100 }; };

export function allRecipes(customRecipes = []) {
  return [...RECIPES, ...customRecipes];
}

export function findRecipe(id, customRecipes = []) {
  return allRecipes(customRecipes).find(r => r.id === id) || null;
}

export function itemKcal(key, grams, settings) {
  const ing = ingredient(key, settings);
  return ing ? (ing.kcal * (Number(grams) || 0)) / 100 : 0;
}

export function itemsKcal(items, settings) {
  return items.reduce((s, [k, g]) => s + itemKcal(k, g, settings), 0);
}

export function itemsMacros(items, settings) {
  const m = { protein: 0, fat: 0, carb: 0 };
  for (const [k, g] of items) {
    const ing = ingredient(k, settings);
    if (!ing) continue;
    m.protein += (ing.protein || 0) * g / 100;
    m.fat += (ing.fat || 0) * g / 100;
    m.carb += (ing.carb || 0) * g / 100;
  }
  return m;
}

// Calories of the recipe as written, computed with the same ingredient table used for actual meals,
// so feeding the exact recipe gives exactly Balance IT's supplement amount.
export function recipeKcal(recipe, settings) {
  return itemsKcal(recipe.items, settings);
}

const PRODUCT_FACTOR = { canine: 1, canine_plus: 1.14 };
export const PRODUCT_LABEL = {
  canine: 'Balance IT Canine',
  canine_plus: 'Balance IT Canine Plus',
};

// grams of supplement per kcal of home-cooked food for this recipe
export function supplementRate(recipe, settings) {
  const k = recipeKcal(recipe, settings);
  const factor = PRODUCT_FACTOR[settings?.supplementProduct] || 1;
  return k > 0 ? (recipe.bic * factor) / k : 0;
}

// ---- custom mixes ----
// Balance IT doesn't publish its formula, so for a mix that isn't one of its recipes we estimate:
// supplement = home-cooked kcal x (Balance IT g per kcal measured from its recipes for the
// protein(s) used, weighted by each protein's calories). The rates measured for Chibii were
// 1.0-1.2 g per 100 kcal. We also check the nutrients the supplement does NOT provide
// (protein, fat, linoleic acid) against AAFCO minimums and Balance IT's tested range.
const baseRate = r => { const k = recipeKcal(r); return k > 0 ? r.bic / k : 0; };
let RATE_CACHE = null;
export function proteinRates() {
  if (RATE_CACHE) return RATE_CACHE;
  const acc = {};
  for (const r of RECIPES) {
    const main = r.items.find(([k]) => INGREDIENTS[k]?.role === 'protein');
    const ref = main && INGREDIENTS[main[0]].rateRef;
    if (ref) (acc[ref] ||= []).push(baseRate(r));
  }
  const all = Object.values(acc).flat();
  RATE_CACHE = {
    byRef: Object.fromEntries(Object.entries(acc).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length])),
    mean: all.reduce((a, b) => a + b, 0) / all.length,
    max: Math.max(...all),
  };
  return RATE_CACHE;
}

const LA_KEY = 'corn_oil';
const levelRank = { ok: 0, caution: 1, off: 2 };

// items: [{key, grams}]  templateId: Balance IT recipe used for quick-add (optional)
export function evaluateMix(items, settings, { templateId = null, customRecipes = [] } = {}) {
  const rows = items.filter(i => i.key && num(i.grams) > 0).map(i => [i.key, num(i.grams)]);
  const kcal = itemsKcal(rows, settings);
  const macros = itemsMacros(rows, settings);
  let la = 0, epaDha = 0;
  for (const [k, g] of rows) { la += (ingredient(k, settings)?.la || 0) * g / 100; epaDha += (ingredient(k, settings)?.epaDha || 0) * g * 10; }
  const per1000 = x => (kcal > 0 ? (x / kcal) * 1000 : 0);
  const pct = {
    p: kcal ? macros.protein * 4 / kcal * 100 : 0,
    f: kcal ? macros.fat * 9 / kcal * 100 : 0,
    c: kcal ? macros.carb * 4 / kcal * 100 : 0,
  };
  const checks = [];
  let status = 'ok';
  const flag = (level, text) => { checks.push({ level, text }); if (levelRank[level] > levelRank[status]) status = level; };
  const factor = PRODUCT_FACTOR[settings?.supplementProduct] || 1;

  // 1) Is this (still) a Balance IT recipe?
  let rate = 0, rateSource = 'estimate', template = null;
  if (templateId) {
    template = findRecipe(templateId, customRecipes);
    if (template) {
      const e = evaluate(template, rows, settings);
      if (e.status === 'ok') { rate = supplementRate(template, settings); rateSource = 'verified'; }
    }
  }

  // 2) Otherwise estimate from the proteins used
  const proteins = rows.filter(([k]) => ingredient(k, settings)?.role === 'protein');
  const protKcal = proteins.reduce((a, [k, g]) => a + itemKcal(k, g, settings), 0);
  if (rateSource !== 'verified') {
    const R = proteinRates();
    let unknown = false;
    if (protKcal > 0) {
      rate = proteins.reduce((a, [k, g]) => {
        const ref = ingredient(k, settings)?.rateRef;
        if (!ref || !R.byRef[ref]) unknown = true;
        return a + (itemKcal(k, g, settings) / protKcal) * (R.byRef[ref] ?? R.mean);
      }, 0) * factor;
    } else {
      rate = R.mean * factor;
    }
    if (unknown) flag('caution', 'No Balance IT recipe was built with one of these proteins, so the amount uses the average rate. Build this mix at balance.it to confirm.');
  }

  // 3) Safety checks on what Balance IT Canine doesn't supply
  if (kcal <= 0) return { kcal: 0, rows, macros, pct, la, epaDha, rate, rateSource, supplement: 0, checks: [], status: 'ok', suggestOil: 0, template };
  if (!proteins.length) flag('off', 'Add a protein (meat or fish).');
  const protein1000 = per1000(macros.protein);
  if (proteins.length && protein1000 < AAFCO_PER_1000.protein) flag('off', `Too little protein (${round(protein1000)} g per 1000 kcal; minimum ${AAFCO_PER_1000.protein}). Add meat or cut back rice.`);
  else if (proteins.length && pct.p < 25) flag('caution', `Protein is only ${round(pct.p)}% of calories. For weight loss, more meat and less starch helps keep muscle.`);
  if (pct.p > 80) flag('off', 'Almost all meat: Balance IT uses its Carnivore Blend (not Canine) for all-meat mixes. Add rice/veg.');
  else if (pct.p > 70) flag('caution', `Very meat-heavy (${round(pct.p)}% protein calories), above the range Balance IT used with Canine. Add a little rice or veg.`);
  if (pct.c > 70) flag('off', `Mostly starch (${round(pct.c)}% carb calories). Add more protein.`);
  if (per1000(macros.fat) < AAFCO_PER_1000.fat) flag('caution', `Very low fat (${fmt1(per1000(macros.fat))} g per 1000 kcal; minimum ${AAFCO_PER_1000.fat}).`);

  const la1000 = per1000(la);
  const T = LA_TARGET_PER_1000;
  const oilInfo = ingredient(LA_KEY, settings);
  const suggestOil = Math.max(0, (T * kcal / 1000 - la) / (oilInfo.la / 100 - oilInfo.kcal / 100 * T / 1000));
  if (la1000 < AAFCO_PER_1000.la) flag('off', `Not enough linoleic acid (essential fat): ${fmt1(la1000)} g per 1000 kcal, minimum ${AAFCO_PER_1000.la}. Add about ${fmt1(suggestOil)} g corn oil.`);
  else if (la1000 < T) flag('caution', `Linoleic acid (essential fat) is on the low side (${fmt1(la1000)} g per 1000 kcal). About ${fmt1(suggestOil)} g corn oil gives a safety margin.`);

  const salmon = rows.filter(([k]) => ingredient(k, settings)?.rateRef === 'salmon').reduce((a, [k, g]) => a + itemKcal(k, g, settings), 0);
  if (protKcal > 0 && salmon / protKcal > 0.6) flag('caution', 'Salmon is most of the protein. Balance IT could not balance salmon-only recipes (too much vitamin D), so mix in chicken or another protein.');

  for (const [k] of rows) {
    const n = ingredient(k, settings)?.name || '';
    if (/blueberr/i.test(n)) flag('off', 'Contains blueberry: Chibii is allergic.');
  }

  return {
    kcal, rows, macros, pct, la, la1000, epaDha, rate, rateSource, template,
    supplement: rate * kcal, checks, status, suggestOil,
  };
}

const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
const fmt1 = n => round(n, 1);

// ---- daily add-ons (fish oil pumps, joint chew) ----
export function addonInfo(key, s) {
  const a = ADDONS[key];
  if (!a) return null;
  const cfg = { ...(s?.addons?.[key] || {}) };
  if (key === 'grizzly') {
    const tsp = num(cfg.tspPerPump) || 0.7; // label: one pump stroke = approx. 0.7 tsp
    return { key, ...a, kcal: a.kcalPerTsp * tsp, epaDha: a.epaDhaPerTsp * tsp };
  }
  if (key === 'broth') { const b = brothPerCup(cfg.product); return { key, ...a, kcal: b.kcalPerCup, epaDha: 0, brothName: b.short }; }
  return { key, ...a, kcal: num(cfg.kcalPerChew), epaDha: a.epaDha || 0 };
}
export const ADDON_KEYS = Object.keys(ADDONS);
export function addonDefaults(s, mealType) {
  const mt = String(mealType || '').toLowerCase();
  return Object.fromEntries(ADDON_KEYS.map(k => [k, num(s?.addons?.[k]?.[mt])]));
}
export function addonTotals(qty, s) {
  let kcal = 0, epaDha = 0;
  for (const k of ADDON_KEYS) { const i = addonInfo(k, s), q = num(qty?.[k]); kcal += i.kcal * q; epaDha += i.epaDha * q; }
  return { kcal, epaDha };
}
export function addonDailyKcal(s) {
  return addonTotals(addonDefaults(s, 'breakfast'), s).kcal + addonTotals(addonDefaults(s, 'dinner'), s).kcal;
}
// EPA+DHA (mg) per kcal of home-cooked food that Balance IT's recipes include via their fish oil.
export function omegaAimPerKcal(s) {
  const vals = RECIPES.map(r => {
    const kc = recipeKcal(r, s);
    const mg = r.items.reduce((a, [k, g]) => a + (ingredient(k, s)?.epaDha || 0) * g * 10, 0);
    return kc > 0 && mg > 0 ? mg / kc : 0;
  }).filter(Boolean);
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0.4;
}

export function dailyPlan(s) {
  const addons = addonDailyKcal(s);
  const food = Math.max(0, s.dailyKcalTarget - s.treatKcalAllowance - addons);
  const meals = Math.max(1, s.mealsPerDay);
  const kcalPerG = (num(s.kibbleKcalPerKg) || 3550) / 1000;
  // Kibble is a fixed weight per meal (default 80 g); home-cooked food fills the rest.
  // Without a set weight, fall back to the home-cooked percentage.
  const kibG = num(s.kibbleGramsPerMeal);
  const kibble = kibG > 0 ? Math.min(food, kibG * meals * kcalPerG) : food * (100 - s.homeCookPct) / 100;
  const home = food - kibble;
  return {
    food, home, kibble, addons,
    kibbleGrams: kibble / kcalPerG,
    perMeal: { home: home / meals, kibble: kibble / meals, kibbleGrams: kibble / meals / kcalPerG },
  };
}

// Scale a recipe to a calorie amount. Returns per-ingredient grams + supplement grams.
export function scaleRecipe(recipe, kcal, settings) {
  const base = recipeKcal(recipe, settings);
  const k = base > 0 ? kcal / base : 0;
  return {
    factor: k,
    items: recipe.items.map(([key, g]) => ({ key, grams: g * k, kcal: itemKcal(key, g * k, settings) })),
    supplement: supplementRate(recipe, settings) * kcal,
    kcal,
  };
}

// Tolerances for how far an ingredient's share may drift from the Balance IT recipe
// before we flag it (relative difference of its proportion).
const TOLERANCE = { protein: 0.15, carb: 0.20, oil: 0.20, fishoil: 0.50, veg: 0.35, other: 0.25 };

// Compare what was actually cooked/served with the template recipe.
// actualItems: [[key, grams], ...]
export function evaluate(recipe, actualItems, settings) {
  const kcal = itemsKcal(actualItems, settings);
  const base = recipeKcal(recipe, settings);
  const k = base > 0 ? kcal / base : 0;
  const issues = [];
  let status = 'ok';
  const bump = (lvl) => {
    if (lvl === 'off') status = 'off';
    else if (lvl === 'caution' && status === 'ok') status = 'caution';
  };

  const actualMap = new Map();
  for (const [key0, g] of actualItems) { const key = canonKey(key0, settings); actualMap.set(key, (actualMap.get(key) || 0) + (Number(g) || 0)); }
  // Cooking fat in a variation stands in for part of the recipe's stirred-in oil (by linoleic acid).
  const oilRow = recipe.items.find(([k]) => ingredient(k, settings)?.role === 'oil');
  const oilLa = oilRow ? ingredient(oilRow[0], settings)?.la : 0;
  if (oilLa > 0) {
    const eq = actualItems.reduce((a, [k, g]) => a + (Number(g) || 0) * (ingredient(k, settings)?.addedLa || 0) / oilLa, 0);
    if (eq > 0) actualMap.set(oilRow[0], (actualMap.get(oilRow[0]) || 0) + eq);
  }

  for (const [key, g] of recipe.items) {
    const ing = ingredient(key, settings);
    const role = ing?.role || 'other';
    if (role === 'fishoil') continue; // given separately (Grizzly pumps); tracked per day as EPA+DHA
    const expected = g * k;
    const actual = actualMap.get(key) || 0;
    const dev = expected > 0 ? actual / expected - 1 : 0;
    const tol = TOLERANCE[role] ?? TOLERANCE.other;
    if (actual <= 0 && g > 0) {
      const lvl = (role === 'protein' || role === 'oil') ? 'off' : 'caution';
      issues.push({ key, level: lvl, text: `${ing?.short || key} is missing (recipe expects ~${round(expected, expected < 5 ? 2 : 0)} g).` });
      bump(lvl);
    } else if (Math.abs(dev) > tol) {
      const lvl = Math.abs(dev) > tol * 2 ? 'off' : 'caution';
      issues.push({
        key, level: lvl,
        text: `${ing?.short || key}: ${round(actual, actual < 5 ? 2 : 0)} g vs ~${round(expected, expected < 5 ? 2 : 0)} g expected for this amount of food (${dev > 0 ? '+' : ''}${round(dev * 100)}%).`,
      });
      bump(lvl);
    }
  }
  for (const [key, g] of actualMap) {
    if (g > 0 && !recipe.items.some(([k2]) => k2 === key)) {
      const ing = ingredient(key, settings);
      if (ing?.role === 'fishoil') continue;
      issues.push({ key, level: 'caution', text: `${ing?.short || key} is not part of this Balance IT recipe.` });
      bump('caution');
    }
  }
  return {
    kcal, factor: k, status, issues,
    supplement: supplementRate(recipe, settings) * kcal,
    macros: itemsMacros(actualItems, settings),
  };
}

// ---- weight trend ----
export function weightTrend(weights, days = 28) {
  const pts = weights
    .map(w => ({ t: new Date(w.day + 'T12:00:00').getTime(), kg: Number(w.data.kg) }))
    .filter(p => isFinite(p.kg))
    .sort((a, b) => a.t - b.t);
  if (!pts.length) return null;
  const latest = pts[pts.length - 1];
  const cutoff = latest.t - days * 86400000;
  const recent = pts.filter(p => p.t >= cutoff);
  let slopePerWeek = null;
  if (recent.length >= 2 && recent[recent.length - 1].t - recent[0].t >= 6 * 86400000) {
    const n = recent.length;
    const mx = recent.reduce((s, p) => s + p.t, 0) / n;
    const my = recent.reduce((s, p) => s + p.kg, 0) / n;
    let num = 0, den = 0;
    for (const p of recent) { num += (p.t - mx) * (p.kg - my); den += (p.t - mx) ** 2; }
    slopePerWeek = den > 0 ? (num / den) * 7 * 86400000 : null;
  }
  return {
    latest: latest.kg, latestT: latest.t,
    slopePerWeek,
    pctPerWeek: slopePerWeek != null ? (slopePerWeek / latest.kg) * 100 : null,
  };
}

// Plain-language guidance on the weight trend. Ranges follow the 2014 AAHA Weight Management
// Guidelines (dogs: ~1-2% of body weight per week); the owners asked for a gentle pace.
export function weightAdvice(trend, target) {
  if (!trend) return { level: 'info', text: 'Log a weight to start tracking the trend.' };
  if (trend.latest <= target) return { level: 'ok', text: 'At or below target weight. Ask your vet about switching to maintenance calories.' };
  if (trend.pctPerWeek == null) return { level: 'info', text: 'Need at least a week of weigh-ins to estimate the trend. Weigh at the same time of day, about once a week.' };
  const p = -trend.pctPerWeek; // positive = losing
  if (p > 2) return { level: 'warn', text: `Losing ${round(p, 1)}%/week. That is faster than the 1-2%/week guideline. Consider adding a little food and check with your vet.` };
  if (p >= 0.25) {
    const weeks = (trend.latest - target) / (-trend.slopePerWeek);
    return { level: 'ok', text: `Losing ${round(p, 1)}%/week: a gentle, steady pace. At this rate, ${target} kg in about ${Math.ceil(weeks)} weeks.` };
  }
  if (p > -0.25) return { level: 'info', text: 'Weight is roughly flat. If it stays flat for 2-3 more weeks, discuss trimming calories ~5-10% (or more walks) with your vet.' };
  return { level: 'warn', text: `Gaining ${round(-p, 1)}%/week. Double-check portions, treats and extras, and talk to your vet if it continues.` };
}

// ---- dates ----
export function todayStr(d = new Date()) {
  const z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
export function addDays(dayStr, n) {
  const d = new Date(dayStr + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return todayStr(d);
}

// ---- recipe builder (pick ingredients -> grams), modelled on Balance IT's own recipes for Chibii ----
// Balance IT's builder offers several versions of each recipe. Its versions for Chibii follow a clear
// pattern, which this reproduces:
//   - starch (rice etc.) supplies a set share of calories: about 10%, 20% or 30% depending on the version
//   - veggies are about 0.31 g per kcal of starch (e.g. 96 g carrots + green beans with 227 g rice)
//   - the measured oil is the smallest amount that brings fat to about 25-30% of calories AND linoleic
//     acid to about 9-12.5 g per 1000 kcal
//   - several proteins share the protein calories equally (e.g. salmon + chicken)
// The rest of the calories come from the protein. Balance IT Canine then covers vitamins and minerals.
export const BUILD_STYLES = {
  lean: { label: 'More meat', carbPct: 20, fatPct: 28, la1000: 10, hint: 'Balance IT\'s "lean" versions: high protein, good for weight loss.' },
  balanced: { label: 'More rice & veg', carbPct: 30, fatPct: 30.5, la1000: 12.5, hint: 'More volume per bowl and cheaper, with a little more oil.' },
  least_oil: { label: 'Least oil', carbPct: 10, fatPct: 25, la1000: 9, hint: 'Mostly meat with a little rice; the least added oil.' },
};
const VEG_G_PER_CARB_KCAL = 0.31;

export function buildRecipe({ proteins = [], carbs = [], veg = [], oil = 'corn_oil', style = 'lean' }, kcal, settings) {
  const st = BUILD_STYLES[style] || BUILD_STYLES.lean;
  const I = k => ingredient(k, settings);
  proteins = proteins.filter(I); carbs = carbs.filter(I); veg = veg.filter(I);
  const oilIng = oil ? I(oil) : null;
  if (!proteins.length || kcal <= 0) return null;
  const items = [];
  // starch
  const carbKcal = carbs.length ? kcal * st.carbPct / 100 : 0;
  for (const k of carbs) items.push([k, (carbKcal / carbs.length) / I(k).kcal * 100]);
  // veggies (by weight, split evenly)
  const vegG = veg.length ? VEG_G_PER_CARB_KCAL * kcal * st.carbPct / 100 : 0;
  for (const k of veg) items.push([k, vegG / veg.length]);
  const sum = (f) => items.reduce((a, [k, g]) => a + f(I(k)) * g / 100, 0);
  const otherKcal = sum(i => i.kcal), otherFat = sum(i => i.fat || 0) * 9, otherLA = sum(i => i.la || 0);
  const R = kcal - otherKcal; // calories left for protein + oil
  // protein mix per kcal (equal calories from each protein)
  const avg = f => proteins.reduce((a, k) => a + f(I(k)) / I(k).kcal, 0) / proteins.length;
  const pf = avg(i => (i.fat || 0) * 9), pl = avg(i => i.la || 0);
  let O = 0;
  if (oilIng) {
    const of = (oilIng.fat || 0) * 9 / oilIng.kcal, ol = (oilIng.la || 0) / oilIng.kcal;
    const needFat = of > pf ? (kcal * st.fatPct / 100 - otherFat - pf * R) / (of - pf) : 0;
    const needLA = ol > pl ? (kcal * st.la1000 / 1000 - otherLA - pl * R) / (ol - pl) : 0;
    O = Math.min(Math.max(0, needFat, needLA), R * 0.4);
  }
  const protKcal = R - O;
  const out = proteins.map(k => [k, (protKcal / proteins.length) / I(k).kcal * 100]);
  if (oilIng && O > 0) out.push([oil, O / oilIng.kcal * 100]);
  return { items: [...out, ...items], style, kcal };
}

// A saved Balance IT recipe that uses exactly these ingredients (ignoring its fish oil), closest in style.
export function matchingRecipe(keys, style, customRecipes = [], settings) {
  const want = [...new Set(keys.map(k => canonKey(k, settings)))].sort().join('|');
  const st = BUILD_STYLES[style] || BUILD_STYLES.lean;
  const cands = allRecipes(customRecipes).filter(r =>
    [...new Set(r.items.map(([k]) => k).filter(k => ingredient(k, settings)?.role !== 'fishoil'))].sort().join('|') === want);
  if (!cands.length) return null;
  const carbPctOf = r => {
    const kc = recipeKcal(r, settings);
    const c = r.items.filter(([k]) => ingredient(k, settings)?.role === 'carb').reduce((a, [k, g]) => a + itemKcal(k, g, settings), 0);
    return kc > 0 ? c / kc * 100 : 0;
  };
  const best = cands.map(r => ({ r, d: Math.abs(carbPctOf(r) - st.carbPct) })).sort((a, b) => a.d - b.d)[0];
  return best.d <= 6 ? best.r : null;
}

// Rank the saved Balance IT recipes by how well they fit the ingredients someone has on hand.
// Oils are ignored (Balance IT picks the oil). Proteins count as the same if they share a
// Balance IT protein family (e.g. 90% and 95% lean beef). A recipe must share a picked protein.
export function rankRecipes(keys, customRecipes = [], settings) {
  const I = k => ingredient(k, settings);
  const fam = k => (I(k)?.role === 'protein' ? (I(k).rateRef || k) : k);
  const food = k => I(k) && !['oil', 'fishoil'].includes(I(k).role);
  const picked = [...new Set(keys.map(k => canonKey(k, settings)))].filter(food);
  if (!picked.length) return [];
  const pickedProt = new Set(picked.filter(k => I(k).role === 'protein').map(fam));
  const out = [];
  for (const r of allRecipes(customRecipes)) {
    const rk = [...new Set(r.items.map(([k]) => k))].filter(food);
    const rProt = new Set(rk.filter(k => I(k).role === 'protein').map(fam));
    const protHit = [...pickedProt].filter(f => rProt.has(f)).length;
    if (pickedProt.size && !protHit) continue;
    const has = k => rk.includes(k) || (I(k).role === 'protein' && rProt.has(fam(k)));
    const covered = picked.filter(has);
    const notIn = picked.filter(k => !has(k));
    const extra = rk.filter(k => !picked.includes(k) && !(I(k).role === 'protein' && pickedProt.has(fam(k))));
    const swaps = picked.filter(k => I(k).role === 'protein' && !rk.includes(k) && rProt.has(fam(k)))
      .map(k => [k, rk.find(x => fam(x) === fam(k))]);
    const exactProt = protHit === pickedProt.size && protHit === rProt.size;
    const score = (exactProt ? 100 : 0) + protHit * 20 + covered.length * 10 - notIn.length * 6 - extra.length * 3
      - swaps.length * 2 - (r.tier === 'occasional' ? 2 : 0);
    out.push({ recipe: r, covered, notIn, extra, swaps, exactProt, score });
  }
  return out.sort((a, b) => b.score - a.score);
}
