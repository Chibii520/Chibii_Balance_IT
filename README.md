# Chibii Meals

A small web app for the two of you (phone and desktop) to plan Chibii's meals and work out how much
**Balance IT Canine** each bowl needs. It also logs meals, calories, weight and stool/health.

- **Diet:** about 70% of food calories home-cooked plus Balance IT, about 30% Hill's Science Diet Senior 6+ Large Breed kibble (3,550 kcal/kg, weighed in grams or oz), plus a small treat allowance.
- **Calories:** 1,200 kcal/day by default (the vet's suggestion). You can change this in Settings.
- **Weight goal:** a gentle move toward 28 kg (the vet's range is 28–29 kg).
- **Recipes:** 10 recipes generated with the Balance IT recipe builder for Chibii's profile. You can add more of your own.

---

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

---

## Daily use

| When | Where | What |
|---|---|---|
| Weekend / any time | **Plan** | Plan breakfast and dinner for the week: quick-add a cooked batch or recipe, then change ingredients as needed. "Also use for the rest of this week" copies a meal to the empty days. Each plan shows its Balance IT amount. |
| Cooking day | **Cook** | Optionally quick-add a recipe, then set the ingredients to what you actually cooked (add/remove rows, several proteins or veggies are fine). Enter cooked grams and save the batch. |
| Breakfast / Dinner | **Plan → Add to today's meal** (or **Feed**) | Feed opens pre-filled from today's plan. Adjust to what he actually ate (a batch portion also tells you how many grams of the mixed batch to weigh), check the Balance IT grams, and save. Without a plan, quick-add a batch or recipe, or enter the ingredients. |
| Every meal | **Feed → Add-ons** | Grizzly omega-3 pumps and the Dasuquin chew are pre-filled from your routine (set in Settings). Their calories are taken out of the meal budget, and Today shows the day's omega-3 (EPA+DHA) against what Balance IT's recipes include and the NRC safe upper limit. The duck mixer (Raw Dynamic, 4,959 kcal/kg, complete & balanced) is logged in grams next to the kibble. |
| Snacks | **Feed → Snack** | List each extra with a description and estimated kcal, or tap a saved quick-pick. |
| After a walk | **Health** | Log the stool: consistency (picked from plain descriptions, or "not sure"), colour, mucus, blood, effort, optional photo. Red flags are highlighted, and each entry shows what he ate in the previous 36 h. |
| Settings | **⚙️ (top right)** | Calorie target, kibble (kcal/kg, grams or oz), snack quick-picks, custom ingredients, health notes. |
| Any time | **Today / Trends** | Calories against target (14/30-day chart and averages), day-by-day history, and occasional weigh-ins. |

**Tips**
- Weigh Balance IT on a 0.01 g jewelry scale. Doses per meal are about 4–5 g.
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
setup/private-seed.sql  Chibii's health summary (git-ignored)
```
