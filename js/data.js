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
    role: 'protein', sub: 'poultry', kcal: 151, protein: 30.0, fat: 3.0, carb: 0, la: 0.55, rateRef: 'chicken', balanceItId: 'n5065',
    tip: 'Skinless, boneless. Boil/simmer until 74 °C (165 °F) inside, discard the broth fat. Weigh after cooking.',
  },
  // More cuts (USDA FoodData Central SR Legacy, cooked; fdc = food id). Not used in a saved Balance IT
  // recipe, so the Balance IT amount is estimated from the chicken / beef recipes (rateRef).
  chicken_breast_skin_stewed: {
    name: 'Chicken breast with skin, boiled/stewed', short: 'Chicken breast, skin-on',
    role: 'protein', sub: 'poultry', kcal: 184, protein: 27.4, fat: 7.42, carb: 0, la: 1.35, rateRef: 'chicken', fdc: 171076,
    tip: 'Skin left on: about 20% more calories than skinless breast, with more fat and linoleic acid. Weigh after cooking, without bones.',
  },
  chicken_thigh_stewed: {
    name: 'Chicken thigh, skinless, boiled/stewed', short: 'Chicken thigh',
    role: 'protein', sub: 'poultry', kcal: 195, protein: 25.0, fat: 9.79, carb: 0, la: 1.89, rateRef: 'chicken', fdc: 172389,
    tip: 'Skinless, boneless thigh. Weigh after cooking, without bones.',
  },
  chicken_thigh_skin_stewed: {
    name: 'Chicken thigh with skin, boiled/stewed', short: 'Chicken thigh, skin-on',
    role: 'protein', sub: 'poultry', kcal: 232, protein: 23.3, fat: 14.7, carb: 0, la: 2.84, rateRef: 'chicken', fdc: 173626,
    tip: 'Fattiest chicken option: about 50% more calories than skinless breast. Weigh after cooking, without bones.',
  },
  beef_skirt_grilled: {
    name: 'Beef skirt steak, cooked (grilled/seared)', short: 'Skirt steak',
    role: 'protein', sub: 'beef', kcal: 253, protein: 28.9, fat: 15.3, carb: 0, la: 0.55, rateRef: 'beef', fdc: 173396,
    tip: 'Trim visible fat; cut small. Weigh after cooking.',
  },
  beef_stew_braised: {
    name: 'Beef stew meat (chuck), braised/simmered', short: 'Beef stew meat',
    role: 'protein', sub: 'beef', kcal: 191, protein: 32.4, fat: 6.82, carb: 0, la: 0.37, rateRef: 'beef', fdc: 171203,
    tip: 'Chuck cubes simmered until tender, fat skimmed off. Weigh the meat after cooking (not the liquid).',
  },
  beef_95_crumbles: {
    name: 'Ground beef 95% lean, cooked', short: 'Lean beef (95%)',
    role: 'protein', sub: 'beef', kcal: 194, protein: 29.0, fat: 8.7, carb: 0, la: 0.3, rateRef: 'beef', balanceItId: 'n23560',
    tip: 'Use 95/5 lean. Boil/brown, then drain off and discard all fat. Weigh after cooking.',
  },
  beef_90_crumbles: {
    name: 'Ground beef 90% lean, cooked', short: 'Beef (90%)',
    role: 'protein', sub: 'beef', kcal: 217, protein: 26.1, fat: 11.7, carb: 0, la: 0.4, rateRef: 'beef',
    tip: 'Fattier than 95% lean. Drain off all fat after cooking.',
  },
  cod_cooked: {
    name: 'Cod, cooked (steamed/poached/baked)', short: 'Cod',
    role: 'protein', sub: 'fish', kcal: 105, protein: 22.8, fat: 0.9, carb: 0, la: 0.01, rateRef: 'cod', balanceItId: 'n15016',
    tip: 'Steam, poach or bake without oil. Remove every bone. Weigh after cooking.',
  },
  salmon_farmed_cooked: {
    name: 'Salmon (farmed), cooked', short: 'Salmon',
    role: 'protein', sub: 'fish', kcal: 206, protein: 22.1, fat: 12.4, carb: 0, la: 0.9, rateRef: 'salmon', balanceItId: 'n15237',
    tip: 'Skinless, boneless. Rich in vitamin D: Balance IT would not balance salmon as the only protein, so keep it to about half the meat or less.',
  },
  turkey_93_crumbles: {
    name: 'Ground turkey 93% lean, cooked', short: 'Ground turkey (93%)',
    role: 'protein', sub: 'poultry', kcal: 213, protein: 27.1, fat: 11.6, carb: 0, la: 2.3, rateRef: 'turkey', balanceItId: 'n5666',
    tip: 'Boil/brown and drain off the fat. Weigh after cooking. Occasional only (past GI flare).',
  },
  egg_boiled: {
    name: 'Egg, whole, hard-boiled', short: 'Egg',
    role: 'protein', sub: 'eggdairy', kcal: 155, protein: 12.6, fat: 10.6, carb: 1.1, la: 1.2, rateRef: null,
    tip: 'One large egg is about 50 g without shell.',
  },
  // More proteins (USDA FoodData Central SR Legacy, cooked). rateRef null = no Balance IT recipe for it yet,
  // so the Balance IT amount uses the average rate and the app says so.
  turkey_breast_roasted: {
    name: 'Turkey breast, skinless, roasted', short: 'Turkey breast',
    role: 'protein', sub: 'poultry', kcal: 147, protein: 30.1, fat: 2.08, carb: 0, la: 0.43, rateRef: "turkey", fdc: 171496,
    tip: 'Lean white meat. Chicken has been his everyday protein (past GI flare with ground turkey), so introduce slowly. Weigh after cooking.',
  },
  chicken_ground_cooked: {
    name: 'Ground chicken, cooked', short: 'Ground chicken',
    role: 'protein', sub: 'poultry', kcal: 189, protein: 23.3, fat: 10.9, carb: 0, la: 1.82, rateRef: "chicken", fdc: 171117,
    tip: 'Usually includes skin and dark meat, so fattier than breast. Drain the fat. Weigh after cooking.',
  },
  duck_roasted: {
    name: 'Duck, meat only, roasted', short: 'Duck',
    role: 'protein', sub: 'poultry', kcal: 201, protein: 23.5, fat: 11.2, carb: 0, la: 1.34, rateRef: null, fdc: 172411,
    tip: 'Skin and fat removed. Rich: small amounts. Weigh after cooking.',
  },
  beef_sirloin_broiled: {
    name: 'Beef top sirloin steak, lean, cooked', short: 'Sirloin steak (lean)',
    role: 'protein', sub: 'beef', kcal: 178, protein: 29.4, fat: 5.84, carb: 0, la: 0.17, rateRef: "beef", fdc: 174054,
    tip: 'Trim visible fat; cut small. Weigh after cooking.',
  },
  pork_tenderloin_roasted: {
    name: 'Pork tenderloin, lean, roasted', short: 'Pork tenderloin',
    role: 'protein', sub: 'other', kcal: 143, protein: 26.2, fat: 3.51, carb: 0, la: 0.42, rateRef: null, fdc: 168250,
    tip: 'Lean cut, fully cooked, no seasoning. Weigh after cooking.',
  },
  lamb_ground_broiled: {
    name: 'Ground lamb, cooked', short: 'Ground lamb',
    role: 'protein', sub: 'other', kcal: 283, protein: 24.8, fat: 19.6, carb: 0, la: 1.07, rateRef: null, fdc: 172544,
    tip: 'High in fat and calories: drain well and use small amounts on a weight-loss plan. Weigh after cooking.',
  },
  venison_ground: {
    name: 'Ground venison (deer), cooked', short: 'Venison',
    role: 'protein', sub: 'other', kcal: 187, protein: 26.4, fat: 8.22, carb: 0, la: 0.26, rateRef: null, fdc: 172603,
    tip: 'A novel protein, useful if a vet suggests an elimination diet. Weigh after cooking.',
  },
  rabbit_roasted: {
    name: 'Rabbit, cooked', short: 'Rabbit',
    role: 'protein', sub: 'other', kcal: 197, protein: 29.1, fat: 8.05, carb: 0, la: 1.24, rateRef: null, fdc: 172522,
    tip: 'Boneless only: cooked bones splinter. Weigh after cooking.',
  },
  tilapia_cooked: {
    name: 'Tilapia, cooked', short: 'Tilapia',
    role: 'protein', sub: 'fish', kcal: 128, protein: 26.2, fat: 2.65, carb: 0, la: 0.29, rateRef: "cod", fdc: 175177,
    tip: 'Lean white fish, like cod. Remove every bone. Weigh after cooking.',
  },
  pollock_cooked: {
    name: 'Alaska pollock, cooked', short: 'Pollock',
    role: 'protein', sub: 'fish', kcal: 111, protein: 23.5, fat: 1.18, carb: 0, la: 0.01, rateRef: "cod", fdc: 173681,
    tip: 'Lean white fish, like cod. Remove every bone. Weigh after cooking.',
  },
  haddock_cooked: {
    name: 'Haddock, cooked', short: 'Haddock',
    role: 'protein', sub: 'fish', kcal: 90, protein: 20.0, fat: 0.55, carb: 0, la: 0.02, rateRef: "cod", fdc: 174198,
    tip: 'Lean white fish, like cod. Remove every bone. Weigh after cooking.',
  },
  trout_cooked: {
    name: 'Rainbow trout (farmed), cooked', short: 'Trout',
    role: 'protein', sub: 'fish', kcal: 168, protein: 23.8, fat: 7.38, carb: 0, la: 0.59, rateRef: null, fdc: 173718,
    tip: 'Oily fish, like salmon: keep it to part of the protein. Remove every bone. Weigh after cooking.',
  },
  tuna_canned_water: {
    name: 'Tuna, light, canned in water, drained', short: 'Canned tuna (in water)',
    role: 'protein', sub: 'fish', kcal: 86, protein: 19.4, fat: 0.96, carb: 0, la: 0.01, rateRef: null, fdc: 173709,
    tip: 'Occasional only (mercury). Choose no-salt-added light tuna in water.',
  },
  sardines_canned: {
    name: 'Sardines, canned, drained, with bones', short: 'Sardines (canned)',
    role: 'protein', sub: 'fish', kcal: 208, protein: 24.6, fat: 11.4, carb: 0, la: 3.54, rateRef: null, fdc: 175139,
    tip: 'USDA values are for sardines in oil, drained. Choose no-salt-added, packed in water if you can, and rinse. Rich in omega-3: a topper, not the main protein.',
  },
  chicken_liver_simmered: {
    name: 'Chicken liver, simmered', short: 'Chicken liver',
    role: 'protein', sub: 'organ', kcal: 167, protein: 24.5, fat: 6.51, carb: 0.87, la: 0.72, rateRef: null, fdc: 171061,
    tip: 'Very high in vitamin A, and Balance IT already supplies vitamin A: keep liver to a few grams as a topper and ask the vet before feeding it often.',
  },
  beef_liver_braised: {
    name: 'Beef liver, braised', short: 'Beef liver',
    role: 'protein', sub: 'organ', kcal: 191, protein: 29.1, fat: 5.26, carb: 5.13, la: 0, rateRef: null, fdc: 168626,
    tip: 'Very high in vitamin A, and Balance IT already supplies vitamin A: keep liver to a few grams as a topper and ask the vet before feeding it often.',
  },
  chicken_heart_simmered: {
    name: 'Chicken hearts, simmered', short: 'Chicken hearts',
    role: 'protein', sub: 'organ', kcal: 185, protein: 26.4, fat: 7.92, carb: 0.1, la: 1.62, rateRef: null, fdc: 171059,
    tip: 'A muscle meat rich in taurine. Weigh after cooking.',
  },
  chicken_gizzard_simmered: {
    name: 'Chicken gizzards, simmered', short: 'Chicken gizzards',
    role: 'protein', sub: 'organ', kcal: 154, protein: 30.4, fat: 2.68, carb: 0, la: 0.22, rateRef: null, fdc: 171457,
    tip: 'Lean and chewy: chop small. Weigh after cooking.',
  },
  cottage_cheese_1pct: {
    name: 'Cottage cheese, low-fat (1%)', short: 'Cottage cheese (1%)',
    role: 'protein', sub: 'eggdairy', kcal: 72, protein: 12.4, fat: 1.02, carb: 2.72, la: 0.02, rateRef: null, fdc: 173417,
    tip: 'Plain, low-fat, low-sodium if available. Some dogs do not digest dairy well: start small.',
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
  // More veggies (USDA, boiled without salt unless noted). Never: onion, garlic, leeks, chives, wild mushrooms, raw or green potato.
  cauliflower_boiled: { name: 'Cauliflower, boiled', short: 'Cauliflower', role: 'veg', kcal: 23, protein: 1.84, fat: 0.45, carb: 4.11, la: 0.05, fdc: 170397, tip: 'Small amounts: can cause gas.' },
  brussels_sprouts_boiled: { name: 'Brussels sprouts, boiled', short: 'Brussels sprouts', role: 'veg', kcal: 36, protein: 2.55, fat: 0.5, carb: 7.1, la: 0.08, fdc: 169971, tip: 'Small amounts: can cause gas.' },
  cabbage_boiled: { name: 'Cabbage, boiled', short: 'Cabbage', role: 'veg', kcal: 23, protein: 1.27, fat: 0.06, carb: 5.51, la: 0.01, fdc: 169976, tip: 'Small amounts: can cause gas.' },
  kale_boiled: { name: 'Kale, boiled', short: 'Kale', role: 'veg', kcal: 36, protein: 2.94, fat: 1.21, carb: 5.3, la: 0.29, fdc: 169238, tip: 'Small amounts only (oxalate, and can upset the stomach).' },
  collards_boiled: { name: 'Collard greens, boiled', short: 'Collard greens', role: 'veg', kcal: 33, protein: 2.71, fat: 0.72, carb: 5.65, la: 0.07, fdc: 170407, tip: VEG_TIP },
  asparagus_boiled: { name: 'Asparagus, boiled', short: 'Asparagus', role: 'veg', kcal: 22, protein: 2.4, fat: 0.22, carb: 4.11, la: 0.08, fdc: 168390, tip: 'Cooked soft and cut small (raw stalks are tough).' },
  butternut_baked: { name: 'Butternut squash, baked', short: 'Butternut squash', role: 'veg', kcal: 40, protein: 0.9, fat: 0.09, carb: 10.5, la: 0.01, fdc: 169296, tip: 'Peeled and seeded, baked or steamed soft. Weigh after cooking.' },
  yellow_squash_boiled: { name: 'Yellow (summer) squash, boiled', short: 'Yellow squash', role: 'veg', kcal: 19, protein: 1.04, fat: 0.39, carb: 3.79, la: 0.05, fdc: 168465, tip: VEG_TIP },
  red_pepper_boiled: { name: 'Red bell pepper, boiled', short: 'Red bell pepper', role: 'veg', kcal: 28, protein: 0.92, fat: 0.2, carb: 6.7, la: 0.1, fdc: 170110, tip: 'Seeds and stem removed.' },
  celery_boiled: { name: 'Celery, boiled', short: 'Celery', role: 'veg', kcal: 18, protein: 0.83, fat: 0.16, carb: 4.0, la: 0.08, fdc: 169989, tip: 'Chop small (stringy).' },
  cucumber_raw: { name: 'Cucumber, peeled, raw', short: 'Cucumber', role: 'veg', kcal: 10, protein: 0.59, fat: 0.16, carb: 2.16, la: 0.01, fdc: 169225, tip: 'Raw is fine. Very low calorie: a good filler for a hungry dog.' },
  snap_peas_boiled: { name: 'Snap / snow peas, boiled', short: 'Snap peas', role: 'veg', kcal: 42, protein: 3.27, fat: 0.23, carb: 7.05, la: 0.09, fdc: 170011, tip: VEG_TIP },
  beets_boiled: { name: 'Beets, boiled', short: 'Beets', role: 'veg', kcal: 44, protein: 1.68, fat: 0.18, carb: 9.96, la: 0.06, fdc: 169146, tip: 'Small amounts; can turn stool and urine red (harmless).' },
  parsnips_boiled: { name: 'Parsnips, boiled', short: 'Parsnips', role: 'veg', kcal: 71, protein: 1.32, fat: 0.3, carb: 17.0, la: 0.04, fdc: 170009, tip: 'Starchier than most veggies (about half the calories of rice).' },
  turnips_boiled: { name: 'Turnips, boiled', short: 'Turnips', role: 'veg', kcal: 22, protein: 0.71, fat: 0.08, carb: 5.06, la: 0.01, fdc: 170058, tip: VEG_TIP },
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

// Fats used for cooking (per 100 g; USDA). gPerTsp: grams in one US teaspoon.
export const COOKING_FATS = {
  olive_oil: { name: 'Olive oil', kcal: 884, protein: 0, fat: 100, carb: 0, la: 9.8, gPerTsp: 4.5 },
  canola_oil: { name: 'Canola oil', kcal: 884, protein: 0, fat: 100, carb: 0, la: 18.6, gPerTsp: 4.5 },
  corn_oil: { name: 'Corn oil', kcal: 884, protein: 0, fat: 100, carb: 0, la: 53.5, gPerTsp: 4.5 },
  coconut_oil: { name: 'Coconut oil', kcal: 892, protein: 0, fat: 99.1, carb: 0, la: 1.68, gPerTsp: 4.5, fdc: 171412 },
  butter: { name: 'Butter (unsalted)', kcal: 717, protein: 0.85, fat: 81.1, carb: 0.06, la: 1.83, gPerTsp: 4.7, fdc: 173430 },
};
// How much of the cooking fat ends up in the food (the rest stays in the pan or drips off).
export const FAT_KEEP = [[1, 'All of it (pan juices poured on too)'], [0.75, 'Most of it'], [0.5, 'About half'], [0.25, 'A little (drained or wiped off)']];
// Cooking methods offered per kind of ingredient. moist/dry decides the water-loss adjustment for meat.
export const COOK_METHODS = {
  protein: [['boiled', 'Boiled / stewed / poached', 'moist', 0], ['grilled', 'Grilled', 'dry', 0.5], ['panfried', 'Pan-fried / seared', 'dry', 0.75], ['roasted', 'Roasted / baked', 'dry', 0.75]],
  veg: [['steamed', 'Boiled / steamed', 'moist', 0], ['roasted', 'Roasted', 'dry', 0.75], ['sauteed', 'Sautéed', 'dry', 0.75]],
  carb: [['boiled', 'Boiled / steamed', 'moist', 0], ['roasted', 'Roasted / baked', 'dry', 0.75], ['mashed', 'Mashed', 'moist', 1]],
};
// Raw-to-cooked weight, used only when the raw weight is entered instead of the cooked weight.
export const COOK_YIELD = { protein: 0.75, veg: 0.9, carb: 1 };

// Approximate AAFCO adult-maintenance minimums, per 1000 kcal.
export const AAFCO_PER_1000 = { protein: 45, fat: 13.8, la: 2.8 };
// Lowest linoleic acid level seen in the Balance IT recipes generated for Chibii (per 1000 kcal).
// Used as a comfortable target with a safety margin above the AAFCO minimum.
export const LA_TARGET_PER_1000 = 4.5;

// Protein sub-groups, in the order the pickers show them.
export const PROTEIN_SUBS = [['poultry', 'Chicken & poultry'], ['beef', 'Beef'], ['other', 'Pork, lamb & game'], ['fish', 'Fish'], ['organ', 'Organ meats'], ['eggdairy', 'Eggs & dairy']];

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
