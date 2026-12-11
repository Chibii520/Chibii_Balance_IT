// Ingredient + recipe reference data.
//
// Recipes below were generated with the Balance IT recipe builder (https://balance.it/recipes)
// on 2026-11-29 for: Adult dog, 31 kg, 8 yr, neutered male, condition "AAFCO Dog Maintenance".
// All gram amounts are COOKED weights, exactly as Balance IT lists them.
// The app scales a recipe up/down as a whole; Balance IT itself says scaling a recipe's
// calories within +/-50% of the dog's average need keeps it balanced.

// Per 100 g as prepared (cooked weight): kcal, protein/fat/carb (g), la = linoleic acid (g).
// Values are approximate USDA FoodData Central figures. The calorie values were cross-checked
// against the totals Balance IT reports for each recipe (within ~1%).
// rateRef links a protein to the Balance IT recipes used to estimate the supplement rate.
const OIL_TIP = 'NOT cooking oil. Measured and stirred in after cooking: it supplies linoleic acid, an essential fatty acid boiled lean meat lacks.';
const VEG_TIP = 'Boil or steam until soft, no salt, chop small. Weigh after cooking.';
export const INGREDIENTS = {
  // ---- proteins ----
  chicken_breast_stewed: {
    name: 'Chicken breast, skinless, boiled/stewed', short: 'Chicken breast',
    role: 'protein', kcal: 151, protein: 30.0, fat: 3.0, carb: 0, la: 0.55, rateRef: 'chicken', balanceItId: 'n5065',
    tip: 'Skinless, boneless. Boil/simmer until 74 °C (165 °F) inside, discard the broth fat. Weigh after cooking.',
  },
  // More cuts (USDA FoodData Central SR Legacy, cooked; fdc = food id). Not used in a saved Balance IT
  // recipe, so the Balance IT amount is estimated from the chicken / beef recipes (rateRef).
  chicken_breast_skin_stewed: {
    name: 'Chicken breast with skin, boiled/stewed', short: 'Chicken breast, skin-on',
    role: 'protein', kcal: 184, protein: 27.4, fat: 7.42, carb: 0, la: 1.35, rateRef: 'chicken', fdc: 171076,
    tip: 'Skin left on: about 20% more calories than skinless breast, with more fat and linoleic acid. Weigh after cooking, without bones.',
  },
  chicken_thigh_stewed: {
    name: 'Chicken thigh, skinless, boiled/stewed', short: 'Chicken thigh',
    role: 'protein', kcal: 195, protein: 25.0, fat: 9.79, carb: 0, la: 1.89, rateRef: 'chicken', fdc: 172389,
    tip: 'Skinless, boneless thigh. Weigh after cooking, without bones.',
  },
  chicken_thigh_skin_stewed: {
    name: 'Chicken thigh with skin, boiled/stewed', short: 'Chicken thigh, skin-on',
    role: 'protein', kcal: 232, protein: 23.3, fat: 14.7, carb: 0, la: 2.84, rateRef: 'chicken', fdc: 173626,
    tip: 'Fattiest chicken option: about 50% more calories than skinless breast. Weigh after cooking, without bones.',
  },
  beef_skirt_grilled: {
    name: 'Beef skirt steak, cooked (grilled/seared)', short: 'Skirt steak',
    role: 'protein', kcal: 253, protein: 28.9, fat: 15.3, carb: 0, la: 0.55, rateRef: 'beef', fdc: 173396,
    tip: 'Trim visible fat; cut small. Weigh after cooking.',
  },
  beef_stew_braised: {
    name: 'Beef stew meat (chuck), braised/simmered', short: 'Beef stew meat',
    role: 'protein', kcal: 191, protein: 32.4, fat: 6.82, carb: 0, la: 0.37, rateRef: 'beef', fdc: 171203,
    tip: 'Chuck cubes simmered until tender, fat skimmed off. Weigh the meat after cooking (not the liquid).',
  },
  beef_95_crumbles: {
    name: 'Ground beef 95% lean, cooked', short: 'Lean beef (95%)',
    role: 'protein', kcal: 194, protein: 29.0, fat: 8.7, carb: 0, la: 0.3, rateRef: 'beef', balanceItId: 'n23560',
    tip: 'Use 95/5 lean. Boil/brown, then drain off and discard all fat. Weigh after cooking.',
  },
  beef_90_crumbles: {
    name: 'Ground beef 90% lean, cooked', short: 'Beef (90%)',
    role: 'protein', kcal: 217, protein: 26.1, fat: 11.7, carb: 0, la: 0.4, rateRef: 'beef',
    tip: 'Fattier than 95% lean. Drain off all fat after cooking.',
  },
  cod_cooked: {
    name: 'Cod, cooked (steamed/poached/baked)', short: 'Cod',
    role: 'protein', kcal: 105, protein: 22.8, fat: 0.9, carb: 0, la: 0.01, rateRef: 'cod', balanceItId: 'n15016',
    tip: 'Steam, poach or bake without oil. Remove every bone. Weigh after cooking.',
  },
  salmon_farmed_cooked: {
    name: 'Salmon (farmed), cooked', short: 'Salmon',
    role: 'protein', kcal: 206, protein: 22.1, fat: 12.4, carb: 0, la: 0.9, rateRef: 'salmon', balanceItId: 'n15237',
    tip: 'Skinless, boneless. Rich in vitamin D: Balance IT would not balance salmon as the only protein, so keep it to about half the meat or less.',
  },
  turkey_93_crumbles: {
    name: 'Ground turkey 93% lean, cooked', short: 'Ground turkey (93%)',
    role: 'protein', kcal: 213, protein: 27.1, fat: 11.6, carb: 0, la: 2.3, rateRef: 'turkey', balanceItId: 'n5666',
    tip: 'Boil/brown and drain off the fat. Weigh after cooking. Occasional only (past GI flare).',
  },
  egg_boiled: {
    name: 'Egg, whole, hard-boiled', short: 'Egg',
    role: 'protein', kcal: 155, protein: 12.6, fat: 10.6, carb: 1.1, la: 1.2, rateRef: null,
    tip: 'One large egg is about 50 g without shell.',
  },
  // ---- carbs ----
  rice_white_cooked: {
    name: 'White rice, cooked', short: 'White rice',
    role: 'carb', kcal: 130, protein: 2.7, fat: 0.3, carb: 28.2, la: 0.07, balanceItId: 'm14',
    tip: 'Cook in plain water (about 2 parts water : 1 part rice). Weigh after cooking.',
  },
  rice_brown_cooked: {
    name: 'Brown rice, cooked', short: 'Brown rice',
    role: 'carb', kcal: 123, protein: 2.7, fat: 1.0, carb: 25.6, la: 0.35,
    tip: 'More fibre than white rice. Weigh after cooking.',
  },
  sweet_potato_boiled: {
    name: 'Sweet potato, boiled, no skin', short: 'Sweet potato',
    role: 'carb', kcal: 76, protein: 1.4, fat: 0.1, carb: 17.7, la: 0.04,
    tip: 'Peeled, boiled soft. Weigh after cooking.',
  },
  potato_boiled: {
    name: 'Potato, boiled, no skin', short: 'Potato',
    role: 'carb', kcal: 86, protein: 1.7, fat: 0.1, carb: 20.0, la: 0.03,
    tip: 'Peeled and fully cooked (never raw or green potato).',
  },
  oats_cooked: {
    name: 'Oatmeal, cooked in water', short: 'Oatmeal',
    role: 'carb', kcal: 71, protein: 2.5, fat: 1.5, carb: 12.0, la: 0.55,
    tip: 'Plain rolled oats cooked in water.',
  },
  // ---- veg ----
  carrots_boiled: { name: 'Carrots, boiled', short: 'Carrots', role: 'veg', kcal: 35, protein: 0.8, fat: 0.2, carb: 8.2, la: 0.1, balanceItId: 'n11125', tip: VEG_TIP },
  green_beans_boiled: { name: 'Green beans, boiled', short: 'Green beans', role: 'veg', kcal: 35, protein: 1.9, fat: 0.3, carb: 7.9, la: 0.07, balanceItId: 'n11053', tip: VEG_TIP },
  zucchini_boiled: { name: 'Zucchini, boiled', short: 'Zucchini', role: 'veg', kcal: 15, protein: 1.1, fat: 0.4, carb: 2.7, la: 0.06, tip: VEG_TIP },
  broccoli_boiled: { name: 'Broccoli, boiled', short: 'Broccoli', role: 'veg', kcal: 35, protein: 2.4, fat: 0.4, carb: 7.2, la: 0.05, tip: VEG_TIP },
  pumpkin_cooked: { name: 'Pumpkin, cooked (or plain canned)', short: 'Pumpkin', role: 'veg', kcal: 34, protein: 1.1, fat: 0.3, carb: 8.1, la: 0.01, tip: 'Plain pumpkin only, not pie filling.' },
  bok_choy_boiled: { name: 'Bok choy, boiled', short: 'Bok choy', role: 'veg', kcal: 12, protein: 1.6, fat: 0.2, carb: 1.8, la: 0.05, tip: VEG_TIP },
  spinach_boiled: { name: 'Spinach, boiled', short: 'Spinach', role: 'veg', kcal: 23, protein: 3.0, fat: 0.3, carb: 3.8, la: 0.03, tip: 'Small amounts only (high in oxalate).' },
  peas_boiled: { name: 'Green peas, boiled', short: 'Peas', role: 'veg', kcal: 84, protein: 5.4, fat: 0.2, carb: 15.6, la: 0.1, tip: VEG_TIP },
  // ---- oils ----
  corn_oil: { name: 'Corn oil', short: 'Corn oil', role: 'oil', kcal: 884, protein: 0, fat: 100, carb: 0, la: 53.5, tip: OIL_TIP },
  canola_oil: { name: 'Canola oil', short: 'Canola oil', role: 'oil', kcal: 884, protein: 0, fat: 100, carb: 0, la: 18.6, tip: OIL_TIP },
  olive_oil: { name: 'Olive oil', short: 'Olive oil', role: 'oil', kcal: 884, protein: 0, fat: 100, carb: 0, la: 9.8, tip: 'Low in linoleic acid; corn oil does the job with less oil.' },
  fish_oil: {
    name: 'Fish oil (Nordic Naturals Ultimate Omega 2X softgel contents)', short: 'Fish oil (softgel)',
    role: 'fishoil', kcal: 900, protein: 0, fat: 100, carb: 0, la: 1.5, gramsPerSoftgel: 1.39, epaDha: 72,
    tip: 'Balance IT picked this product (~1.39 g oil, ~1,000 mg EPA+DHA per softgel). This app uses Chibii\'s Grizzly oil instead, logged as pumps under Add-ons.',
  },
  salmon_oil: {
    name: 'Grizzly Wild Alaskan Omega-3 (pollock & salmon oil)', short: 'Grizzly omega-3 oil',
    // Label, per tsp (~4.54 g): 37 kcal, crude fat 93%, EPA 540 mg + DHA 275 mg, omega-6 64 mg; 8,142 kcal/kg
    role: 'fishoil', kcal: 814, protein: 0, fat: 93, carb: 0, la: 1.4, epaDha: 18,
    tip: 'Usually logged as pumps under Add-ons. Only add it here (in grams, ~4.5 g per tsp) if you mix it into a batch, and then skip the pumps.',
  },
};

// Cooking liquids for prepared ingredients (rice cooked in broth, etc.) and the broth topper. Per 100 g.
// Dog broths only: broths sold for people usually contain onion or garlic, which are toxic to dogs.
export const BROTHS = {
  water: { name: 'Water', short: 'Water', kcal: 0, protein: 0, fat: 0, carb: 0, la: 0 },
  brutus_chicken: {
    name: 'Brutus Bone Broth, chicken (liquid)', short: 'Brutus chicken broth', kcal: 4.375, protein: 1.25, fat: 0, carb: 0, la: 0,
    src: 'Label: 43.75 kcal/kg (2.5 kcal per 1/4 cup); crude protein 1.25% min, crude fat 0.0% min, moisture 98% max.',
  },
  chicken_stock_home: {
    name: 'Homemade chicken stock (no onion, garlic or salt)', short: 'Homemade chicken stock', kcal: 36, protein: 2.52, fat: 1.2, carb: 3.53, la: 0.2, fdc: 172884,
    src: 'USDA "Soup, stock, chicken, home-prepared". Skimming the fat lowers it.',
  },
  beef_stock_home: {
    name: 'Homemade beef stock (no onion, garlic or salt)', short: 'Homemade beef stock', kcal: 13, protein: 1.97, fat: 0.09, carb: 1.2, la: 0, fdc: 172883,
    src: 'USDA "Soup, stock, beef, home-prepared".',
  },
};
export const BROTH_G_PER_CUP = 240;
// Dry grains for "cooked in broth": raw nutrition per 100 g (USDA) and grams per US cup dry.
// cooked = the plain cooked ingredient it stands in for in Balance IT recipes.
export const DRY_BASES = {
  rice_white_cooked: { name: 'White rice', kcal: 365, protein: 7.13, fat: 0.66, carb: 80, la: 0.15, gPerCup: 185, fdc: 168877 },
  rice_brown_cooked: { name: 'Brown rice', kcal: 367, protein: 7.54, fat: 3.2, carb: 76.2, la: 0.97, gPerCup: 185, fdc: 169703 },
  oats_cooked: { name: 'Oatmeal (rolled oats)', kcal: 379, protein: 13.2, fat: 6.52, carb: 67.7, la: 2.2, gPerCup: 81, fdc: 173904 },
};

// Approximate AAFCO adult-maintenance minimums, per 1000 kcal.
export const AAFCO_PER_1000 = { protein: 45, fat: 13.8, la: 2.8 };
// Lowest linoleic acid level seen in the Balance IT recipes generated for Chibii (per 1000 kcal).
// Used as a comfortable target with a safety margin above the AAFCO minimum.
export const LA_TARGET_PER_1000 = 4.5;

export const INGREDIENT_GROUPS = [
  ['protein', 'Proteins'], ['carb', 'Carbs'], ['veg', 'Veggies'], ['oil', 'Oils'], ['fishoil', 'Fish oils'], ['other', 'Other'],
];

// tier: 'core' = everyday rotation, 'variety' = fine in rotation, 'occasional' = special / less often.
export const RECIPES = [
  {
    id: 'chicken-lean', protein: 'Chicken', title: 'Chicken & rice: lean', tier: 'core',
    balanceItId: 15274656, statedKcal: 1476, macroPct: { p: 51.7, f: 28.3, c: 20.0 }, bic: 15.9,
    items: [
      ['chicken_breast_stewed', 595], ['corn_oil', 27], ['fish_oil', 0.61],
      ['rice_white_cooked', 227], ['carrots_boiled', 49], ['green_beans_boiled', 47],
    ],
    note: 'Default pick: high protein for weight loss, moderate added oil.',
  },
  {
    id: 'chicken-least-oil', protein: 'Chicken', title: 'Chicken: least added oil', tier: 'core',
    balanceItId: 15274655, statedKcal: 1480, macroPct: { p: 64.6, f: 25.2, c: 10.2 }, bic: 16.6,
    items: [
      ['chicken_breast_stewed', 762], ['corn_oil', 17], ['fish_oil', 0.43],
      ['rice_white_cooked', 119], ['carrots_boiled', 20], ['green_beans_boiled', 23],
    ],
    note: 'Least added oil of the chicken options. Mostly meat, little rice.',
  },
  {
    id: 'chicken-balanced', protein: 'Chicken', title: 'Chicken & rice: balanced', tier: 'core',
    balanceItId: 15274657, statedKcal: 1489, macroPct: { p: 39.5, f: 30.5, c: 30.0 }, bic: 16.7,
    items: [
      ['chicken_breast_stewed', 443], ['corn_oil', 35], ['fish_oil', 0.87],
      ['rice_white_cooked', 346], ['carrots_boiled', 68], ['green_beans_boiled', 70],
    ],
    note: 'More rice and veg (more volume, cheaper). More added oil.',
  },
  {
    id: 'beef-lean', protein: 'Beef', title: 'Lean beef & rice', tier: 'core',
    balanceItId: 15274687, statedKcal: 1485, macroPct: { p: 41.9, f: 38.2, c: 19.8 }, bic: 17.9,
    items: [
      ['beef_95_crumbles', 478], ['corn_oil', 25], ['fish_oil', 0.69],
      ['rice_white_cooked', 227], ['carrots_boiled', 49], ['green_beans_boiled', 47],
    ],
    note: 'Use 95% lean beef only. Beef is naturally fattier than chicken or cod.',
  },
  {
    id: 'beef-balanced', protein: 'Beef', title: 'Lean beef & rice: balanced', tier: 'variety',
    balanceItId: 15274688, statedKcal: 1491, macroPct: { p: 32.9, f: 37.2, c: 29.9 }, bic: 16.5,
    items: [
      ['beef_95_crumbles', 361], ['corn_oil', 32], ['fish_oil', 0.87],
      ['rice_white_cooked', 346], ['carrots_boiled', 68], ['green_beans_boiled', 70],
    ],
    note: 'More rice and veg than the lean version.',
  },
  {
    id: 'cod-lean', protein: 'Cod', title: 'Cod & rice: lean', tier: 'core',
    balanceItId: 15274721, statedKcal: 1484, macroPct: { p: 52.7, f: 27.4, c: 19.9 }, bic: 15.0,
    items: [
      ['cod_cooked', 776], ['corn_oil', 38],
      ['rice_white_cooked', 227], ['carrots_boiled', 49], ['green_beans_boiled', 47],
    ],
    note: 'Cod is very lean, so most of the fat here comes from the measured corn oil.',
  },
  {
    id: 'cod-balanced', protein: 'Cod', title: 'Cod & rice: balanced', tier: 'variety',
    balanceItId: 15274723, statedKcal: 1490, macroPct: { p: 39.6, f: 30.5, c: 30.0 }, bic: 15.0,
    items: [
      ['cod_cooked', 563], ['corn_oil', 44],
      ['rice_white_cooked', 346], ['carrots_boiled', 68], ['green_beans_boiled', 70],
    ],
    note: 'More rice and veg than the lean version.',
  },
  {
    id: 'salmon-chicken', protein: 'Salmon + chicken', title: 'Salmon & chicken with rice', tier: 'variety',
    balanceItId: 15274782, statedKcal: 1484, macroPct: { p: 32.7, f: 37.2, c: 30.1 }, bic: 15.0,
    items: [
      ['salmon_farmed_cooked', 170], ['chicken_breast_stewed', 230], ['corn_oil', 32],
      ['rice_white_cooked', 346], ['carrots_boiled', 68], ['green_beans_boiled', 70],
    ],
    note: 'Salmon-only recipes FAILED Balance IT (too much vitamin D), so salmon is always mixed with chicken.',
  },
  {
    id: 'turkey-low-oil', protein: 'Turkey', title: 'Turkey & rice: low added oil', tier: 'occasional',
    balanceItId: 15274818, statedKcal: 1485, macroPct: { p: 23.0, f: 20.2, c: 56.8 }, bic: 15.3,
    items: [
      ['turkey_93_crumbles', 244], ['corn_oil', 2], ['fish_oil', 0.43],
      ['rice_white_cooked', 652], ['carrots_boiled', 137], ['green_beans_boiled', 133],
    ],
    note: 'Occasional: in Jan 2025 a vet suggested removing turkey during a GI flare. Watch stools after turkey days.',
  },
  {
    id: 'turkey-balanced', protein: 'Turkey', title: 'Turkey & rice: balanced', tier: 'occasional',
    balanceItId: 15274814, statedKcal: 1473, macroPct: { p: 23.8, f: 38.2, c: 38.1 }, bic: 14.9,
    items: [
      ['turkey_93_crumbles', 276], ['canola_oil', 29], ['fish_oil', 0.69],
      ['rice_white_cooked', 435], ['carrots_boiled', 88], ['green_beans_boiled', 86],
    ],
    note: 'Occasional: see the turkey note above.',
  },
];

export const TIER_LABEL = {
  core: 'Everyday',
  variety: 'Rotation',
  occasional: 'Occasional',
};

// Consistency on the 1-7 fecal scale vets commonly use (Purina chart). 2 is ideal.
// [score, short label, what it looks like / how it picks up]
export const STOOL_SCORES = [
  [1, 'Very hard', 'Hard, dry pellets. Crumbles, leaves no residue.'],
  [2, 'Firm (ideal)', 'Segmented log, holds its shape, little or no residue when picked up.'],
  [3, 'Moist log', 'Log-shaped with a moist surface; holds shape but leaves residue.'],
  [4, 'Soft', 'Very moist and soggy; loses shape when picked up.'],
  [5, 'Mushy piles', 'Very moist piles that still have some shape.'],
  [6, 'Loose', 'Texture but no shape; scattered piles or spots.'],
  [7, 'Watery', 'Liquid puddle, no texture.'],
];

export const STOOL_OPTIONS = {
  color: [
    ['brown', 'Normal brown'],
    ['dark', 'Dark brown'],
    ['black', 'Black / tarry (sticky, like tar)'],
    ['red', 'Red / fresh blood colour'],
    ['yellow', 'Yellow / orange'],
    ['green', 'Green'],
    ['gray', 'Gray / greasy'],
  ],
  mucus: [['none', 'None'], ['some', 'A little (thin film)'], ['lots', 'A lot (jelly coating)']],
  blood: [['none', 'None'], ['streaks', 'A few red streaks'], ['lots', 'A lot of red blood']],
  effort: [['normal', 'Normal'], ['straining', 'Straining'], ['urgent', 'Urgent / accident'], ['nothing', 'Strained, little or nothing came out']],
  extras: [['worms', 'Worms or rice-like segments'], ['foreign', 'Grass / foreign material'], ['undigested', 'Undigested food'], ['smell', 'Unusually bad smell']],
};

// Daily add-ons given with meals. Values from the product labels.
export const ADDONS = {
  grizzly: {
    name: 'Grizzly Omega-3 (pollock & salmon oil)', short: 'Grizzly oil', unit: 'pump', units: 'pumps', step: 0.5,
    kcalPerTsp: 37, epaDhaPerTsp: 815, // label: 37 kcal ME/tsp; EPA 540 + DHA 275 mg/tsp
  },
  broth: {
    name: 'Bone broth topper', short: 'Broth', unit: 'cup', units: 'cups', step: 0.25, // kcal from the broth picked in Settings
  },
  dasuquin: {
    name: 'Dasuquin with MSM (large dog soft chew)', short: 'Dasuquin', unit: 'chew', units: 'chews', step: 1,
    epaDha: 75, // label per chew: EPA+DHA 75 mg (glucosamine 900, MSM 800, chondroitin 350 mg)
  },
};
// NRC 2006 safe upper limit for EPA+DHA in adult dogs: 2.8 g per 1000 kcal eaten.
export const EPA_DHA_SUL_PER_KCAL = 2.8;

// Dog-safe fruit snacks. kcal per 100 g raw from USDA FoodData Central (SR Legacy; fdc = food id).
// g = a suggested snack portion for a ~30 kg dog; serving = what that looks like.
// Left out on purpose: blueberries (Chibii is allergic), cranberries (same plant genus as blueberries),
// grapes/raisins/currants (toxic), cherries (pits), avocado.
export const FRUITS = {
  apple:      { name: 'Apple',       kcal100: 52, g: 30, serving: '3 thin slices',        prep: 'No core or seeds', fdc: 171688 },
  banana:     { name: 'Banana',      kcal100: 89, g: 30, serving: '3 coins',              prep: 'Peeled; sugary, so small amounts', fdc: 173944 },
  strawberry: { name: 'Strawberries', kcal100: 32, g: 36, serving: '3 medium berries',   prep: 'Stems off, cut up', fdc: 167762 },
  watermelon: { name: 'Watermelon',  kcal100: 30, g: 50, serving: '3–4 small cubes',      prep: 'No seeds or rind', fdc: 167765 },
  cantaloupe: { name: 'Cantaloupe',  kcal100: 34, g: 50, serving: '3–4 small cubes',      prep: 'No seeds or rind', fdc: 169092 },
  honeydew:   { name: 'Honeydew',    kcal100: 36, g: 50, serving: '3–4 small cubes',      prep: 'No seeds or rind', fdc: 169911 },
  pear:       { name: 'Pear',        kcal100: 57, g: 30, serving: '3 thin slices',        prep: 'No core, seeds or stem', fdc: 169118 },
  mango:      { name: 'Mango',       kcal100: 60, g: 30, serving: '3 small cubes',        prep: 'Peeled, no pit', fdc: 169910 },
  pineapple:  { name: 'Pineapple',   kcal100: 50, g: 30, serving: '3 small chunks',       prep: 'Fresh, no skin or core', fdc: 169124 },
  peach:      { name: 'Peach',       kcal100: 39, g: 30, serving: '2–3 slices',           prep: 'Fresh, no pit (the pit is toxic)', fdc: 169928 },
  raspberry:  { name: 'Raspberries', kcal100: 52, g: 20, serving: '5 berries',            prep: 'Small amounts only', fdc: 167755 },
  blackberry: { name: 'Blackberries', kcal100: 43, g: 20, serving: '4 berries',           prep: 'Small amounts only', fdc: 173946 },
  orange:     { name: 'Orange',      kcal100: 47, g: 20, serving: '1–2 segments',         prep: 'Peeled, seedless; acidic, so small amounts', fdc: 169097 },
};

export const DEFAULT_SETTINGS = {
  petName: 'Chibii',
  dailyKcalTarget: 1200,      // vet guidance Nov 2026: ~1,200 kcal/day, adjust for activity
  treatKcalAllowance: 100,    // snack/treat budget; keep extras <= ~10% of daily calories
  homeCookPct: 70,            // only used if kibbleGramsPerMeal is empty: home-cooked share of meal calories
  mealsPerDay: 2,             // breakfast + dinner
  kibbleName: "Hill's Science Diet Senior Adult 6+ Large Breed (chicken meal, barley & rice)",
  kibbleKcalPerCup: 352,
  kibbleKcalPerKg: 3550,      // Hill's label: 3,550 kcal/kg (352 kcal per 8 oz cup, about 99 g)
  kibbleUnit: 'g',            // 'g' | 'oz' for weighing kibble
  kibbleGramsPerMeal: 80,     // usual kibble per meal; home-cooked food fills the rest of the meal calories
  mixerName: 'Raw Dynamic freeze-dried duck', // complete & balanced topper, so no Balance IT
  mixerKcalPerKg: 4959,       // label (calculated ME): 4,959 kcal/kg; protein 44%, fat 34%
  addons: {
    grizzly: { breakfast: 1, dinner: 1, tspPerPump: 0.7 }, // label: one pump stroke = approx. 0.7 tsp
    broth: { breakfast: 0, dinner: 0, product: 'brutus_chicken' }, // bone broth topper, cups per meal
    dasuquin: { breakfast: 0, dinner: 0, kcalPerChew: 25 }, // now logged as a snack quick-pick; kcal per chew is an estimate
  },
  supplementProduct: 'canine', // 'canine' | 'canine_plus' (Plus = 1.14x the Canine amount)
  startWeightKg: 31.05,
  targetWeightKg: 28,
  vetTargetRange: '28-29 kg',
  treats: [                   // saved snack quick-picks
    { name: 'Small training treat', kcal: 5 },
  ],
  customIngredients: {},
  healthNotes: '',
};
