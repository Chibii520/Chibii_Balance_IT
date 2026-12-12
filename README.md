# Chibii Meals

A small web app for the two of you (phone and desktop) to plan Chibii's meals and work out how much
**Balance IT Canine** each bowl needs. It also logs meals, calories, weight and stool/health.

- **Diet:** each meal is 80 g of Hill's Science Diet Senior 6+ Large Breed kibble (3,550 kcal/kg, about 284 kcal) plus home-cooked food with Balance IT for the rest of the meal's calories (about 240 kcal), and 1 pump of Grizzly oil. There's also a small snack allowance; the Dasuquin chew is logged as a snack. Kibble per meal can be changed in Settings.
- **Calories:** 1,200 kcal/day by default (the vet's suggestion). You can change this in Settings.
- **Weight goal:** a gentle move toward 28 kg (the vet's range is 28–29 kg).
- **Recipes:** 10 recipes generated with the Balance IT recipe builder for Chibii's profile. You can add more of your own.

---

## Finding or building a recipe (Recipe tab → Find / build)

**Match a Balance IT recipe** (the default): tap the ingredients you have, for example beef, white rice and carrots.
The app shows the closest saved Balance IT recipes with their exact amounts. For each one it notes what it also uses
("Also uses green beans") and what it doesn't use. If no saved recipe has an ingredient, it offers a custom recipe instead.

**Custom recipe**: pick a protein (or two), a starch, veggies, an oil and a style. The app gives cooked grams per
meal and per day, plus the Balance IT amount, the same way Balance IT's own builder does:

- If the picks match one of the saved Balance IT recipes, it uses that recipe's exact amounts.
- Otherwise it balances the mix with the pattern Balance IT used for Chibii's recipes:
  - Starch gives a set share of calories: 20% ("More meat"), 30% ("More rice & veg") or 10% ("Least oil").
  - Veggies come to about 0.31 g per kcal of starch.
  - The oil is the smallest amount that brings fat to about 25–30% of calories and linoleic acid to 9–12.5 g per 1000 kcal.
  - Two proteins share the protein calories equally.
- Check: rebuilt this way, the 8 matching Balance IT recipes come out within about 4% of Balance IT's grams. The exception is the salmon + chicken recipe, which uses 4 g less oil.

**Feed this meal** opens Feed already filled in, and **Cook a batch** fills in Cook. For a custom mix the Balance IT amount
is an estimate. To make it exact, build the same ingredients at balance.it and save them under **Make it exact with Balance IT**.

## How the supplement amount is calculated

Balance IT doesn't publish a formula. Its builder balances each recipe as a whole, which is why the
same chicken and rice can need anywhere from 15.8 g to 21.4 g/day depending on the mix. The app has two modes.

**Exact: following a Balance IT recipe.** If you quick-add one of the 10 saved recipes and keep its
proportions (within ~15–35% per ingredient), the app uses Balance IT's own grams, scaled to the
calories you serve. It shows "Matches the Balance IT recipe…".

**Estimate: your own mix** (e.g. chicken + zucchini + carrot + rice, or two proteins).
1. Calories, protein, fat, carbs and linoleic acid are calculated from USDA values for each cooked ingredient.
2. **Balance IT grams = home-cooked kcal × Balance IT's rate for the protein(s) you used.** These rates
   were measured from Balance IT's own recipes for Chibii, in g per 100 kcal:
   chicken 1.11, beef 1.16, cod 1.01, salmon 1.02, turkey 1.02. A mix of proteins is weighted by their calories.
3. The app then checks what Balance IT Canine does **not** supply:
   - protein at least the AAFCO minimum, and not almost all meat (Balance IT uses a different product, Carnivore Blend, for all-meat mixes)
   - not mostly starch
   - fat at least the AAFCO minimum
   - **linoleic acid** (an essential fat) at least the AAFCO minimum. If it's low, a button adds the right amount of corn oil.
   - salmon not most of the protein (vitamin D)
4. To make a custom mix exact, build it at balance.it and save it under **Cook → Browse all
   Balance IT recipes → Save a verified recipe**.

Canine Plus uses 1.14× the Canine amount, as Balance IT instructs. The kibble is already complete and
balanced on its own, so it gets no supplement. The vet confirmed that no fixed kibble-to-home-cooked
ratio is required.

Calorie values per ingredient come from USDA FoodData Central. They match the calorie totals that
Balance IT reports for each recipe to within about 1%.

**Important findings from the Balance IT builder**
- **Salmon on its own failed Balance IT's check** (too much vitamin D), so the salmon recipe mixes salmon with chicken.
- **Every recipe includes a small, measured amount of oil.** This isn't cooking fat: it supplies essential fatty acids. If you leave it out, the recipe is no longer balanced. Boil the meat and drain its fat, then add the measured oil. Lowest-oil options: *Chicken: least added oil* and *Turkey & rice: low added oil*.
- **Turkey is marked Occasional.** In Jan 2025 a vet suggested removing turkey during a GI flare.
- The recipes' fish oil (a fraction of a Nordic Naturals softgel) is replaced in this app by Chibii's Grizzly oil, given as pumps. Fish oil doesn't change the Balance IT amount, so recipes still count as exact without it; omega-3 is tracked per day instead. Worth confirming the swap with your vet.

---

## Setup (about 20 minutes)

### 1. Optional: try it on your computer first (demo mode)

With `js/config.js` left empty, the app runs in **demo mode**: everything is saved only in that browser.

```powershell
cd C:\Users\tigal\Balance_It_Web
py -m http.server 8000
```
Then open http://localhost:8000

### 2. Create the shared database (Supabase, free)

1. Go to https://supabase.com and sign up. Signing in with GitHub is easiest.
2. Click **New project**. Pick any name and a strong database password.
   **Region:** Singapore is closest to Hong Kong.
3. When the project is ready, open **Project Settings → API**. Copy the **Project URL** and the
   **anon / public** key into `js/config.js`:
   ```js
   export const CONFIG = {
     SUPABASE_URL: 'https://xxxx.supabase.co',
     SUPABASE_ANON_KEY: 'eyJ...',
   };
   ```
   The anon key is meant to be public. Your data is protected by the security rules in step 4.
4. Open **SQL Editor → New query**. Paste in `supabase/schema.sql` and click **Run**.
5. Run `setup/private-seed.sql` the same way. This adds your two emails to the allowed list and loads
   Chibii's health summary into Settings. It's git-ignored, so the emails never reach the public repo.
6. Open **Authentication → Users → Add user → Create new user**. Add each of you with an email and
   password, and tick *Auto confirm user*.
7. Under **Authentication → Sign In / Providers**, turn **off** *Allow new users to sign up*. That way
   nobody else can create an account. They still couldn't see your data even if they did.

### 3. Put it online (GitHub Pages, free)

1. Create a new GitHub repository, for example `chibii-meals`.
2. Push this folder to it. `.gitignore` keeps the medical PDFs and `setup/private-seed.sql` out of the
   repository, and the app's code contains no medical details.
3. In the repository, open **Settings → Pages → Build and deployment**. Choose *Deploy from a branch*,
   branch `main`, folder `/ (root)`.
4. After a minute the app is live at `https://<your-username>.github.io/chibii-meals/`.

> GitHub Pages on a free account needs a **public** repository, so the code is visible but your data isn't.
> If you'd rather keep the code private too, Cloudflare Pages or Netlify can deploy from a private repo for free.

### 4. Install it on your phones

Open the link. On iPhone, tap **Share → Add to Home Screen**. On Android, tap **⋮ → Add to Home screen**.
It then opens like an app. Sign in once on each device.

### 5. Optional: snack lookup by name or label photo

**Feed → Snack → 🔍 Look up a new snack** finds a treat's calories and nutrition facts: type the brand and product, or take a photo of the bag's calorie statement. Claude (Anthropic's AI) does the lookup inside a small Supabase server function, so the API key never reaches the web page, and only signed-in household members can use it. Each lookup is billed to your own Anthropic account (roughly 5–20 cents; a photo is cheaper than a web search).

1. **Get an Anthropic API key:** sign in at https://console.anthropic.com, add a little credit under **Billing** (and set a monthly spend limit there if you like), then **API Keys → Create Key**. Copy it.
2. **Store it in Supabase:** Dashboard → **Edge Functions → Secrets** → add a secret named `ANTHROPIC_API_KEY` and paste the key. (Never put it in `js/config.js` or anywhere in this repo.)
3. **Deploy the function:** Dashboard → **Edge Functions → Deploy a new function → Via Editor**. Name it exactly `snack-lookup`, replace the sample code with the contents of `supabase/functions/snack-lookup/index.ts`, and click **Deploy**.
4. Try it in the app. If it says the request was not authorized or "Invalid JWT", open the function's **Details** and turn off **Verify JWT with legacy secret** (the function checks household sign-in itself), then try again.

Results are a starting point: always compare the calories with the bag before saving. **Add & save as quick-pick** stores the treat (with its nutrition facts) so next time it's one tap.

---

## Daily use

| When | Where | What |
|---|---|---|
| Weekend / any time | **Plan** | One row per day: tap Breakfast or Dinner to plan it from a batch or recipe, then change the ingredients as needed. "Also use for this week's empty…" copies it forward. |
| Picking a recipe | **Recipe → Find / build** or **All recipes** | Tap the ingredients you have to find the matching Balance IT recipe, build a custom one, or browse the saved recipes. **Feed this meal** opens Feed already filled in. |
| Cooking day | **Recipe → Cook a batch** | Set the ingredients to what you actually cooked (cooked grams) and save the batch. About 30 proteins (grouped: poultry, beef, pork/lamb/game, fish, organ meats, eggs & dairy) and 23 veggies, with USDA nutrition. |
| How you cook it | **Recipe → Find / build → 🍳 Cooking variations** | Save how you really cook an ingredient: the method (boiled, grilled, pan-fried, roasted…), any cooking fat (oil or butter, how much, how much ends up in the food) and the cooked or raw weight; for rice and oats, the cooking liquid (Brutus broth, homemade stock, water…). The app works out calories, protein, fat and linoleic acid per 100 g. The variation appears in every ingredient list, counts as the plain ingredient for Balance IT recipes, can replace it by default, and its cooking oil reduces the recipe's corn oil. Edit or remove it any time; logged meals keep their saved calories. |
| Breakfast / Dinner | **Today → Feed** | Feed opens filled in from today's plan. Kibble (80 g), duck mixer (0 g) and Grizzly oil (1 pump) come from your routine and are shown as one line; tap **Edit** to change them (a bone broth topper can be added there or pre-filled from Settings). If the home-cooked food is more than 10% off the meal's calories, **Scale to … kcal** fixes it. Check the Balance IT grams and save. |
| Snacks | **Today → + Snack or treat** | Tap a quick-pick (chicken paw, Dasuquin chew…), tap a fruit under **🍎 Add fruit** and adjust its grams (calories per USDA FoodData Central), use **🔍 Look up a new snack** (brand name, or up to 4 label photos taken with the camera or picked from the gallery; needs setup step 5), or type a description and estimated kcal. Blueberries are left out because Chibii is allergic. |
| After a walk | **Health → Stool & symptoms** | Pick the consistency. Colour, mucus, blood and a photo (take one or choose from the library) are one tap away. Red flags are highlighted, and each entry shows what he ate in the previous 36 h. |
| Fixing a logged meal | **Today → Today's log** | Tap a meal, then **Edit** to change it (ingredients, kibble, add-ons, time, snacks). Saving replaces the entry. |
| Any time | **Health → Weight & calories** | Calories against target (14/30-day chart), day-by-day history, and weigh-ins. |
| Settings | **⚙️ (top right)** | Calorie target, kibble per meal, Grizzly pumps, bone broth topper (cups per meal), snack quick-picks, custom ingredients, health notes. |

Tap any logged item to show its Delete (or Finished) button.

**Tips**
- Weigh Balance IT on a 0.01 g jewelry scale. Doses per meal are about 2.5–3 g.
- Balance IT Canine must **not be heated**. Warm the food first, then mix it in.
- Rebuild or check the recipes at balance.it every few months. Balance IT recommends this because its
  nutrient data gets updated.
- The weight guidance follows AAHA's ~1–2% of body weight per week limit. It only appears once there are at least two weigh-ins.
- Stool photos go to a **private** Supabase storage bucket that only the two of you can read.
  Planned later: AI review of the photo to suggest a score. That needs an Anthropic API key and a small Supabase server function.

---

*This tool helps you follow Balance IT recipes and your vet's plan. It doesn't replace your vet. Please have
your vet (or a board-certified veterinary nutritionist) review the plan, especially the calorie target and
the oil and fish-oil items.*

## Files

```
index.html            app shell
css/styles.css        styles (light/dark)
js/app.js             screens and logic
js/calc.js            calorie, supplement and weight-trend maths
js/data.js            Balance IT recipes, ingredient calories, default settings
js/store.js           Supabase (shared) or localStorage (demo) storage
js/config.js          your Supabase URL + anon key
supabase/schema.sql   database tables + security rules
supabase/functions/snack-lookup/index.ts  snack lookup server function (Claude + web search / label photo)
setup/private-seed.sql  Chibii's health summary (git-ignored)
```
