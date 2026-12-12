import { INGREDIENTS, INGREDIENT_GROUPS, PROTEIN_SUBS, TIER_LABEL, STOOL_SCORES, STOOL_OPTIONS, DEFAULT_SETTINGS, EPA_DHA_SUL_PER_KCAL, FRUITS, BROTHS, DRY_BASES, BROTH_G_PER_CUP, COOKING_FATS, FAT_KEEP, COOK_METHODS } from './data.js?v=20261212b';
import * as C from './calc.js?v=20261212b';
import { initStore, store, loadSettings } from './store.js?v=20261212b';

// ---------------- helpers ----------------
const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d = 0) => C.round(n, d).toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d });
const gr = n => (n === 0 ? '0' : Math.abs(n) < 10 ? fmt(n, 1) : fmt(n)); // grams display
const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
// Kibble is weighed in grams (or oz). Old entries saved in cups are converted by calories.
const OZ = 28.3495;
const kibPerG = () => (num(S.settings.kibbleKcalPerKg) || 3550) / 1000;
const kibOz = () => S.settings.kibbleUnit === 'oz';
const kibUnit = () => (kibOz() ? 'oz' : 'g');
const kibStep = () => (kibOz() ? '0.1' : '1');
const kibToUnit = g => (kibOz() ? C.round(g / OZ, 1) : Math.round(g));
const kibFromUnit = v => (kibOz() ? num(v) * OZ : num(v));
const kibFmt = g => (kibOz() ? `${fmt(g / OZ, 1)} oz` : `${fmt(g)} g`);
const mixerPerG = () => (num(S.settings.mixerKcalPerKg) || 4959) / 1000;
const mixerShort = () => (S.settings.mixerName || 'Mixer').replace(/freeze-dried\s*/i, '').trim();
const addonList = qty => C.ADDON_KEYS.filter(k => num(qty?.[k]) > 0).map(k => { const a = C.addonInfo(k, S.settings), q = num(qty[k]); return `${fmt(q, q % 1 ? ((q * 10) % 1 ? 2 : 1) : 0)} ${q === 1 ? a.unit : a.units} ${a.short}`; }).join(' + ');
const addonQtyOf = d => Object.fromEntries((d.addons || []).map(a => [a.key, a.qty]));
const kibGramsOf = d => (d.kibbleGrams != null ? num(d.kibbleGrams) : num(d.kibbleCups) * num(S.settings.kibbleKcalPerCup || 352) / kibPerG());
const timeOf = iso => new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const dayLabel = d => new Date(d + 'T12:00:00').toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
const who = email => (email ? String(email).split('@')[0] : '');
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
const localDT = (d = new Date()) => {
  const z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`;
};
const ALLERGY = /blueberr/i;
const MAIN_MEALS = ['Breakfast', 'Dinner'];
const optLabel = (list, v) => (list.find(([k]) => k === v) || [, ''])[1];
const FEED_ADDONS = ['grizzly', 'broth']; // Dasuquin is now logged as a snack quick-pick
const roundG = g => C.round(g, g < 5 ? 2 : g < 15 ? 1 : 0); // oils keep a decimal
const slug = s => String(s).toLowerCase().replace(/<[^>]*>/g, '').replace(/[^a-z0-9]+/g, '-').slice(0, 40);
// Collapsible section; stays open when the same page re-renders.
const more = (label, body, { open = false, key = '' } = {}) =>
  `<details class="more" data-k="${esc(key || slug(label))}" ${open ? 'open' : ''}><summary>${label}</summary><div class="more-body">${body}</div></details>`;
// List row that expands on tap to show its actions (Delete etc.), so lists show only the item.
const itemRow = (key, main, right, actions) =>
  `<li class="item"><details data-k="row-${esc(key)}"><summary><div class="item-main">${main}</div>${right ? `<div class="r">${right}</div>` : ''}<span class="chev" aria-hidden="true">›</span></summary><div class="btn-row">${actions}</div></details></li>`;
const loggedToday = m => mealsOn(C.todayStr()).some(x => x.data.mealType === m);
const nextMealType = () => (!loggedToday('Breakfast') && new Date().getHours() < 15 ? 'Breakfast' : (!loggedToday('Dinner') ? 'Dinner' : 'Snack'));
const kibDefaultG = () => num(S.settings.kibbleGramsPerMeal) || plan().perMeal.kibbleGrams;
const NAV_OF = { feed: 'today', recipes: 'recipe', cook: 'recipe', trends: 'health' };

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2600);
}
function setSync(text) { $('#sync-status').textContent = text; }

// ---------------- state ----------------
const S = {
  settings: { ...DEFAULT_SETTINGS },
  user: null,
  tab: 'today',
  meals: [], batches: [], weights: [], health: [], recipes: [], plans: [],
  feed: null, cook: null, stool: null, planEdit: null, planStart: null,
  recipeFilter: 'All',
  historyDay: C.todayStr(),
  trendDays: 14,
  charts: {},
};
const custom = () => S.recipes;
const recipeById = id => C.findRecipe(id, custom());
const plan = () => C.dailyPlan({ ...S.settings, mealsPerDay: 2 });
const productLabel = () => C.PRODUCT_LABEL[S.settings.supplementProduct] || 'Balance IT';
const mealsOn = day => S.meals.filter(m => m.day === day);
const activeBatches = () => S.batches.filter(b => b.data.status === 'active');
const servedFromBatch = (id, except = null) => S.meals.filter(m => m.data.batchId === id && m.id !== except).reduce((s, m) => s + num(m.data.portion), 0);
const planFor = (day, mt) => S.plans.find(p => p.day === day && p.data.mealType === mt);
const batchById = id => (id ? S.batches.find(b => b.id === id) : null);
const stools = () => S.health.filter(h => h.data.type === 'stool' || (h.data.stool && !h.data.type));
const ing = k => C.ingredient(k, S.settings);
const proteinsOf = rows => [...new Set(rows.filter(([k]) => ing(k)?.role === 'protein').map(([k]) => ing(k)?.short || k))];
const ROLE_ORDER = ['protein', 'carb', 'veg'];
const mixTitle = rows => rows
  .filter(([k]) => ROLE_ORDER.includes(ing(k)?.role || 'veg'))
  .sort(([a], [b]) => ROLE_ORDER.indexOf(ing(a)?.role || 'veg') - ROLE_ORDER.indexOf(ing(b)?.role || 'veg'))
  .map(([k]) => ing(k)?.short || k).filter((v, i, a) => a.indexOf(v) === i).slice(0, 4).join(', ');

function dayTotals(day, except = null) {
  const t = { home: 0, kibble: 0, snack: 0, addon: 0, epaDha: 0, total: 0, supplement: 0, meals: 0 };
  for (const m of mealsOn(day).filter(x => x.id !== except)) {
    const d = m.data;
    t.home += num(d.homeKcal); t.kibble += num(d.kibbleKcal) + num(d.mixerKcal);
    t.addon += num(d.addonKcal); t.epaDha += num(d.epaDha);
    t.snack += num(d.snackKcal) + num(d.treatKcal);
    t.supplement += num(d.supplement);
    if (d.mealType !== 'Snack') t.meals++;
  }
  t.total = t.home + t.kibble + t.snack + t.addon;
  return t;
}

// ---------------- data loading ----------------
async function loadAll() {
  setSync('Syncing…');
  const from = C.addDays(C.todayStr(), -120);
  const [settings, meals, batches, weights, health, recipes, plans] = await Promise.all([
    loadSettings(DEFAULT_SETTINGS),
    store.list('meal', { from }),
    store.list('batch'),
    store.list('weight'),
    store.list('health', { from }),
    store.list('recipe'),
    store.list('plan'),
  ]);
  S.settings = { ...DEFAULT_SETTINGS, ...settings };
  S.settings.addons = { ...DEFAULT_SETTINGS.addons, ...(settings?.addons || {}) };
  if (!(S.settings.seeded || []).includes('chicken_paw')) {
    S.settings.treats = [{ name: 'Chicken paw (American Paws)', kcal: 47 }, ...(S.settings.treats || []).filter(t => !/chicken paw/i.test(t.name))];
    S.settings.seeded = [...(S.settings.seeded || []), 'chicken_paw'];
  }
  if (!(S.settings.seeded || []).includes('dasuquin')) {
    const kc = num(S.settings.addons?.dasuquin?.kcalPerChew) || 25;
    S.settings.treats = [...(S.settings.treats || []).filter(t => !/dasuquin/i.test(t.name)), { name: 'Dasuquin joint chew', kcal: kc }];
    S.settings.seeded = [...(S.settings.seeded || []), 'dasuquin'];
  }
  S.settings.addons.dasuquin = { ...S.settings.addons.dasuquin, breakfast: 0, dinner: 0 }; // given as a snack now
  Object.assign(S, { meals, batches, weights, health, plans });
  S.recipes = recipes.map(r => ({ ...r.data, _rowId: r.id, custom: true }));
  setSync(store.mode === 'local' ? 'Demo mode' : `Synced ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`);
}

let reloadTimer = null;
function scheduleReload() {
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(async () => {
    try {
      await loadAll();
      if (['today', 'trends', 'recipes', 'recipe'].includes(S.tab) || (S.tab === 'plan' && !S.planEdit)) render();
    } catch (e) { console.warn(e); }
  }, 600);
}

async function save(rec, msg) {
  try {
    setSync('Saving…');
    const row = await store.save(rec);
    await loadAll();
    if (msg) toast(msg);
    return row;
  } catch (e) {
    console.error(e);
    setSync('Save failed');
    toast('Could not save: ' + (e.message || e));
    throw e;
  }
}
async function removeRec(id, msg) {
  try {
    const h = S.health.find(x => x.id === id);
    if (h?.data.photoPath) await store.removePhoto(h.data.photoPath).catch(() => {});
    await store.remove(id); await loadAll(); if (msg) toast(msg); render();
  } catch (e) { toast('Could not delete: ' + (e.message || e)); }
}

// ---------------- rendering ----------------
const VIEWS = {};
const AFTER = {};
function render(fresh = false) {
  const navTab = NAV_OF[S.tab] || S.tab;
  document.querySelectorAll('#tabbar button').forEach(b =>
    b.setAttribute('aria-current', b.dataset.tab === navTab ? 'page' : 'false'));
  $('#settings-link')?.setAttribute('aria-current', S.tab === 'settings' ? 'page' : 'false');
  Object.values(S.charts).forEach(c => c?.destroy?.());
  S.charts = {};
  const keep = fresh ? [] : [...document.querySelectorAll('#main details[data-k][open]')].map(d => d.dataset.k);
  $('#main').innerHTML = VIEWS[S.tab]();
  for (const k of keep) document.querySelector(`#main details[data-k="${CSS.escape(k)}"]`)?.setAttribute('open', '');
  AFTER[S.tab]?.();
  hydratePhotos();
}

function go(tab) {
  S.tab = tab;
  if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab);
  render(true);
  window.scrollTo(0, 0);
}

async function hydratePhotos() {
  for (const img of document.querySelectorAll('img[data-photo-path]')) {
    const url = await store.photoUrl(img.dataset.photoPath);
    if (url) img.src = url;
  }
}

function mealListHTML(meals, { allowDelete = true } = {}) {
  if (!meals.length) return '<p class="muted small">Nothing logged yet.</p>';
  return `<ul class="list">${meals
    .slice().sort((a, b) => (a.data.time || '').localeCompare(b.data.time || ''))
    .map(m => {
      const d = m.data;
      const snacks = (d.snacks || []).map(s => `${esc(s.desc)} (${fmt(s.kcal)})`)
        .concat((d.treats || []).filter(t => t.qty > 0).map(t => `${t.qty}× ${esc(t.name)}`)).join(', ');
      const extras = [
        kibGramsOf(d) > 0 ? `Kibble ${kibFmt(kibGramsOf(d))}` : '',
        num(d.mixerGrams) > 0 ? `${esc(d.mixerName || mixerShort())} ${gr(num(d.mixerGrams))} g` : '',
        (d.addons || []).length ? esc(addonList(addonQtyOf(d))) : '',
      ].filter(Boolean).join(' · ');
      const lines = [
        d.homeKcal ? `${esc(d.title || d.recipeTitle || 'Home-cooked')} ${gr(num(d.portion))} g · <strong>${fmt(d.supplement, 2)} g</strong> Balance IT${d.rateSource === 'estimate' ? ' (est.)' : ''}` : '',
        extras, snacks,
        d.notes ? `<span class="muted">${esc(d.notes)}</span>` : '',
      ].filter(Boolean);
      const main = `<div><strong>${esc(d.mealType || 'Meal')}</strong> <span class="muted small">${d.time ? timeOf(d.time) : ''}${d.by ? ' · ' + esc(who(d.by)) : ''}</span></div>${lines.map(l => `<div class="small">${l}</div>`).join('')}`;
      const right = `<span class="num nowrap"><strong>${fmt(d.totalKcal)}</strong> <span class="muted small">kcal</span></span>`;
      return allowDelete
        ? itemRow(m.id, main, right, `<button class="btn small" data-action="meal-edit" data-id="${m.id}">Edit</button><button class="btn small danger" data-action="del" data-id="${m.id}" data-what="entry">Delete</button>`)
        : `<li><div>${main}</div><div class="r">${right}</div></li>`;
    }).join('')}</ul>`;
}

function calorieBar(t, target) {
  const max = Math.max(target, t.total) || 1;
  const pct = v => (v / max * 100).toFixed(1) + '%';
  return `
    <div class="bar" role="img" aria-label="${fmt(t.total)} of ${fmt(target)} kcal">
      <span style="width:${pct(t.home)};background:var(--home)"></span>
      <span style="width:${pct(t.kibble)};background:var(--kibble)"></span>
      <span style="width:${pct(t.snack + t.addon)};background:var(--treat)"></span>
    </div>
    <div class="legend">
      <span><i class="dot" style="background:var(--home)"></i>Home-cooked ${fmt(t.home)}</span>
      <span><i class="dot" style="background:var(--kibble)"></i>Kibble & mixer ${fmt(t.kibble)}</span>
      <span><i class="dot" style="background:var(--treat)"></i>Snacks ${fmt(t.snack)} · add-ons ${fmt(t.addon)}</span>
    </div>`;
}

// ---------------- ingredient mix editor (shared by Feed + Cook) ----------------
function ingredientOptions(selected) {
  const all = { ...INGREDIENTS, ...(S.settings.customIngredients || {}) };
  const og = (label, opts) => (opts.length ? `<optgroup label="${esc(label)}">${opts.map(([k, v]) => `<option value="${esc(k)}" ${k === selected ? 'selected' : ''}>${esc(v.short || v.name)}</option>`).join('')}</optgroup>` : '');
  return `<option value="">Choose…</option>` + INGREDIENT_GROUPS.map(([role, label]) => {
    const opts = Object.entries(all).filter(([, v]) => (v.role || 'other') === role);
    if (role !== 'protein') return og(label, opts);
    return proteinSubgroups(opts).map(([, l, list]) => og(`Protein: ${l}`, list)).join('');
  }).join('');
}

// Proteins split by kind (poultry, beef, fish…); custom or untagged ones go under "Other proteins".
function proteinSubgroups(opts) {
  const known = new Set(PROTEIN_SUBS.map(([k]) => k));
  const groups = PROTEIN_SUBS.map(([k, l]) => [k, l, opts.filter(([, v]) => v.sub === k)]);
  groups.push(['custom', 'Other proteins', opts.filter(([, v]) => !known.has(v.sub))]);
  return groups.filter(([, , list]) => list.length);
}

function recipeOptions(selected, placeholder) {
  const groups = {};
  for (const r of C.allRecipes(custom())) (groups[r.protein] ||= []).push(r);
  return (placeholder ? `<option value="">${esc(placeholder)}</option>` : '') + Object.entries(groups).map(([g, rs]) => `<optgroup label="${esc(g)}">${rs.map(r =>
    `<option value="${esc(r.id)}" ${r.id === selected ? 'selected' : ''}>${esc(r.title)}${r.tier === 'occasional' ? ' (occasional)' : ''}</option>`).join('')}</optgroup>`).join('');
}

function mixEditorHTML(scope, draft, targetKcal) {
  const batches = scope === 'cook' ? [] : activeBatches();
  const batchOpts = batches.length ? `<optgroup label="Cooked batches">${batches.map(b => `<option value="batch:${b.id}">${esc(b.data.title || b.data.recipeTitle)} · ${dayLabel(b.day)}</option>`).join('')}</optgroup>` : '';
  return `
    <div class="field"><select id="${scope}-tpl" data-action-change="mix-template" data-scope="${scope}" aria-label="Start from a recipe or batch"><option value="">${batches.length ? 'Start from a batch or recipe…' : 'Start from a recipe…'} (fills ${fmt(targetKcal)} kcal)</option>${batchOpts}${recipeOptions('')}</select></div>
    <div class="mix-rows">
      ${draft.items.map((it, i) => {
        const info = ing(it.key);
        return `<div class="mix-row">
          <select data-action-change="mix-key" data-scope="${scope}" data-idx="${i}" aria-label="Ingredient ${i + 1}">${ingredientOptions(it.key)}</select>
          <input type="number" inputmode="decimal" step="any" min="0" value="${esc(it.grams)}" data-live="mix" data-scope="${scope}" data-idx="${i}" aria-label="${esc(info?.short || 'ingredient')} grams" placeholder="g">
          <button class="icon-btn" data-action="mix-del" data-scope="${scope}" data-idx="${i}" aria-label="Remove">✕</button>
          ${scope === 'cook' && info?.tip ? `<div class="hint">${esc(info.tip)}</div>` : ''}
        </div>`;
      }).join('')}
    </div>
    <div class="btn-row" style="align-items:center"><button class="btn small" data-action="mix-add" data-scope="${scope}">+ Add ingredient</button><span class="small muted">cooked weights, in grams</span></div>`;
}

function mixStatusHTML(e, scope) {
  if (!e || e.kcal <= 0) return '<p class="small muted">Add ingredients to see the Balance IT amount.</p>';
  const head = e.rateSource === 'verified'
    ? `✓ Balance IT recipe "${esc(e.template.title)}": exact amount.`
    : `Custom mix: Balance IT amount is an estimate (${esc(proteinsOf(e.rows).join(' + ') || 'no protein')}).`;
  const level = e.status === 'ok' ? (e.rateSource === 'verified' ? 'ok' : 'info') : e.status;
  const oilBtn = e.checks.some(c => /linoleic/i.test(c.text)) && e.suggestOil > 0.2
    ? `<div class="btn-row"><button class="btn small" data-action="mix-add-oil" data-scope="${scope}" data-g="${C.round(e.suggestOil, 1)}">Add ${fmt(e.suggestOil, 1)} g corn oil</button></div>` : '';
  return `<div class="alert ${level} small"><strong>${head}</strong>
    ${e.checks.length ? `<ul>${e.checks.map(c => `<li>${esc(c.text)}</li>`).join('')}</ul>` : ''}${oilBtn}</div>
    ${more('Nutrition details', `<p class="small muted">Calories: protein ${fmt(e.pct.p)}% · fat ${fmt(e.pct.f)}% · carb ${fmt(e.pct.c)}% · linoleic acid ${fmt(e.la1000, 1)} g/1000 kcal${e.rateSource !== 'verified' ? ` · ${fmt(e.rate * 100, 2)} g Balance IT per 100 kcal (Balance IT's rate for these proteins)` : ''}.${e.status === 'ok' ? ' Protein, fat and essential-fat checks passed.' : ''}</p>`, { key: 'nutr-' + scope })}`;
}

// When the food is more than 10% off the meal's calorie target, offer to scale it.
function scaleHintHTML(e, target, scope) {
  if (!e || e.kcal <= 0 || !(target > 0) || Math.abs(e.kcal - target) / target <= 0.1) return '';
  return `<div class="alert warn small">This is ${fmt(e.kcal)} kcal of home-cooked food; the target is ${fmt(target)} kcal.
    <div class="btn-row"><button class="btn small" data-action="mix-scale" data-scope="${scope}" data-t="${C.round(target, 1)}">Scale to ${fmt(target)} kcal</button></div></div>`;
}

// A saved "cooked in broth" version marked as the usual one replaces the plain ingredient.
const preferredKey = k => Object.entries(S.settings.customIngredients || {}).find(([, v]) => v.baseKey === k && v.preferred)?.[0] || k;
// Linoleic acid from a variation's cooking oil replaces part of the recipe's stirred-in oil.
function applyCookingFat(items) {
  const oilRow = items.find(i => ing(i.key)?.role === 'oil'), oilLa = ing(oilRow?.key)?.la;
  if (!oilRow || !(oilLa > 0)) return items;
  const eq = items.reduce((a, i) => a + num(i.grams) * (ing(i.key)?.addedLa || 0) / oilLa, 0);
  if (eq > 0) oilRow.grams = roundG(Math.max(0, num(oilRow.grams) - eq));
  return items;
}
function newMixItems(recipe, kcal) {
  return applyCookingFat(C.scaleRecipe(recipe, kcal, S.settings).items
    .filter(i => ing(i.key)?.role !== 'fishoil') // given as Grizzly pumps instead
    .map(i => ({ key: preferredKey(i.key), grams: roundG(i.grams) })));
}
const evalDraft = d => C.evaluateMix(d.items, S.settings, { templateId: d.templateId, customRecipes: custom() });

// Batch helpers: a portion of a cooked batch is just its ingredients scaled down.
function batchItems(b, kcal) {
  const f = b.data.kcal > 0 ? kcal / b.data.kcal : 0;
  return (b.data.items || []).map(([k, g]) => ({ key: k, grams: C.round(g * f, g * f < 5 ? 2 : 0) }));
}
function batchHintHTML(draft, kcal) {
  const b = batchById(draft.batchId);
  if (!b || kcal <= 0 || !b.data.kcalPerGram) return '';
  const portion = kcal / b.data.kcalPerGram;
  const rem = num(b.data.mixGrams) - servedFromBatch(b.id, draft.editId);
  return `<div class="alert info small">From batch <strong>${esc(b.data.title || b.data.recipeTitle)}</strong>: weigh about <strong>${gr(portion)} g</strong> of the mixed batch (${gr(Math.max(0, rem))} g left).${portion > rem + 1 ? ' <strong>Not enough left in the batch.</strong>' : ''}</div>`;
}
function mixTitleOf(e, draft) {
  if (e.kcal <= 0) return 'Kibble only';
  if (e.rateSource === 'verified') return e.template.title;
  const b = batchById(draft.batchId);
  return b ? (b.data.title || 'Batch') : 'Custom: ' + mixTitle(e.rows);
}

// ---------- stool assessment ----------
function mealsBefore(iso, hours = 36) {
  const t = new Date(iso).getTime();
  return S.meals.filter(m => {
    const mt = new Date(m.data.time || m.day + 'T12:00:00').getTime();
    return mt <= t && mt >= t - hours * 3600000;
  });
}
function dietSummary(iso) {
  const ms = mealsBefore(iso);
  const prot = new Set(), snacks = [];
  for (const m of ms) {
    (m.data.proteins || []).forEach(p => prot.add(p));
    (m.data.snacks || []).forEach(s => snacks.push(s.desc));
  }
  return { proteins: [...prot], snacks, kibble: ms.some(m => kibGramsOf(m.data) > 0) };
}

function stoolFlags(h) {
  const d = h.data, out = [];
  const add = (level, text) => out.push({ level, text });
  const score = num(d.score ?? d.stool);
  if (d.color === 'black') add('bad', 'Black, tarry stool can mean bleeding higher in the gut. Call the vet today.');
  if (d.blood === 'lots') add('bad', 'A lot of fresh blood: call the vet today.');
  if (d.effort === 'nothing') add('warn', 'Straining with little or nothing coming out: call the vet if it continues today.');
  if ((d.extras || []).includes('worms')) add('warn', 'Possible worms or tapeworm segments: call the vet and bring a fresh sample.');
  if (score >= 6) add('warn', 'Diarrhea. Call the vet if it lasts beyond 24–48 h, or right away with vomiting, lethargy, not eating, or blood.');
  else if (score === 5) add('caution', 'Soft/mushy. Watch the next few stools and what he ate in the last day.');
  if (score === 1) add('caution', 'Very hard. Check he is drinking enough.');
  if (d.blood === 'streaks' || d.mucus === 'lots') add('caution', 'Mucus or a few streaks of red usually come from an irritated large bowel. Given his history, call the vet if it repeats or lasts more than a day.');
  if (d.color === 'gray') add('caution', 'Gray/greasy stool can mean fat isn\'t being digested well. Mention it to the vet if it repeats.');
  if (d.color === 'yellow') add('caution', 'Yellow/orange stool often goes with fast transit (diarrhea). Mention it to the vet if it repeats.');
  // patterns
  const t = new Date(d.time || h.day + 'T12:00:00').getTime();
  const near = stools().filter(o => o.id !== h.id && Math.abs(new Date(o.data.time || o.day + 'T12:00:00').getTime() - t) <= 36 * 3600000);
  if (score >= 5 && near.some(o => num(o.data.score ?? o.data.stool) >= 5)) add('warn', 'Loose stools more than once in a day and a half. If it continues, call the vet.');
  const vomit = S.health.some(o => o.data.vomit && Math.abs(new Date(o.data.time || o.day + 'T12:00:00').getTime() - t) <= 48 * 3600000);
  if (score >= 5 && vomit) add('bad', 'Loose stool plus vomiting: call the vet.');
  return out;
}

function healthAlerts() {
  const since = Date.now() - 48 * 3600000;
  const recent = stools().filter(h => new Date(h.data.time || h.day + 'T12:00:00').getTime() >= since);
  const flags = new Map();
  for (const h of recent) for (const f of stoolFlags(h)) if (f.level !== 'caution') flags.set(f.text, f.level);
  const vom = S.health.filter(h => h.data.vomit && new Date(h.data.time || h.day + 'T12:00:00').getTime() >= since);
  if (vom.length) flags.set('Vomiting logged in the last 2 days. Contact the vet if it repeats or he stops eating.', 'warn');
  return [...flags].map(([t, l]) => `<div class="alert ${l}">${esc(t)}</div>`).join('');
}

// ---------- add-ons & omega-3 ----------
function addonsSummaryHTML(p) {
  const s = S.settings;
  const part = mt => addonList(C.addonDefaults(s, mt));
  const b = part('breakfast'), d = part('dinner');
  if (!b && !d) return '';
  return `<p class="small muted">Daily add-ons: ${[b && `${esc(b)} at breakfast`, d && `${esc(d)} at dinner`].filter(Boolean).join(', ')} · about ${fmt(p.addons)} kcal/day, already taken out of the meal amounts above.</p>`;
}

function omegaHTML(t, p) {
  const s = S.settings;
  const aim = C.omegaAimPerKcal(s) * p.home;
  const sul = EPA_DHA_SUL_PER_KCAL * s.dailyKcalTarget;
  const cls = t.epaDha > sul ? 'bad' : '';
  return `<p class="small ${cls}">Omega-3 (EPA+DHA) today: <strong>${fmt(t.epaDha)} mg</strong> · Balance IT's recipes include about ${fmt(C.round(aim, -1))} mg/day for this much home-cooked food · safe upper limit about ${fmt(C.round(sul, -2))} mg/day (NRC). Kibble adds a little more that isn't counted.</p>`;
}

function addonSettingsHTML(s) {
  const g = C.addonInfo('grizzly', s), dq = C.addonInfo('dasuquin', s), br = C.addonInfo('broth', s), a = s.addons || {};
  const num2 = (name, v, step = 'any') => `<input type="number" inputmode="decimal" min="0" step="${step}" name="${name}" value="${esc(v ?? '')}">`;
  return `<section class="card">
    <h2>Add-ons: oil, broth & mixer</h2>
    <p class="small muted">Feed pre-fills these at each meal, and their calories come out of the daily meal budget.</p>
    <h3>${esc(g.name)}</h3>
    <div class="grid3">
      <div class="field"><label>Pumps at breakfast</label>${num2('ad-grizzly-breakfast', a.grizzly?.breakfast, '0.5')}</div>
      <div class="field"><label>Pumps at dinner</label>${num2('ad-grizzly-dinner', a.grizzly?.dinner, '0.5')}</div>
      <div class="field"><label>Teaspoons per pump</label>${num2('ad-grizzly-tpp', a.grizzly?.tspPerPump ?? 0.7, '0.05')}</div>
    </div>
    <p class="small muted">Label: 37 kcal and 815 mg EPA+DHA per teaspoon. One pump stroke is about 0.7 tsp (label), so 1 pump ≈ <strong>${fmt(g.kcal, 1)} kcal</strong> and ${fmt(g.epaDha)} mg EPA+DHA. Label dose for 51–75 lb: 2 pumps a day.</p>
    <h3>Bone broth topper</h3>
    <div class="grid3">
      <div class="field"><label>Broth</label><select name="ad-broth-product">${Object.entries(BROTHS).filter(([k]) => k !== 'water').map(([k, b]) => `<option value="${k}" ${(a.broth?.product || 'brutus_chicken') === k ? 'selected' : ''}>${esc(b.short)}</option>`).join('')}</select></div>
      <div class="field"><label>Cups at breakfast</label>${num2('ad-broth-breakfast', a.broth?.breakfast, '0.25')}</div>
      <div class="field"><label>Cups at dinner</label>${num2('ad-broth-dinner', a.broth?.dinner, '0.25')}</div>
    </div>
    <p class="small muted">${esc(br.brothName)}: about <strong>${fmt(br.kcal, 1)} kcal per cup</strong>${C.brothPerCup(a.broth?.product).src ? `. ${esc(C.brothPerCup(a.broth?.product).src)}` : ''} Poured over the food; it isn't part of the Balance IT recipe. Only use broths made for dogs: broths for people usually contain onion or garlic.</p>
    <p class="small muted">${esc(dq.short)} is logged as a snack (quick-pick below). Its calories aren't on the bag, so ${fmt(dq.kcal || 25)} kcal per chew is an estimate; Nutramax (1-888-886-6442) can confirm.</p>
    <h3>Mixer / topper</h3>
    <div class="grid2">
      <div class="field"><label>Name</label><input name="mixerName" value="${esc(s.mixerName)}"></div>
      <div class="field"><label>kcal per kg <span class="muted small">(on the bag)</span></label>${num2('mixerKcalPerKg', s.mixerKcalPerKg)}</div>
    </div>
    <p class="small muted">Raw Dynamic duck: 4,959 kcal/kg (about 5 kcal per gram). It's complete & balanced, so it needs no Balance IT.</p>
  </section>`;
}

// ---------- TODAY ----------
VIEWS.today = () => {
  const s = S.settings, p = plan(), today = C.todayStr();
  const t = dayTotals(today);
  const left = s.dailyKcalTarget - t.total;
  const todays = mealsOn(today);
  const next = nextMealType();
  const lastStool = stools().find(h => h.day === today);
  const lastW = S.weights[0];
  const mealRow = mt => {
    const m = todays.find(x => x.data.mealType === mt), r = planFor(today, mt);
    const sub = m ? `✓ ${fmt(m.data.totalKcal)} kcal · ${fmt(m.data.supplement, 2)} g Balance IT`
      : r ? `Planned: ${esc(r.data.title)}` : `${fmt(p.perMeal.home)} kcal home-cooked + ${kibFmt(kibDefaultG())} kibble`;
    const btn = m ? '' : `<button class="btn ${mt === next ? 'primary' : ''}" data-action="${r ? 'plan-feed' : 'start-meal'}" ${r ? `data-id="${r.id}"` : `data-v="${mt}"`}>Feed</button>`;
    return `<div class="meal-row${m ? ' done' : ''}"><div><strong>${mt}</strong><div class="small muted">${sub}</div></div>${btn}</div>`;
  };
  return `
  ${healthAlerts()}
  <section class="card">
    <div class="card-head"><h2>${esc(s.petName)} · ${dayLabel(today)}</h2></div>
    <div class="grid3">
      <div class="stat big hl"><div class="v">${fmt(t.total)}</div><div class="l">kcal eaten</div></div>
      <div class="stat big"><div class="v">${fmt(Math.abs(left))}</div><div class="l">${left >= 0 ? 'kcal left' : 'kcal over'} of ${fmt(s.dailyKcalTarget)}</div></div>
      <div class="stat big"><div class="v">${fmt(t.supplement, 1)}<small>g</small></div><div class="l">Balance IT</div></div>
    </div>
    ${calorieBar(t, s.dailyKcalTarget)}
    <div class="meals">${MAIN_MEALS.map(mealRow).join('')}</div>
    <button class="btn block" data-action="start-meal" data-v="Snack">+ Snack or treat</button>
    ${more('Daily targets', `<div class="grid3">
        <div class="stat"><div class="v">${fmt(p.perMeal.home)}</div><div class="l">kcal home-cooked per meal</div></div>
        <div class="stat"><div class="v">${kibFmt(p.perMeal.kibbleGrams)}</div><div class="l">kibble per meal (${fmt(p.perMeal.kibble)} kcal)</div></div>
        <div class="stat"><div class="v">${fmt(s.treatKcalAllowance - t.snack)}</div><div class="l">snack kcal left today</div></div>
      </div>
      ${addonsSummaryHTML(p)}${omegaHTML(t, p)}
      <p class="small"><a href="#settings">Change in Settings</a></p>`)}
  </section>

  ${todays.length ? `<section class="card"><h3>Today's log</h3>${mealListHTML(todays)}</section>` : ''}

  <section class="card">
    <div class="meal-row"><div><strong>Health</strong><div class="small muted">${lastStool ? `Stool today: ${esc(stoolSummary(lastStool))}` : 'No stool logged today'} · ${lastW ? `${fmt(lastW.data.kg, 2)} kg on ${dayLabel(lastW.day)}` : 'no weight yet'}</div></div>
      <button class="btn" data-action="go" data-tab="health">Log</button></div>
  </section>`;
};

function stoolSummary(h) {
  const d = h.data, score = d.score ?? d.stool;
  const parts = [score ? `score ${score} (${(STOOL_SCORES.find(s => s[0] === Number(score)) || [, ''])[1]})` : 'score not sure'];
  if (d.color && d.color !== 'brown') parts.push(optLabel(STOOL_OPTIONS.color, d.color).toLowerCase());
  if (d.mucus && d.mucus !== 'none') parts.push('mucus');
  if (d.blood && d.blood !== 'none') parts.push('blood');
  return parts.join(', ');
}

// ---------- FEED ----------
function initFeed(mealType, fromPlan) {
  const mt = mealType || nextMealType();
  // Pre-fill the home-cooked food from the meal plan when there is one for this meal today.
  const pr = fromPlan || (mt !== 'Snack' && !loggedToday(mt) ? planFor(C.todayStr(), mt) : null);
  const items = pr ? (pr.data.items || []).map(i => ({ key: i.key, grams: i.grams })) : [];
  S.feed = {
    mealType: mt,
    time: localDT(),
    source: pr ? 'plan' : 'mix',
    planId: pr?.id || null,
    planDay: pr?.day || null,
    batchId: pr?.data.batchId || '',
    items: items.length ? items : [{ key: '', grams: '' }],
    templateId: pr?.data.templateId || null,
    kibble: kibToUnit(kibDefaultG()), // the usual routine (Settings), not the plan
    mixer: 0,
    addons: C.addonDefaults(S.settings, mt),
    snacks: [{ desc: '', kcal: '' }],
    notes: pr?.data.notes || '',
    showExtras: false, label: '',
  };
}

// Open Feed pre-filled with a logged meal, to change it. Saving updates the same entry.
function feedFromMeal(m) {
  const d = m.data, snack = d.mealType === 'Snack';
  initFeed(snack ? 'Snack' : d.mealType);
  const f = S.feed;
  Object.assign(f, {
    editId: m.id, editBy: d.by || null, editDay: m.day,
    time: d.time ? localDT(new Date(d.time)) : f.time, notes: d.notes || '',
    source: 'edit', label: '', planId: d.planId || null, planDay: null,
  });
  if (snack) {
    const rows = (d.snacks || []).map(x => (x.fruit && FRUITS[x.fruit] ? fruitRow(x.fruit, x.grams) : { desc: x.desc || '', kcal: x.kcal ?? '' }));
    if (num(d.treatKcal) > 0) rows.push({ desc: (d.treats || []).filter(t => t.qty > 0).map(t => `${t.qty}× ${t.name}`).join(', ') || 'Treats', kcal: C.round(num(d.treatKcal), 1) });
    f.snacks = rows.length ? rows : [{ desc: '', kcal: '' }];
  } else {
    f.items = (d.items || []).map(([key, grams]) => ({ key, grams }));
    if (!f.items.length) f.items = [{ key: '', grams: '' }];
    Object.assign(f, {
      templateId: d.templateId || null, batchId: d.batchId || '',
      kibble: kibToUnit(kibGramsOf(d)), mixer: num(d.mixerGrams) || 0,
      addons: { ...Object.fromEntries(C.ADDON_KEYS.map(k => [k, 0])), ...addonQtyOf(d) },
    });
  }
}

// Open Feed with a recipe's ingredients for the next meal.
function feedWith(items, templateId, label) {
  const nm = nextMealType();
  initFeed(nm === 'Snack' ? (new Date().getHours() < 15 ? 'Breakfast' : 'Dinner') : nm);
  Object.assign(S.feed, { items, templateId: templateId || null, batchId: '', source: 'recipe', planId: null, planDay: null, label, notes: '' });
  go('feed');
}

// ---- Snack lookup (by name or label photo) ----
const lookupState = () => (S.lookup ||= { q: '' });
function lookupHTML() {
  const L = lookupState();
  return `<div class="field"><label for="lk-q">Brand and product</label><input id="lk-q" name="q" value="${esc(L.q)}" placeholder="e.g. Zuke's Mini Naturals chicken" data-live="lookup" autocomplete="off"></div>
    <div class="btn-row"><button class="btn small primary" data-action="lookup-name"${L.busy ? ' disabled' : ''}>Look up by name</button></div>
    ${lookupPhotosHTML(L)}
    ${L.busy ? `<div class="alert info small">${esc(L.busy)}</div>` : ''}
    ${L.error ? `<div class="alert warn small">${esc(L.error)}</div>` : ''}
    ${L.result ? lookupResultHTML(L) + lookupSaveHTML(L) : ''}`;
}
// Label photos: take or pick several (front + back + close-up), then read them together.
const MAX_LOOKUP_PHOTOS = 4;
function lookupPhotosHTML(L) {
  const photos = L.photos || [], full = photos.length >= MAX_LOOKUP_PHOTOS, off = L.busy ? ' disabled' : '';
  const pick = (label, attrs) => `<label class="btn small${L.busy || full ? ' disabled' : ''}">${label}<input type="file" accept="image/*" ${attrs} data-action-change="lookup-photo" hidden${L.busy || full ? ' disabled' : ''}></label>`;
  return `<div class="lk-photos">
    <div class="small"><strong>Or read the label from photos</strong> <span class="muted">(up to ${MAX_LOOKUP_PHOTOS})</span></div>
    <p class="small muted">Photograph the back of the bag where "Calorie content", "Guaranteed analysis" and the ingredients are printed. Add the front too if the name is only there, and a close-up if the print is small.</p>
    ${photos.length ? `<div class="lk-thumbs">${photos.map((ph, i) => `<div class="lk-thumb"><img src="${esc(ph.url)}" alt="Label photo ${i + 1}"><button class="icon-btn" data-action="lookup-photo-del" data-i="${i}" aria-label="Remove photo ${i + 1}"${off}>✕</button></div>`).join('')}</div>` : ''}
    <div class="btn-row">
      ${pick('📷 Take photo', 'capture="environment"')}
      ${pick('🖼️ Choose photos', 'multiple')}
    </div>
    ${photos.length ? `<button class="btn primary block" data-action="lookup-photos-read"${off}>Read ${photos.length === 1 ? 'this photo' : `these ${photos.length} photos`}</button>` : ''}
  </div>
  <p class="small muted">Always check the result against the bag before saving.</p>`;
}
const lookupReset = () => { for (const ph of S.lookup?.photos || []) URL.revokeObjectURL(ph.url); S.lookup = { q: '' }; };
const pctCell = v => (v == null ? '-' : `${fmt(v, 1)}%`);
function lookupResultHTML(L) {
  const r = L.result;
  if (!r.found) return `<div class="alert warn small">Couldn't find the calories for this one.${r.notes ? ' ' + esc(r.notes) : ''} Add a photo of the back of the bag above and read again, or type the kcal from the bag below.</div>`;
  const url = /^https?:\/\//i.test(r.source_url || '') ? r.source_url : '';
  const piece = r.piece_label || 'piece';
  const needGrams = r.kcal_per_piece == null && r.kcal_per_kg > 0;
  return `<div class="lookup-res">
    ${r.contains_blueberry || ALLERGY.test(r.ingredients || '') ? '<div class="alert bad">Contains blueberry: Chibii is allergic to blueberries.</div>' : ''}
    <div><strong>${esc([r.brand, r.product_name].filter(Boolean).join(' · '))}</strong></div>
    <table class="small">
      <tr><td>Calories per ${esc(piece)}</td><td class="r"><strong>${r.kcal_per_piece == null ? 'not found' : fmt(r.kcal_per_piece, 1) + ' kcal'}</strong></td></tr>
      <tr><td>Calories per kg</td><td class="r">${r.kcal_per_kg == null ? '-' : fmt(r.kcal_per_kg) + ' kcal'}</td></tr>
      ${r.piece_weight_g != null ? `<tr><td>Weight per ${esc(piece)}</td><td class="r">${gr(r.piece_weight_g)} g</td></tr>` : ''}
      <tr><td>Protein (min)</td><td class="r">${pctCell(r.protein_min_pct)}</td></tr>
      <tr><td>Fat (min)</td><td class="r">${pctCell(r.fat_min_pct)}</td></tr>
      <tr><td>Fiber (max)</td><td class="r">${pctCell(r.fiber_max_pct)}</td></tr>
      <tr><td>Moisture (max)</td><td class="r">${pctCell(r.moisture_max_pct)}</td></tr>
    </table>
    ${r.ingredients ? more('Ingredients', `<p class="small">${esc(r.ingredients)}</p>`) : ''}
    <p class="small muted">From ${esc(r.source)}${url ? ` (<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">link</a>)` : ''} · ${esc(r.confidence)} confidence.${r.notes ? ' ' + esc(r.notes) : ''}</p>
    ${needGrams ? `<p class="small">No per-${esc(piece)} calories found. Weigh one ${esc(piece)} and enter its grams: ${fmt(r.kcal_per_kg / 1000, 2)} kcal per gram.</p>
      <div class="field"><label for="lk-g">Grams per ${esc(piece)}</label><input id="lk-g" name="grams" type="number" inputmode="decimal" step="any" min="0" value="${esc(L.grams)}" data-live="lookup"></div>` : ''}
  </div>`;
}
// Name + kcal fields and the add buttons (also shown when the lookup found nothing, for typing from the bag).
function lookupSaveHTML(L) {
  const piece = L.result?.piece_label || 'piece';
  return `<div class="grid2">
      <div class="field"><label for="lk-name">Name</label><input id="lk-name" name="name" value="${esc(L.name)}" data-live="lookup"></div>
      <div class="field"><label for="lk-kcal">kcal per ${esc(piece)}</label><input id="lk-kcal" name="kcal" type="number" inputmode="decimal" step="any" min="0" value="${esc(L.kcal)}" data-live="lookup"></div>
    </div>
    <div class="btn-row"><button class="btn small primary" data-action="lookup-use" data-save="1">Add &amp; save as quick-pick</button><button class="btn small" data-action="lookup-use">Add once</button></div>`;
}
function lookupSetResult(r) {
  const L = lookupState();
  L.result = r;
  const brand = (r.brand || '').trim(), prod = (r.product_name || '').trim();
  L.name = r.found ? (prod.toLowerCase().startsWith(brand.toLowerCase()) ? prod : [brand, prod].filter(Boolean).join(' ')) : (L.q || '');
  L.grams = r.piece_weight_g ?? '';
  L.kcal = r.kcal_per_piece ?? (r.kcal_per_kg > 0 && r.piece_weight_g > 0 ? C.round(r.kcal_per_kg * r.piece_weight_g / 1000, 1) : '');
}
async function lookupRun(payload) {
  const L = lookupState();
  Object.assign(L, { busy: payload.mode === 'photo' ? `Reading ${payload.images.length > 1 ? `${payload.images.length} photos` : 'the label'}… (about 10–40 seconds)` : 'Searching the web… (about 15–60 seconds)', error: null, result: null });
  render();
  try { lookupSetResult(await store.lookupSnack(payload)); }
  catch (e) { L.error = e.message || String(e); }
  finally { L.busy = null; if (S.tab === 'feed') render(); }
}
const blobToBase64 = blob => new Promise((res, rej) => {
  const fr = new FileReader();
  fr.onload = () => res(String(fr.result).split(',')[1] || '');
  fr.onerror = rej;
  fr.readAsDataURL(blob);
});

function fruitPickerHTML(s) {
  const btns = Object.entries(FRUITS).map(([k, fr]) =>
    `<button data-action="snack-fruit" data-k="${k}">${esc(fr.name)} <span class="muted">${fr.g} g · ${fmt(C.round(fr.g * fr.kcal100 / 100, 1), 0)} kcal</span></button>`).join('');
  return `<p class="small muted">Tap to add a portion (tap again for more). Change the grams in the row below if you weigh it.</p>
    <div class="seg fruit-pick">${btns}</div>
    ${more('About fruit', `<p class="small muted">Fruit calories are from USDA FoodData Central (raw fruit, per 100 g); weigh the fruit for the most accurate count. The suggested portions keep fruit a small part of the ${fmt(s.treatKcalAllowance)} kcal snack budget. New fruit: start with a little and watch the stool.</p><p class="small muted"><strong>Not listed on purpose:</strong> blueberries (Chibii is allergic) and cranberries (same plant family, so ask the vet first). <strong>Never give:</strong> grapes, raisins or currants (toxic), cherries, or fruit pits, seeds and cores.</p>`)}`;
}
function fruitRowHTML(x, i) {
  const fr = FRUITS[x.fruit];
  return `<div class="snack-row">
        <div><strong>${esc(fr.name)}</strong> <span class="muted small" id="snack-kcal-${i}">${fmt(num(x.kcal), 1)} kcal</span><div class="small muted">${esc(fr.g + ' g ≈ ' + fr.serving)} · ${esc(fr.prep)}</div></div>
        <div class="inline"><input name="grams" type="number" inputmode="decimal" step="any" min="0" value="${esc(x.grams)}" data-live="snack" data-idx="${i}" aria-label="${esc(fr.name)} grams"><span class="unit">g</span></div>
        <button class="icon-btn" data-action="snack-del" data-idx="${i}" aria-label="Remove">✕</button>
      </div>`;
}
const fruitRow = (key, grams) => {
  const fr = FRUITS[key], g = num(grams);
  return { fruit: key, grams, desc: `${fr.name} (${gr(g)} g)`, kcal: C.round(g * fr.kcal100 / 100, 1) };
};

function feedCalc() {
  const f = S.feed, s = S.settings;
  if (f.mealType === 'Snack') {
    const snacks = f.snacks.filter(x => (x.fruit ? num(x.grams) > 0 : x.desc.trim() || num(x.kcal) > 0))
      .map(x => ({ desc: x.desc.trim() || 'Snack', kcal: num(x.kcal), ...(x.fruit ? { fruit: x.fruit, grams: num(x.grams) } : {}) }));
    const snackKcal = snacks.reduce((a, x) => a + x.kcal, 0);
    return { snack: true, snacks, snackKcal, total: snackKcal, home: 0, supp: 0, kibbleKcal: 0 };
  }
  const e = evalDraft(f);
  const home = e.kcal, supp = e.supplement;
  const batch = batchById(f.batchId);
  const portion = batch && batch.data.kcalPerGram && home > 0 ? home / batch.data.kcalPerGram : e.rows.reduce((a, [, g]) => a + g, 0);
  const title = mixTitleOf(e, f);
  const proteins = proteinsOf(e.rows);
  const rateSource = home > 0 ? e.rateSource : null, status = home > 0 ? e.status : 'ok';
  const kibbleKcal = kibFromUnit(f.kibble) * kibPerG();
  const mixerKcal = num(f.mixer) * mixerPerG();
  const ad = C.addonTotals(f.addons, S.settings);
  const epaDha = ad.epaDha + num(e.epaDha);
  return { snack: false, home, supp, e, batch, portion, title, proteins, rateSource, status, kibbleKcal, mixerKcal, addonKcal: ad.kcal, epaDha, total: home + kibbleKcal + mixerKcal + ad.kcal };
}

function feedCalcHTML() {
  const f = S.feed, s = S.settings, c = feedCalc(), p = plan();
  const day = (f.time || '').slice(0, 10) || C.todayStr();
  const before = dayTotals(day, f.editId);
  const after = before.total + c.total;
  if (c.snack) {
    const allergy = c.snacks.some(x => ALLERGY.test(x.desc)) ? '<div class="alert bad">Contains blueberry: Chibii is allergic to blueberries.</div>' : '';
    const snackLeft = s.treatKcalAllowance - before.snack - c.snackKcal;
    return `${allergy}
      <table><tr><th>Snack total</th><th class="r">${fmt(c.snackKcal)} kcal</th></tr></table>
      <p class="small muted" style="margin-top:.5rem">Snack budget left today: <strong>${fmt(snackLeft)}</strong> of ${fmt(s.treatKcalAllowance)} kcal · day total after this: <strong>${fmt(after)}</strong> of ${fmt(s.dailyKcalTarget)} kcal</p>
      ${snackLeft < 0 ? '<div class="alert warn small">Over the snack budget. Consider trimming the next meal a little.</div>' : ''}`;
  }
  const mealTarget = p.perMeal.home + p.perMeal.kibble + C.addonTotals(C.addonDefaults(s, f.mealType), s).kcal;
  const parts = [`home-cooked ${fmt(c.home)}`, `kibble ${fmt(c.kibbleKcal)}`, c.mixerKcal > 0 ? `${esc(mixerShort())} ${fmt(c.mixerKcal)}` : '', c.addonKcal > 0 ? `add-ons ${fmt(c.addonKcal)}` : ''].filter(Boolean).join(' · ');
  return `
    ${batchHintHTML(f, c.home)}${mixStatusHTML(c.e, 'feed')}${scaleHintHTML(c.e, p.perMeal.home, 'feed')}
    <div class="supp"><div><div class="l">${esc(productLabel())}${c.rateSource === 'estimate' ? ' (estimate)' : ''}</div><div class="small">mix in after warming</div></div><div class="v">${fmt(c.supp, 2)} g</div></div>
    <p class="small">This meal <strong>${fmt(c.total)} kcal</strong> (${parts}) · target ${fmt(mealTarget)}</p>
    <p class="small muted">Day total after this meal: <strong>${fmt(after)}</strong> of ${fmt(s.dailyKcalTarget)} kcal</p>
    ${c.mixerKcal > 0 ? `<p class="small">With ${gr(num(f.mixer))} g ${esc(mixerShort())}, about <strong>${kibFmt(Math.max(0, p.perMeal.kibble - c.mixerKcal) / kibPerG())}</strong> kibble keeps this meal on target.</p>` : ''}`;
}

VIEWS.feed = () => {
  if (!S.feed) initFeed();
  const f = S.feed, s = S.settings, p = plan();
  const head = `
  <section class="card">
    <div class="card-head"><h2>${f.editId ? 'Edit meal' : 'Feed'}</h2><button class="btn small" data-action="feed-cancel">Cancel</button></div>
    ${f.editId ? `<p class="small muted">Changing the ${esc(f.mealType.toLowerCase())} logged ${dayLabel(f.editDay)}. Saving replaces it.</p>` : ''}
    <div class="seg">${['Breakfast', 'Dinner', 'Snack'].map(m => `<button data-action="feed-meal" data-v="${m}" aria-pressed="${f.mealType === m}">${m}</button>`).join('')}</div>
  </section>`;
  const timeField = `<div class="field"><label for="f-time">Time</label><input id="f-time" type="datetime-local" name="time" value="${esc(f.time)}" data-live="feed"></div>`;
  const notesField = `<div class="field"><label for="f-notes">Notes</label><input id="f-notes" name="notes" value="${esc(f.notes)}" data-live="feed" placeholder="optional"></div>`;

  if (f.mealType === 'Snack') {
    return `${head}
    <section class="card">
      <h3>Snacks & extras</h3>
      ${(s.treats || []).length ? `<div class="seg" style="margin-bottom:.75rem">${s.treats.map((t, i) => `<button data-action="snack-pick" data-i="${i}">+ ${esc(t.name)} <span class="muted">${fmt(t.kcal, Number.isInteger(num(t.kcal)) ? 0 : 1)}</span></button>`).join('')}</div>` : ''}
      ${more('🍎 Add fruit', fruitPickerHTML(s), { key: 'snack-fruit' })}
      ${more('🔍 Look up a new snack', lookupHTML(), { key: 'snack-lookup', open: !!(S.lookup?.busy || S.lookup?.result || S.lookup?.error || S.lookup?.photos?.length) })}
      ${f.snacks.map((x, i) => x.fruit ? fruitRowHTML(x, i) : `<div class="snack-row">
        <input name="desc" value="${esc(x.desc)}" placeholder="What (e.g. piece of apple)" data-live="snack" data-idx="${i}" aria-label="Snack description">
        <div class="inline"><input name="kcal" type="number" inputmode="decimal" step="any" min="0" value="${esc(x.kcal)}" placeholder="est. kcal" data-live="snack" data-idx="${i}" aria-label="Estimated kcal"><span class="unit">kcal</span></div>
        <button class="icon-btn" data-action="snack-del" data-idx="${i}" aria-label="Remove">✕</button>
      </div>`).join('')}
      <div class="btn-row"><button class="btn small" data-action="snack-add">+ Add another</button></div>
      ${more('Time, notes & calorie tips', `${timeField}${notesField}<p class="small muted">Check the pack for kcal per piece. Rough guide: a 1 cm cube of cooked chicken is ~2 kcal. Quick-picks are set in Settings.</p>`)}
    </section>
    <section class="card" id="feed-calc">${feedCalcHTML()}</section>
    <button class="btn primary block" data-action="feed-save">${f.editId ? 'Save changes' : 'Save snack'}</button>`;
  }

  const addonQty = Object.fromEntries(FEED_ADDONS.map(k => [k, f.addons?.[k]]));
  const summary = [
    `Kibble <strong>${kibFmt(kibFromUnit(f.kibble))}</strong>`,
    `${esc(mixerShort())} <strong>${gr(num(f.mixer))} g</strong>`,
    addonList(addonQty) ? `<strong>${esc(addonList(addonQty))}</strong>` : 'no add-ons',
    timeOf(f.time),
  ].join(' · ');
  const extras = `<div class="grid2">
      <div class="field"><label for="f-kib">Kibble</label><div class="inline"><input id="f-kib" type="number" inputmode="decimal" step="${kibStep()}" min="0" name="kibble" value="${esc(f.kibble)}" data-live="feed"><span class="unit">${kibUnit()}</span></div></div>
      <div class="field"><label for="f-mix">${esc(mixerShort())}</label><div class="inline"><input id="f-mix" type="number" inputmode="decimal" step="1" min="0" name="mixer" value="${esc(f.mixer)}" data-live="feed"><span class="unit">g</span></div></div>
      ${FEED_ADDONS.map(k => { const a = C.addonInfo(k, s); return `<div class="field"><label for="f-ad-${k}">${esc(a.short)}</label><div class="inline"><input id="f-ad-${k}" type="number" inputmode="decimal" step="${a.step}" min="0" value="${esc(f.addons?.[k] ?? '')}" data-live="addon" data-k="${k}"><span class="unit">${a.units}</span></div></div>`; }).join('')}
      ${timeField}
    </div>
    ${notesField}
    <p class="small muted">Usual amounts come from <a href="#settings">Settings</a>. ${esc(mixerShort())} is complete & balanced (no Balance IT needed), about ${fmt(mixerPerG() * 10)} kcal per 10 g.</p>`;

  return `${head}
  <section class="card">
    <div class="card-head"><h3>Home-cooked</h3>${f.source !== 'plan' && planFor(C.todayStr(), f.mealType) ? `<a href="#" class="small" data-action="feed-from-plan">Use today's plan</a>` : ''}</div>
    ${f.source === 'plan' ? `<p class="small muted">From the meal plan${f.planDay && f.planDay !== C.todayStr() ? ` for ${dayLabel(f.planDay)}` : ''}. Change anything to match what he ate.</p>`
      : f.source === 'recipe' ? `<p class="small muted">From ${esc(f.label)}. Change anything to match what he ate.</p>` : ''}
    ${f.source === 'edit' && f.items.some(i => i.key) ? '<p class="small muted">As logged. Change anything to match what he ate; the Balance IT amount updates.</p>' : ''}
    ${mixEditorHTML('feed', f, p.perMeal.home)}
  </section>

  <section class="card">
    <div class="card-head"><h3>Kibble, mixer & add-ons</h3><button class="btn small" data-action="feed-extras">${f.showExtras ? 'Done' : 'Edit'}</button></div>
    ${f.showExtras ? extras : `<p class="small" style="margin:0">${summary}${f.notes ? ` · <span class="muted">${esc(f.notes)}</span>` : ''}</p>`}
  </section>

  <section class="card" id="feed-calc">${feedCalcHTML()}</section>
  <button class="btn primary block" data-action="feed-save">${f.editId ? 'Save changes' : `Save ${esc(f.mealType.toLowerCase())}`}</button>`;
};

// ---------- COOK ----------
function initCook(recipeId, days) {
  const d = days || S.cook?.days || 2;
  const recipe = recipeId ? recipeById(recipeId) : null;
  S.cook = {
    days: d,
    items: recipe ? newMixItems(recipe, plan().home * d) : [{ key: '', grams: '' }],
    templateId: recipe?.id || null,
    mixWeight: '', notes: '',
  };
}

function cookCalc() {
  const k = S.cook, p = plan();
  const e = evalDraft(k);
  const sumGrams = e.rows.reduce((a, [, g]) => a + g, 0);
  const mixGrams = num(k.mixWeight) || sumGrams;
  const kcalPerGram = mixGrams > 0 ? e.kcal / mixGrams : 0;
  return { e, sumGrams, mixGrams, kcalPerGram, meals: e.kcal / p.perMeal.home, portion: kcalPerGram ? p.perMeal.home / kcalPerGram : 0 };
}

function cookCalcHTML() {
  const c = cookCalc(), p = plan(), e = c.e;
  if (e.kcal <= 0) return mixStatusHTML(e, 'cook');
  return `
    ${mixStatusHTML(e, 'cook')}
    <div class="grid2">
      <div class="stat"><div class="v">${fmt(e.kcal)}</div><div class="l">kcal in batch</div></div>
      <div class="stat"><div class="v">${fmt(c.meals, 1)}</div><div class="l">meals at ${fmt(p.perMeal.home)} kcal</div></div>
      <div class="stat hl"><div class="v">${gr(c.portion)} g</div><div class="l">batch per meal</div></div>
      <div class="stat hl"><div class="v">${fmt(e.rate * p.perMeal.home, 2)} g</div><div class="l">${esc(productLabel())} per meal${e.rateSource === 'estimate' ? ' (est.)' : ''}</div></div>
    </div>
    <p class="small muted" style="margin-top:.5rem">Batch: ${gr(c.mixGrams)} g · ${fmt(c.kcalPerGram * 100)} kcal per 100 g · ${esc(productLabel())} for the whole batch ${fmt(e.supplement, 2)} g (add per meal, not to the batch).</p>`;
}

VIEWS.cook = () => {
  if (!S.cook) initCook();
  const k = S.cook, p = plan();
  const batches = activeBatches();
  return `
  ${recipeTabs('cook')}
  ${batches.length ? `<section class="card"><h3>Batches in the fridge</h3>
    <ul class="list">${batches.map(b => {
      const d = b.data, rem = num(d.mixGrams) - servedFromBatch(b.id);
      const main = `<strong>${esc(d.title || d.recipeTitle)}</strong> <span class="muted small">${dayLabel(b.day)}${d.by ? ' · ' + esc(who(d.by)) : ''}</span>
        <div class="small">${gr(Math.max(0, rem))} g left of ${gr(d.mixGrams)} g · ${fmt(d.kcalPerGram * 100)} kcal/100 g · ${fmt(d.rate * d.kcalPerGram * 100, 2)} g Balance IT per 100 g${d.rateSource === 'estimate' ? ' (est.)' : ''}</div>
        ${d.evalStatus && d.evalStatus !== 'ok' ? `<div class="small" style="color:var(--warn)">Saved with warnings</div>` : ''}`;
      return itemRow(b.id, main, '', `<button class="btn small" data-action="batch-done" data-id="${b.id}">Finished</button><button class="btn small danger" data-action="del" data-id="${b.id}" data-what="batch">Delete</button>`);
    }).join('')}</ul></section>` : ''}

  <section class="card">
    <div class="card-head"><h2>Cook a batch</h2><button class="btn small" data-action="cook-reset">Clear</button></div>
    <label>Days of home-cooked food <span class="muted small">(${fmt(p.home)} kcal/day)</span></label>
    <div class="seg" style="margin-bottom:.75rem">${[1, 2, 3, 4, 5, 7].map(d => `<button data-action="cook-days" data-v="${d}" aria-pressed="${k.days === d}">${d}</button>`).join('')}</div>
    ${mixEditorHTML('cook', k, p.home * k.days)}
    ${more('Weigh the whole mixed batch (optional)', `<input id="c-mix" type="number" inputmode="decimal" name="mixWeight" value="${esc(k.mixWeight)}" data-live="cook" placeholder="defaults to the sum of the ingredients" aria-label="Whole batch weight in grams">`)}
  </section>

  <section class="card" id="cook-calc">${cookCalcHTML()}</section>

  <section class="card soft">${more('How to cook', `<ol class="small" style="padding-left:1.1rem;margin:.25rem 0">
      <li>Boil/simmer the protein (no seasoning) to 74 °C / 165 °F inside. Discard cooking fat and drippings.</li>
      <li>Cook rice/starch in plain water. Boil or steam veggies soft and chop small.</li>
      <li>Weigh each item cooked, enter the grams above, then mix everything with the measured oil.</li>
      <li>Fridge up to 3 days; freeze the rest in meal portions.</li>
      <li><strong>Don't</strong> add ${esc(productLabel())} to the batch. ${S.settings.supplementProduct === 'canine' ? 'Balance IT Canine must not be heated.' : ''} Add it to each bowl after warming.</li>
    </ol>`)}</section>
  <button class="btn primary block" data-action="cook-save">Save batch</button>`;
};

// ---------- MEAL PLAN ----------
function openPlanEditor(day, mt) {
  const r = planFor(day, mt);
  if (r) {
    const d = r.data;
    S.planEdit = { id: r.id, day, mealType: mt, items: (d.items || []).map(i => ({ ...i })), templateId: d.templateId || null, batchId: d.batchId || '', notes: d.notes || '', fill: false };
  } else {
    // Start from the most recent earlier plan for the same meal, if any.
    const prev = S.plans.filter(p => p.data.mealType === mt && p.day < day).sort((a, b) => b.day.localeCompare(a.day))[0];
    const d = prev?.data;
    S.planEdit = {
      day, mealType: mt,
      items: d && d.items?.length ? d.items.map(i => ({ ...i })) : [{ key: '', grams: '' }],
      templateId: d?.templateId || null, batchId: d?.batchId || '',
      notes: '', fill: false, copiedFrom: prev?.day || null,
    };
  }
  S.planScroll = true;
}

function planCalcHTML() {
  const ed = S.planEdit, e = evalDraft(ed), p = plan();
  return `${batchHintHTML(ed, e.kcal)}${mixStatusHTML(e, 'plan')}${scaleHintHTML(e, p.perMeal.home, 'plan')}
    <div class="supp"><div><div class="l">${esc(productLabel())}${e.rateSource === 'estimate' && e.kcal > 0 ? ' (estimate)' : ''}</div><div class="small">${fmt(e.kcal)} kcal home-cooked (target ${fmt(p.perMeal.home)})</div></div><div class="v">${fmt(e.supplement, 2)} g</div></div>`;
}

function planEditorHTML() {
  const ed = S.planEdit, p = plan();
  return `<div class="plan-edit">
    <div class="card-head"><h3>${esc(ed.mealType)} · ${dayLabel(ed.day)}</h3><button class="btn small" data-action="plan-cancel">Close</button></div>
    ${ed.copiedFrom ? `<p class="small muted">Copied from ${dayLabel(ed.copiedFrom)}. Change as needed.</p>` : ''}
    ${mixEditorHTML('plan', ed, p.perMeal.home)}
    <div id="plan-calc">${planCalcHTML()}</div>
    <div class="field"><input id="pl-notes" name="notes" value="${esc(ed.notes)}" data-live="plan" placeholder="Notes (optional)" aria-label="Notes"></div>
    <label class="check"><input type="checkbox" name="fill" data-live="plan" ${ed.fill ? 'checked' : ''}> Also use for this week's empty ${esc(ed.mealType.toLowerCase())}s</label>
    <div class="btn-row">
      <button class="btn primary" data-action="plan-save">Save plan</button>
      ${ed.id ? '<button class="btn danger" data-action="plan-del">Remove</button>' : ''}
    </div>
  </div>`;
}

VIEWS.plan = () => {
  const today = C.todayStr(), p = plan();
  if (!S.planStart) S.planStart = today;
  const days = Array.from({ length: 7 }, (_, i) => C.addDays(S.planStart, i));
  const ed = S.planEdit;
  const wd = (d, o) => new Date(d + 'T12:00:00').toLocaleDateString([], o);
  const slot = (day, mt) => {
    const r = planFor(day, mt), logged = mealsOn(day).some(m => m.data.mealType === mt);
    const on = ed && ed.day === day && ed.mealType === mt;
    return `<button class="slot${r ? ' set' : ''}${on ? ' on' : ''}" data-action="plan-open" data-day="${day}" data-mt="${mt}">
      <span class="slot-mt">${mt}${logged ? ' ✓' : ''}</span>
      <span class="slot-t">${r ? esc(r.data.title) : '+ Plan'}</span>
      ${r ? `<span class="slot-s">${fmt(r.data.supplement, 2)} g Balance IT${r.data.status && r.data.status !== 'ok' ? ' · ⚠ check' : ''}</span>` : ''}
    </button>`;
  };
  return `
  <section class="card">
    <div class="card-head"><h2>Meal plan</h2>
      <div class="btn-row" style="margin:0"><button class="btn small" data-action="plan-week" data-d="-7" aria-label="Previous week">‹</button><button class="btn small" data-action="plan-week" data-d="0">Today</button><button class="btn small" data-action="plan-week" data-d="7" aria-label="Next week">›</button></div>
    </div>
    <p class="small muted">Tap a meal to plan it (about ${fmt(p.perMeal.home)} kcal home-cooked each). On the day, <strong>Feed</strong> on Today fills it in.</p>
    <div class="week">${days.map(day => `
      <div class="week-day${day === today ? ' is-today' : ''}">
        <div class="wd"><strong>${day === today ? 'Today' : wd(day, { weekday: 'short' })}</strong><span>${wd(day, { month: 'short', day: 'numeric' })}</span></div>
        <div class="wd-slots">${MAIN_MEALS.map(mt => slot(day, mt)).join('')}</div>
      </div>
      ${ed && ed.day === day ? planEditorHTML() : ''}`).join('')}
    </div>
  </section>`;
};
AFTER.plan = () => {
  if (S.planScroll) { S.planScroll = false; document.querySelector('.plan-edit')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
};

// ---------- RECIPE BUILDER ----------
const recipeTabs = cur => `<div class="seg tabs-seg">${[['recipe', 'Find / build'], ['recipes', 'All recipes'], ['cook', 'Cook a batch']].map(([t, l]) => `<button data-action="go" data-tab="${t}" aria-pressed="${cur === t}">${l}</button>`).join('')}</div>`;
function initBuild() {
  S.build = { mode: 'match', proteins: [], carbs: [], veg: [], oil: 'corn_oil', style: 'lean' };
}
// Per-meal / per-day amounts of a saved Balance IT recipe at Chibii's current portion.
function recipeAmountsHTML(r) {
  const s = S.settings, p = plan();
  const day = C.scaleRecipe(r, p.home, s), meal = C.scaleRecipe(r, p.perMeal.home, s);
  const rows = day.items.map((i, idx) => ({ ...i, m: meal.items[idx].grams })).filter(i => ing(i.key)?.role !== 'fishoil');
  return `<div class="table-wrap"><table>
      <tr><th>Cooked ingredient</th><th class="r">per meal</th><th class="r">per day</th></tr>
      ${rows.map(i => `<tr><td>${esc(ing(i.key)?.short || i.key)}</td><td class="r">${gr(i.m)} g</td><td class="r">${gr(i.grams)} g</td></tr>`).join('')}
      <tr><th>${esc(productLabel())}</th><th class="r">${fmt(meal.supplement, 2)} g</th><th class="r">${fmt(day.supplement, 2)} g</th></tr>
    </table></div>`;
}
// "Match" mode: the saved Balance IT recipes closest to what's on hand.
function matchOutHTML() {
  const b = S.build;
  const keys = [...b.proteins, ...b.carbs, ...b.veg];
  if (!keys.length) return '<p class="muted">Tap the ingredients you have, and the closest Balance IT recipes appear here.</p>';
  const ranked = C.rankRecipes(keys, custom(), S.settings).slice(0, 3);
  const names = ks => ks.map(k => esc(ing(k)?.short || k)).join(', ');
  if (!ranked.length) {
    const prot = b.proteins.map(k => ing(k)?.short || k).join(' + ');
    return `<p>No saved Balance IT recipe uses ${esc(prot)} yet.</p>
      <div class="btn-row"><button class="btn primary" data-action="build-mode" data-v="custom">Make a custom recipe instead</button></div>
      <p class="small muted">Or build it at <a href="https://balance.it/recipes" target="_blank" rel="noopener">balance.it</a> and save it under <em>All Balance IT recipes</em>, so it can be matched next time.</p>`;
  }
  const missing = ranked[0].notIn;
  const tip = missing.length
    ? `<div class="alert info small">No saved Balance IT recipe uses ${names(missing)}. For a recipe with exactly your ingredients:
        <div class="btn-row"><button class="btn small" data-action="build-mode" data-v="custom">Make a custom recipe</button></div></div>`
    : !b.proteins.length ? '<p class="small muted">Add a protein for a closer match.</p>' : '';
  return `<h3>Closest Balance IT recipes</h3>${tip}${ranked.map((m, i) => {
    const r = m.recipe, same = !m.notIn.length && !m.extra.length && !m.swaps.length;
    const notes = [
      m.covered.length ? `<li>✓ Has ${names(m.covered)}</li>` : '',
      ...m.swaps.map(([a, c]) => `<li>Uses ${esc(ing(c)?.short || c)} instead of ${esc(ing(a)?.short || a)}</li>`),
      m.extra.length ? `<li>Also uses ${names(m.extra)}</li>` : '',
      m.notIn.length ? `<li>Doesn't use ${names(m.notIn)}</li>` : '',
    ].filter(Boolean).join('');
    return `<div class="match${i === 0 ? ' best' : ''}">
      <div class="card-head"><strong>${esc(r.title)}</strong><span class="badge ${esc(r.tier)}">${i === 0 ? 'Best match' : esc(TIER_LABEL[r.tier] || r.tier)}</span></div>
      <ul class="small match-notes">${notes}</ul>
      ${same ? '' : `<p class="small muted">Follow the recipe as written for Balance IT's exact amount. Leaving something out or adding something makes it an estimate.</p>`}
      ${more('Amounts', recipeAmountsHTML(r), { key: 'match-' + r.id, open: i === 0 })}
      <div class="btn-row">
        <button class="btn small ${i === 0 ? 'primary' : ''}" data-action="recipe-feed" data-id="${esc(r.id)}">Feed this meal</button>
        <button class="btn small" data-action="cook-this" data-id="${esc(r.id)}">Cook a batch</button>
      </div>
    </div>`;
  }).join('')}`;
}
const BUILD_GROUPS = [['proteins', 'protein', 'Protein', 'pick 1 or 2'], ['carbs', 'carb', 'Starch', 'optional'], ['veg', 'veg', 'Veggies', 'optional'], ['oil', 'oil', 'Oil', 'for essential fat']];
// Per-day amounts for the picked ingredients: a saved Balance IT recipe if one uses exactly these, else the builder.
function buildResult() {
  const b = S.build, p = plan();
  const keys = [...b.proteins, ...b.carbs, ...b.veg, ...(b.oil ? [b.oil] : [])];
  const match = C.matchingRecipe(keys, b.style, custom(), S.settings);
  let dayItems;
  // keep the variant that was picked (e.g. rice cooked in broth) in place of the recipe's plain one
  const picked = k => keys.find(x => x !== k && C.canonKey(x, S.settings) === k) || k;
  if (match) dayItems = applyCookingFat(C.scaleRecipe(match, p.home, S.settings).items.filter(i => ing(i.key)?.role !== 'fishoil').map(i => ({ key: picked(i.key), grams: i.grams })));
  else {
    const r = C.buildRecipe(b, p.home, S.settings);
    if (!r) return null;
    dayItems = r.items.map(([key, grams]) => ({ key, grams }));
  }
  const order = ['protein', 'carb', 'veg', 'oil'];
  dayItems.sort((a, b) => order.indexOf(ing(a.key)?.role) - order.indexOf(ing(b.key)?.role));
  const e = C.evaluateMix(dayItems, S.settings, { templateId: match?.id || null, customRecipes: custom() });
  return { match, dayItems, e };
}

function buildOutHTML() {
  const res = buildResult(), p = plan(), meals = 2;
  if (!res) return '<p class="muted">Pick at least one protein.</p>';
  const { match, dayItems, e } = res;
  const rows = dayItems;
  const names = rows.map(i => ing(i.key)?.short || i.key).join(', ');
  return `
    <div class="card-head"><h3>${esc(match ? match.title : mixTitle(e.rows))}</h3><span class="badge ${match ? 'core' : 'variety'}">${match ? 'Balance IT recipe' : 'Estimate'}</span></div>
    <p class="small muted">${match ? 'You saved this exact recipe from Balance IT, so these are its own amounts.' : `Balanced the way Balance IT balances Chibii's recipes. ${esc(C.BUILD_STYLES[S.build.style].hint)}`}</p>
    <div class="table-wrap"><table>
      <tr><th>Cooked weight</th><th class="r">per meal</th><th class="r">per day</th></tr>
      ${rows.map(i => `<tr><td>${esc(ing(i.key)?.short || i.key)}</td><td class="r">${gr(i.grams / meals)} g</td><td class="r">${gr(i.grams)} g</td></tr>`).join('')}
      <tr><th>${esc(productLabel())}${e.rateSource === 'estimate' ? ' (est.)' : ''}</th><th class="r">${fmt(e.supplement / meals, 2)} g</th><th class="r">${fmt(e.supplement, 2)} g</th></tr>
    </table></div>
    <p class="small muted">${fmt(p.perMeal.home)} kcal per meal, served with ${kibFmt(kibDefaultG())} kibble · protein ${fmt(e.pct.p)}% · fat ${fmt(e.pct.f)}% · carb ${fmt(e.pct.c)}% of calories</p>
    ${e.checks.length ? `<div class="alert ${e.status} small"><ul>${e.checks.map(c => `<li>${esc(c.text)}</li>`).join('')}</ul></div>` : ''}
    <div class="btn-row">
      <button class="btn primary" data-action="build-feed">Feed this meal</button>
      <button class="btn" data-action="build-cook">Cook a batch</button>
    </div>
    ${match ? '' : more('Make it exact with Balance IT', `<ol class="small" style="padding-left:1.1rem;margin:.25rem 0">
        <li>Open the <a href="https://balance.it/recipes" target="_blank" rel="noopener">Balance IT recipe builder</a>: Adult Dog, his current weight, neutered male, then <em>Let Me Pick Ingredients</em>.</li>
        <li>Pick the same ingredients: ${esc(names)}.</li>
        <li>Save its cooked grams and Balance IT Canine grams here. Meals that follow it then use Balance IT's exact amount.</li>
      </ol>
      <button class="btn small" data-action="build-verify">Open the save form</button>`)}`;
}

VIEWS.recipe = () => {
  if (!S.build) initBuild();
  const b = S.build, match = b.mode !== 'custom';
  const all = { ...INGREDIENTS, ...(S.settings.customIngredients || {}) };
  const group = ([gk, role, label, hint]) => {
    const opts = Object.entries(all).filter(([, v]) => (v.role || 'other') === role);
    const on = k => (gk === 'oil' ? b.oil === k : b[gk].includes(k));
    const chips = list => `<div class="seg">${list.map(([k, v]) =>
      `<button data-action="build-toggle" data-g="${gk}" data-k="${esc(k)}" aria-pressed="${on(k)}">${esc(v.short || v.name)}${/turkey/i.test(k) ? ' <span class="small">(occasional)</span>' : ''}</button>`).join('')}</div>`;
    const body = role === 'protein'
      ? proteinSubgroups(opts).map(([, l, list]) => `<div class="sub-label">${esc(l)}</div>${chips(list)}`).join('')
      : chips(opts);
    return `<div class="field"><label>${label} <span class="muted small">${match && gk === 'proteins' ? 'pick 1 or 2' : hint}</span></label>${body}</div>`;
  };
  return `
  ${recipeTabs('recipe')}
  <section class="card">
    <div class="seg" style="margin-bottom:.75rem">${[['match', 'Match a Balance IT recipe'], ['custom', 'Custom recipe']].map(([k, l]) => `<button data-action="build-mode" data-v="${k}" aria-pressed="${(match ? 'match' : 'custom') === k}">${l}</button>`).join('')}</div>
    <p class="small muted">${match ? 'Tap what you have (e.g. beef, white rice, carrots) and the app finds the closest saved Balance IT recipe, with its exact amounts.'
      : 'Any mix you like: the app works out cooked grams, oil and the Balance IT amount the way Balance IT balances Chibii\'s recipes (an estimate).'}</p>
    ${BUILD_GROUPS.filter(g => !match || g[0] !== 'oil').map(group).join('')}
    ${match ? `<div class="btn-row" style="margin:0">${b.proteins.length + b.carbs.length + b.veg.length ? '<button class="btn small" data-action="build-clear">Clear picks</button>' : ''}</div>`
      : `<div class="field" style="margin:0"><label>Style</label><div class="seg">${Object.entries(C.BUILD_STYLES).map(([k, v]) => `<button data-action="build-style" data-v="${k}" aria-pressed="${b.style === k}">${v.label}</button>`).join('')}</div></div>`}
  </section>
  <section class="card" id="build-out">${match ? matchOutHTML() : buildOutHTML()}</section>
  ${variationCardHTML()}`;
};

// ---------- COOKING VARIATIONS (grilled with olive oil, rice cooked in broth, …) ----------
const VARY_ROLES = ['protein', 'carb', 'veg'];
const varyDefaults = () => ({ key: null, base: '', method: '', fat: '', fatAmt: '', fatUnit: 'tsp', keep: '', rawG: '', cookedG: '', dryCups: 1, liquids: [{ broth: 'water', cups: 2 }], ck: '', cp: '', cf: '', name: '', preferred: false });
const varyState = () => (S.vary ||= varyDefaults());
const varySpec = V => ({ base: V.base, method: V.method, fat: V.fat, fatAmt: num(V.fatAmt), fatUnit: V.fatUnit, keep: num(V.keep) || 1, rawG: num(V.rawG), cookedG: num(V.cookedG), dryCups: num(V.dryCups), liquids: V.liquids.map(l => ({ broth: l.broth, cups: num(l.cups) })), ck: num(V.ck), cp: num(V.cp), cf: num(V.cf) });
const cupsFmt = n => `${fmt(n, n % 1 ? ((n * 10) % 1 ? 2 : 1) : 0)}`;
function varyAutoName(V) {
  const base = INGREDIENTS[V.base];
  if (!base) return '';
  const fat = COOKING_FATS[V.fat] && num(V.fatAmt) > 0 ? `${cupsFmt(num(V.fatAmt))} ${V.fatUnit} ${COOKING_FATS[V.fat].name.replace(/ \(.*\)/, '').toLowerCase()}` : '';
  if (DRY_BASES[V.base]) {
    const liq = [...new Set(V.liquids.filter(l => num(l.cups) > 0).map(l => (l.broth === 'custom' ? 'broth' : BROTHS[l.broth]?.short || l.broth)))].join(' + ') || 'water';
    return `${base.short} · in ${liq.toLowerCase().replace('brutus', 'Brutus')}${fat ? `, ${fat}` : ''}`;
  }
  const m = C.methodInfo(base.role, V.method);
  return `${base.short} · ${(m ? m[1].split(' / ')[0] : 'cooked').toLowerCase()}${fat ? `, ${fat}` : ''}`;
}
function varyOutHTML() {
  const V = varyState(), base = INGREDIENTS[V.base];
  if (!base) return '';
  const r = C.variationNutrition(varySpec(V));
  if (!r) return '<p class="small muted">Enter the dry amount.</p>';
  if (r.needWeight) return '<div class="alert warn small">Enter the cooked weight (or the raw weight) of the food you cooked with this much fat, so the fat can be spread over it.</div>';
  const f = COOKING_FATS[V.fat], keepLabel = (FAT_KEEP.find(([k]) => k === (num(V.keep) || 1)) || [, ''])[1];
  const notes = [
    r.factor > 1 ? `Grilling, searing or roasting cooks off a little more water than boiling, so each cooked gram has about ${fmt((C.DRY_HEAT_FACTOR - 1) * 100)}% more calories and protein (USDA: chicken breast 151 kcal per 100 g boiled vs 165 roasted).` : '',
    r.factor < 1 ? 'Boiling keeps a little more water in than dry heat, so each cooked gram has slightly fewer calories.' : '',
    r.fatG > 0 ? `${fmt(r.fatG, 1)} g of ${esc(f.name.toLowerCase())} counted in the food (${esc(keepLabel.toLowerCase())}) over ${gr(r.weight)} g${r.estimated ? ' (estimated)' : ''}.` : '',
    r.estimated && !DRY_BASES[V.base] ? 'Cooked weight estimated from the raw weight (meat loses about a quarter when cooked). Weighing after cooking is more accurate.' : '',
    r.estimated && DRY_BASES[V.base] ? `Cooked weight estimated at about ${gr(r.weight)} g. Weigh it for a closer number.` : '',
    r.addedLa > 0.05 ? 'The linoleic acid from this oil counts toward the corn oil in Balance IT recipes: when you start from a recipe, its corn oil is reduced to match.' : '',
    f && r.fatG > 0 && f.la < 5 ? `${esc(f.name)} adds calories but almost no linoleic acid, so recipes still need their corn oil.` : '',
    'Approximate: how much oil stays on the food varies.',
  ].filter(Boolean);
  const row = (l, k, d, u) => `<tr><td>${l}</td><td class="r">${k === 'kcal' ? '<strong>' : ''}${fmt(r[k], d)} ${u}${k === 'kcal' ? '</strong>' : ''}</td><td class="r">${fmt(base[k] || 0, d)} ${u}</td></tr>`;
  return `<table class="small"><tr><th>Per 100 g cooked</th><th class="r">This way</th><th class="r">Plain</th></tr>
      ${row('Calories', 'kcal', 0, 'kcal')}${row('Protein', 'protein', 1, 'g')}${row('Fat', 'fat', 1, 'g')}${row('Linoleic acid', 'la', 2, 'g')}</table>
    <p class="small muted">${notes.join(' ')}</p>`;
}
function variationCardHTML() {
  const V = varyState(), base = INGREDIENTS[V.base], grain = !!DRY_BASES[V.base];
  const opts = Object.entries(INGREDIENTS).filter(([, v]) => VARY_ROLES.includes(v.role));
  const og = (label, list) => `<optgroup label="${esc(label)}">${list.map(([k, v]) => `<option value="${k}" ${V.base === k ? 'selected' : ''}>${esc(v.short)}</option>`).join('')}</optgroup>`;
  const baseSel = `<select id="vary-base" data-action-change="vary-base"><option value="">Choose an ingredient…</option>${proteinSubgroups(opts.filter(([, v]) => v.role === 'protein')).map(([, l, list]) => og(`Protein: ${l}`, list)).join('')}${og('Carbs', opts.filter(([, v]) => v.role === 'carb'))}${og('Veggies', opts.filter(([, v]) => v.role === 'veg'))}</select>`;
  let form = '';
  if (base) {
    const liquidRow = (l, i) => `<div class="mix-row">
        <select data-action-change="vary-liquid" data-idx="${i}" aria-label="Liquid ${i + 1}">${Object.entries(BROTHS).map(([k, b]) => `<option value="${k}" ${l.broth === k ? 'selected' : ''}>${esc(b.short)}</option>`).join('')}<option value="custom" ${l.broth === 'custom' ? 'selected' : ''}>Other dog broth (from its label)</option></select>
        <input type="number" inputmode="decimal" step="0.25" min="0" value="${esc(l.cups)}" data-live="vary" data-idx="${i}" name="cups" aria-label="Cups of liquid" placeholder="cups">
        <button class="icon-btn" data-action="vary-liquid-del" data-idx="${i}" aria-label="Remove">✕</button>
      </div>`;
    const how = grain ? `
      <div class="field"><label for="vary-dry">Dry amount</label><div class="inline"><input id="vary-dry" type="number" inputmode="decimal" step="0.25" min="0" name="dryCups" value="${esc(V.dryCups)}" data-live="vary"><span class="unit">cups</span></div></div>
      <label class="small">Cooking liquid <span class="muted">(cups)</span></label>
      <div class="mix-rows">${V.liquids.map(liquidRow).join('')}</div>
      <div class="btn-row"><button class="btn small" data-action="vary-liquid-add">+ Add liquid</button></div>
      ${V.liquids.some(l => l.broth === 'custom') ? `<div class="grid3">
        <div class="field"><label>kcal per kg</label><input type="number" inputmode="decimal" step="any" min="0" name="ck" value="${esc(V.ck)}" data-live="vary"></div>
        <div class="field"><label>Protein %</label><input type="number" inputmode="decimal" step="any" min="0" name="cp" value="${esc(V.cp)}" data-live="vary"></div>
        <div class="field"><label>Fat %</label><input type="number" inputmode="decimal" step="any" min="0" name="cf" value="${esc(V.cf)}" data-live="vary"></div>
      </div>` : ''}`
      : `<div class="field"><label>How it's cooked</label><div class="seg">${(COOK_METHODS[base.role] || COOK_METHODS.veg).map(([k, l]) => `<button data-action="vary-method" data-v="${k}" aria-pressed="${V.method === k}">${esc(l)}</button>`).join('')}</div></div>`;
    const fat = `<div class="grid3">
        <div class="field"><label for="vary-fat">Cooking fat</label><select id="vary-fat" data-action-change="vary-fat"><option value="">None</option>${Object.entries(COOKING_FATS).map(([k, f]) => `<option value="${k}" ${V.fat === k ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></div>
        ${V.fat ? `<div class="field"><label for="vary-amt">Amount</label><input id="vary-amt" type="number" inputmode="decimal" step="0.5" min="0" name="fatAmt" value="${esc(V.fatAmt)}" data-live="vary"></div>
        <div class="field"><label for="vary-unit">Unit</label><select id="vary-unit" data-action-change="vary-unit">${['tsp', 'tbsp'].map(u => `<option ${V.fatUnit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div>` : ''}
      </div>
      ${V.fat ? `<div class="field"><label for="vary-keep">How much ends up in the food</label><select id="vary-keep" data-action-change="vary-keep">${FAT_KEEP.map(([k, l]) => `<option value="${k}" ${(num(V.keep) || 1) === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>` : ''}`;
    const weight = grain
      ? `<div class="field"><label for="vary-cooked">Cooked weight <span class="muted small">(optional: the cooked grain, without the pot)</span></label><div class="inline"><input id="vary-cooked" type="number" inputmode="decimal" step="1" min="0" name="cookedG" value="${esc(V.cookedG)}" data-live="vary" placeholder="estimate"><span class="unit">g</span></div></div>`
      : `<div class="grid2">
          <div class="field"><label for="vary-cooked">Cooked weight${V.fat ? '' : ' <span class="muted small">(optional)</span>'}</label><div class="inline"><input id="vary-cooked" type="number" inputmode="decimal" step="1" min="0" name="cookedG" value="${esc(V.cookedG)}" data-live="vary"><span class="unit">g</span></div></div>
          <div class="field"><label for="vary-raw">or raw weight</label><div class="inline"><input id="vary-raw" type="number" inputmode="decimal" step="1" min="0" name="rawG" value="${esc(V.rawG)}" data-live="vary"><span class="unit">g</span></div></div>
        </div><p class="small muted" style="margin-top:-.3rem">Of the whole batch cooked with that fat, so the fat can be spread over it.</p>`;
    form = `${how}${fat}${weight}
      <div id="vary-out">${varyOutHTML()}</div>
      <div class="field"><label for="vary-name">Name</label><input id="vary-name" name="name" value="${esc(V.name)}" placeholder="${esc(varyAutoName(V))}" data-live="vary"></div>
      <label class="small check"><input type="checkbox" name="preferred" data-live="vary" ${V.preferred ? 'checked' : ''}> Use this instead of plain ${esc(base.short.toLowerCase())} when I start from a recipe</label>
      <div class="btn-row"><button class="btn primary" data-action="vary-save">${V.key ? 'Save changes' : 'Save variation'}</button>${V.key ? '<button class="btn" data-action="vary-cancel">Cancel</button>' : ''}</div>`;
  }
  const saved = Object.entries(S.settings.customIngredients || {}).filter(([, v]) => v.baseKey && INGREDIENTS[v.baseKey]);
  const list = saved.length ? `<h3>Saved variations</h3><ul class="list">${saved.map(([k, v]) => `<li><span>${esc(v.name)} · ${fmt(v.kcal)} kcal/100 g${v.preferred ? ' · <strong>used in recipes</strong>' : ''}</span><span class="btn-row" style="margin:0;flex-wrap:nowrap"><button class="btn small" data-action="vary-edit" data-k="${esc(k)}">Edit</button><button class="btn small danger" data-action="ing-del" data-k="${esc(k)}">Remove</button></span></li>`).join('')}</ul>` : '';
  const body = `<p class="small muted">Save how you actually cook an ingredient (grilled with olive oil, rice cooked in broth, veggies roasted in oil…). The app works out its calories and nutrients, it shows up in every ingredient list, and it still counts as that ingredient for Balance IT recipes.</p>
    ${V.key ? `<div class="alert info small">Editing "${esc(V.name)}". Meals already logged keep the calories they were saved with.</div>` : ''}
    <div class="field"><label for="vary-base">Ingredient</label>${baseSel}</div>${form}${list}`;
  return `<section class="card" id="vary-card">${more('🍳 Cooking variations: how you cook it', body, { key: 'vary-box', open: !!(S.vary?.key || S.vary?.base) })}</section>`;
}

VIEWS.recipes = () => {
  const s = S.settings, p = plan();
  const all = C.allRecipes(custom());
  const proteins = ['All', ...new Set(all.map(r => r.protein))];
  const list = all.filter(r => S.recipeFilter === 'All' || r.protein === S.recipeFilter);
  return `
  ${recipeTabs('recipes')}
  <div class="seg" style="margin-bottom:1rem">${proteins.map(pr => `<button data-action="recipe-filter" data-v="${esc(pr)}" aria-pressed="${S.recipeFilter === pr}">${esc(pr)}</button>`).join('')}</div>
  ${list.map(r => {
    const day = C.scaleRecipe(r, p.home, s);
    const meal = C.scaleRecipe(r, p.perMeal.home, s);
    const rows = day.items.map((i, idx) => ({ ...i, m: meal.items[idx].grams })).filter(i => ing(i.key)?.role !== 'fishoil');
    return `<section class="card">
      <div class="card-head"><h3>${esc(r.title)}</h3><span class="badge ${esc(r.tier)}">${esc(TIER_LABEL[r.tier] || r.tier)}</span></div>
      <p class="small">${rows.map(i => esc(ing(i.key)?.short || i.key)).join(' · ')}</p>
      ${r.note ? `<p class="small muted">${esc(r.note)}</p>` : ''}
      ${more('Amounts', `${recipeAmountsHTML(r)}
      <p class="small muted">${r.macroPct ? `Protein ${r.macroPct.p}% · fat ${r.macroPct.f}% · carb ${r.macroPct.c}% of calories. ` : ''}${r.balanceItId ? `<a href="https://balance.it/recipe/${encodeURIComponent(r.balanceItId)}" target="_blank" rel="noopener">Balance IT source</a>` : ''}</p>`, { key: 'amt-' + r.id })}
      <div class="btn-row">
        <button class="btn small primary" data-action="recipe-feed" data-id="${esc(r.id)}">Feed this meal</button>
        <button class="btn small" data-action="cook-this" data-id="${esc(r.id)}">Cook a batch</button>
        ${r.custom ? `<button class="btn small danger" data-action="del" data-id="${r._rowId}" data-what="recipe">Delete</button>` : ''}
      </div>
    </section>`;
  }).join('')}
  <section class="card soft">${more('About these recipes', `<p class="small">Generated with the <a href="https://balance.it/recipes" target="_blank" rel="noopener">Balance IT recipe builder</a> (founded by a board-certified veterinary nutritionist) for a 31 kg, 8-year-old neutered male, <em>AAFCO Dog Maintenance</em>, on 29 Nov 2026. The Balance IT amount is exact when you follow one, and estimated when you change the mix. Balance IT recommends rebuilding recipes every few months.</p>
    <p class="small muted">Salmon-only recipes failed Balance IT's check (too much vitamin D), so salmon is mixed with chicken. The recipes' fish oil is replaced by Grizzly pumps.</p>`)}</section>
  ${customRecipeForm()}`;
};

function customRecipeForm() {
  const pf = S.recipePrefill;
  return `<details class="card" id="custom-recipe-box" data-k="custom-recipe-box" ${pf ? 'open' : ''}><summary>Save a verified recipe from Balance IT</summary>
    <p class="small muted">Built a mix at balance.it (Adult Dog, current weight, neutered male)? Copy its cooked gram amounts and Balance IT Canine grams here. Meals that follow it then use Balance IT's exact amount instead of an estimate.</p>
    <form id="custom-recipe">
      <div class="grid2">
        <div class="field"><label>Name</label><input name="title" required placeholder="e.g. Chicken, zucchini & rice" value="${esc(pf?.title || '')}"></div>
        <div class="field"><label>Main protein</label><input name="protein" required placeholder="Chicken" value="${esc(pf?.protein || '')}"></div>
        <div class="field"><label>Balance IT recipe number</label><input name="balanceItId" inputmode="numeric" placeholder="e.g. 15274656"></div>
        <div class="field"><label>Balance IT Canine (g) in the recipe</label><input name="bic" type="number" step="any" required></div>
        <div class="field"><label>Frequency</label><select name="tier"><option value="core">Everyday</option><option value="variety">Rotation</option><option value="occasional">Occasional</option></select></div>
      </div>
      ${Array.from({ length: 8 }, (_, i) => `<div class="grid2"><div class="field"><label>Ingredient ${i + 1}</label><select name="ing${i}">${ingredientOptions(pf?.items?.[i]?.[0] || '')}</select></div><div class="field"><label>Cooked grams</label><input name="g${i}" type="number" step="any"></div></div>`).join('')}
      <div class="field"><label>Notes</label><input name="note"></div>
      <button class="btn primary" type="submit">Save recipe</button>
    </form></details>`;
}

// ---------- HEALTH (stool + symptoms) ----------
function initStool() {
  S.stool = { time: localDT(), score: null, color: 'brown', mucus: 'none', blood: 'none', effort: 'normal', extras: [], notes: '', file: null, preview: '' };
}

function stoolEntryHTML(h) {
  const d = h.data;
  const flags = stoolFlags(h);
  const diet = dietSummary(d.time || h.day + 'T12:00:00');
  const detail = [];
  if (d.color && d.color !== 'brown') detail.push(optLabel(STOOL_OPTIONS.color, d.color));
  if (d.mucus && d.mucus !== 'none') detail.push('mucus: ' + optLabel(STOOL_OPTIONS.mucus, d.mucus).toLowerCase());
  if (d.blood && d.blood !== 'none') detail.push('blood: ' + optLabel(STOOL_OPTIONS.blood, d.blood).toLowerCase());
  if (d.effort && d.effort !== 'normal') detail.push(optLabel(STOOL_OPTIONS.effort, d.effort).toLowerCase());
  (d.extras || []).forEach(x => detail.push(optLabel(STOOL_OPTIONS.extras, x).toLowerCase()));
  const img = d.photoData ? `<img class="thumb" src="${esc(d.photoData)}" alt="stool photo">`
    : d.photoPath ? `<img class="thumb" data-photo-path="${esc(d.photoPath)}" alt="stool photo">` : '';
  const score = d.score ?? d.stool;
  const main = `<div><strong>${score ? `Score ${score}` : 'Score: not sure'}</strong> <span class="muted small">${dayLabel(h.day)}${d.time ? ' ' + timeOf(d.time) : ''}${d.by ? ' · ' + esc(who(d.by)) : ''}</span></div>
      ${detail.length ? `<div class="small">${esc(detail.join(' · '))}</div>` : ''}
      ${d.notes ? `<div class="small muted">${esc(d.notes)}</div>` : ''}
      <div class="small muted">Ate in prior 36 h: ${diet.proteins.length ? esc(diet.proteins.join(', ')) : 'no meals logged'}${diet.snacks.length ? ' · snacks: ' + esc(diet.snacks.join(', ')) : ''}</div>
      ${flags.map(f => `<div class="alert ${f.level} small">${esc(f.text)}</div>`).join('')}`;
  return itemRow(h.id, main, img, `<button class="btn small danger" data-action="del" data-id="${h.id}" data-what="stool entry">Delete</button>`);
}

function stoolPatternsHTML() {
  const since = C.addDays(C.todayStr(), -60);
  const list = stools().filter(h => h.day >= since && num(h.data.score ?? h.data.stool) > 0);
  if (!list.length) return '<p class="small muted">Patterns appear here after a few logged stools.</p>';
  const last7 = list.filter(h => h.day >= C.addDays(C.todayStr(), -6));
  const avg = a => a.reduce((x, h) => x + num(h.data.score ?? h.data.stool), 0) / a.length;
  const good = list.filter(h => { const s = num(h.data.score ?? h.data.stool); return s >= 2 && s <= 3; }).length;
  const byProt = {};
  for (const h of list) {
    for (const p of dietSummary(h.data.time || h.day + 'T12:00:00').proteins) (byProt[p] ||= []).push(num(h.data.score ?? h.data.stool));
  }
  const rows = Object.entries(byProt).filter(([, v]) => v.length >= 3).sort((a, b) => b[1].length - a[1].length);
  return `<div class="grid3">
      <div class="stat"><div class="v">${last7.length ? fmt(avg(last7), 1) : '-'}</div><div class="l">avg score, 7 days</div></div>
      <div class="stat"><div class="v">${fmt(good / list.length * 100)}%</div><div class="l">score 2–3, 60 days</div></div>
      <div class="stat"><div class="v">${list.length}</div><div class="l">stools logged</div></div>
    </div>
    ${rows.length ? `<table style="margin-top:.75rem"><tr><th>Ate in prior 36 h</th><th class="r">stools</th><th class="r">avg score</th><th class="r">5+</th></tr>
      ${rows.map(([p, v]) => `<tr><td>${esc(p)}</td><td class="r">${v.length}</td><td class="r">${fmt(v.reduce((a, b) => a + b, 0) / v.length, 1)}</td><td class="r">${v.filter(x => x >= 5).length}</td></tr>`).join('')}</table>
      <p class="small muted">Shows which proteins tend to come before softer stools. A pattern over a few weeks is worth showing the vet.</p>` : '<p class="small muted">Diet patterns show once a protein has at least 3 logged stools after it.</p>'}`;
}

const healthTabs = cur => `<div class="seg tabs-seg">${[['health', 'Stool & symptoms'], ['trends', 'Weight & calories']].map(([t, l]) => `<button data-action="go" data-tab="${t}" aria-pressed="${cur === t}">${l}</button>`).join('')}</div>`;

VIEWS.health = () => {
  if (!S.stool) initStool();
  const st = S.stool;
  const seg = (k, list) => `<div class="seg">${list.map(([v, l]) => `<button data-action="stool-set" data-k="${k}" data-v="${v}" aria-pressed="${st[k] === v}">${esc(l)}</button>`).join('')}</div>`;
  const recent = stools().filter(h => h.day >= C.addDays(C.todayStr(), -30));
  const symptoms = S.health.filter(h => h.data.type !== 'stool' && !h.data.stool && h.day >= C.addDays(C.todayStr(), -30));
  const odd = [
    st.color !== 'brown' && optLabel(STOOL_OPTIONS.color, st.color).toLowerCase(),
    st.mucus !== 'none' && 'mucus', st.blood !== 'none' && 'blood',
    st.effort !== 'normal' && optLabel(STOOL_OPTIONS.effort, st.effort).toLowerCase(),
    ...st.extras.map(x => optLabel(STOOL_OPTIONS.extras, x).toLowerCase()),
  ].filter(Boolean);
  return `
  ${healthAlerts()}
  ${healthTabs('health')}
  <section class="card">
    <h2>Log a stool</h2>
    <label>Consistency: pick the closest</label>
    <div class="score-cards">
      ${STOOL_SCORES.map(([n, short, desc]) => `<button class="score-card" data-action="stool-score" data-v="${n}" aria-pressed="${st.score === n}"><span class="n">${n}</span><span><strong>${esc(short)}</strong><br><span class="small">${esc(desc)}</span></span></button>`).join('')}
      <button class="score-card" data-action="stool-score" data-v="0" aria-pressed="${st.score === 0}"><span class="n">?</span><span><strong>Not sure</strong><br><span class="small">Add a photo and notes; score it later or ask the vet.</span></span></button>
    </div>
    ${more(`Colour, mucus, blood… <span class="muted small">(${odd.length ? esc(odd.join(', ')) : 'all normal'})</span>`, `
      <div class="field"><label>Colour</label>${seg('color', STOOL_OPTIONS.color)}</div>
      <div class="field"><label>Mucus</label>${seg('mucus', STOOL_OPTIONS.mucus)}</div>
      <div class="field"><label>Blood</label>${seg('blood', STOOL_OPTIONS.blood)}</div>
      <div class="field"><label>Going</label>${seg('effort', STOOL_OPTIONS.effort)}</div>
      <div class="field"><label>Anything else</label><div class="seg">${STOOL_OPTIONS.extras.map(([v, l]) => `<button data-action="stool-extra" data-v="${v}" aria-pressed="${st.extras.includes(v)}">${esc(l)}</button>`).join('')}</div></div>`, { key: 'stool-more' })}
    ${more('Photo & time', `
      <div class="field"><label for="s-photo">Photo: take one or choose from your library (optional, kept private)</label>
        <input id="s-photo" type="file" accept="image/*" data-action-change="stool-photo">
        ${st.preview ? `<img class="thumb big" src="${esc(st.preview)}" alt="preview">` : ''}
      </div>
      <div class="field"><label for="s-time">When</label><input id="s-time" type="datetime-local" name="time" value="${esc(st.time)}" data-live="stool"></div>`, { key: 'stool-photo', open: !!st.preview })}
    <div class="field" style="margin-top:.5rem"><input id="s-notes" name="notes" value="${esc(st.notes)}" data-live="stool" placeholder="Notes, e.g. after dog park, ate grass" aria-label="Notes"></div>
    <button class="btn primary block" data-action="stool-save">Save stool</button>
  </section>

  <section class="card">${more('<strong>Other symptoms</strong> <span class="muted small">vomiting, appetite, energy</span>', `
    <form id="health-form">
      <div class="grid2">
        <div class="field"><label>Date</label><input type="date" name="day" value="${C.todayStr()}" required></div>
        <div class="field"><label>Appetite</label><select name="appetite"><option value="">-</option><option>normal</option><option>low</option><option>none</option><option>extra hungry</option></select></div>
        <div class="field"><label>Energy</label><select name="energy"><option value="">-</option><option>normal</option><option>low</option><option>high</option></select></div>
        <div class="field"><label class="inline" style="justify-content:flex-start;gap:.5rem;color:var(--text);margin-top:1.6rem"><input type="checkbox" name="vomit" style="width:auto;min-height:0;flex:0 0 auto"> Vomited</label></div>
      </div>
      <div class="field"><label>Notes (lumps, itching, drinking more…)</label><input name="notes"></div>
      <button class="btn" type="submit">Save symptoms</button>
    </form>`, { key: 'symptoms' })}</section>

  <section class="card">
    <h2>Patterns</h2>
    ${stoolPatternsHTML()}
  </section>

  <section class="card">
    <h2>Last 30 days</h2>
    <ul class="list">${recent.map(stoolEntryHTML).join('') || '<li class="muted">No stools logged yet.</li>'}</ul>
    ${symptoms.length ? `<h3 style="margin-top:1rem">Symptoms</h3><ul class="list">${symptoms.map(h => itemRow(h.id, `<span>${dayLabel(h.day)}: ${h.data.vomit ? 'vomited · ' : ''}${h.data.appetite ? `appetite ${esc(h.data.appetite)} · ` : ''}${h.data.energy ? `energy ${esc(h.data.energy)} · ` : ''}${esc(h.data.notes || '')}</span>`, '', `<button class="btn small danger" data-action="del" data-id="${h.id}" data-what="entry">Delete</button>`)).join('')}</ul>` : ''}
  </section>

  <section class="card soft">${more('When to call the vet', `
    <ul class="small" style="padding-left:1.1rem;margin:.25rem 0">
      <li><strong>Same day:</strong> black/tarry stool, a lot of blood, diarrhea with vomiting, lethargy or not eating, straining with nothing coming out.</li>
      <li><strong>Soon:</strong> diarrhea beyond 24–48 h, mucus/streaks of blood that keep coming back, worms seen.</li>
      <li>Photos and the diet history here are useful to show the vet.</li>
    </ul>`)}</section>`;
};

async function compressImage(file, maxDim) {
  let src;
  try { src = await createImageBitmap(file); } catch {
    src = await new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new Error("This photo's format can't be read here. Try another photo, or take one with the camera."));
      img.src = URL.createObjectURL(file);
    });
  }
  const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height;
  const scale = Math.min(1, maxDim / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  canvas.getContext('2d').drawImage(src, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.72));
  if (!blob) throw new Error('Could not process the photo');
  return blob;
}

// ---------- TRENDS ----------
VIEWS.trends = () => {
  const s = S.settings;
  const n = S.trendDays;
  const days = Array.from({ length: n }, (_, i) => C.addDays(C.todayStr(), i - n + 1));
  const logged = days.slice(0, -1).map(d => dayTotals(d)).filter(t => t.total > 0); // exclude today (in progress)
  const avg = logged.length ? logged.reduce((a, t) => a + t.total, 0) / logged.length : 0;
  const within = logged.filter(t => Math.abs(t.total - s.dailyKcalTarget) <= s.dailyKcalTarget * 0.1).length;
  const avgSnack = logged.length ? logged.reduce((a, t) => a + t.snack, 0) / logged.length : 0;
  const hd = S.historyDay;
  const ht = dayTotals(hd);
  const trend = C.weightTrend(S.weights, 90);
  const adv = C.weightAdvice(trend, s.targetWeightKg);
  return `
  ${healthTabs('trends')}
  <section class="card">
    <div class="card-head"><h2>Calories</h2>
      <div class="seg">${[14, 30].map(d => `<button data-action="trend-days" data-v="${d}" aria-pressed="${n === d}">${d} days</button>`).join('')}</div>
    </div>
    <div class="grid3">
      <div class="stat hl"><div class="v">${logged.length ? fmt(avg) : '-'}</div><div class="l">avg kcal/day (target ${fmt(s.dailyKcalTarget)})</div></div>
      <div class="stat"><div class="v">${logged.length ? `${within}/${logged.length}` : '-'}</div><div class="l">days within ±10%</div></div>
      <div class="stat"><div class="v">${logged.length ? fmt(avgSnack) : '-'}</div><div class="l">avg snack kcal</div></div>
    </div>
    <div class="chart-box" style="margin-top:.75rem"><canvas id="kcal-chart" aria-label="Daily calories"></canvas></div>
    <p class="small muted">Averages leave out today and days with nothing logged.</p>
  </section>

  <section class="card">
    <div class="card-head"><h2>Day by day</h2>
      <span class="inline" style="flex:0 0 auto"><button class="btn small" data-action="hist" data-d="-1" aria-label="previous day">‹</button><strong class="nowrap">${dayLabel(hd)}</strong><button class="btn small" data-action="hist" data-d="1" aria-label="next day" ${hd >= C.todayStr() ? 'disabled' : ''}>›</button></span>
    </div>
    <p class="small">Total <strong>${fmt(ht.total)}</strong> kcal (home ${fmt(ht.home)}, kibble ${fmt(ht.kibble)}, snacks ${fmt(ht.snack)}) · ${esc(productLabel())} <strong>${fmt(ht.supplement, 2)} g</strong></p>
    ${mealListHTML(mealsOn(hd))}
    <div class="btn-row"><button class="btn small" data-action="export-csv">Export all meals (CSV)</button></div>
  </section>

  <section class="card">
    <div class="card-head"><h2>Weight</h2><span class="muted small">target ${fmt(s.targetWeightKg, 1)} kg · vet range ${esc(s.vetTargetRange)}</span></div>
    <p class="small">${S.weights.length ? `Latest <strong>${fmt(S.weights[0].data.kg, 2)} kg</strong> on ${dayLabel(S.weights[0].day)}` : 'No weigh-ins yet.'} Weigh whenever convenient (e.g. at vet visits or once a month).</p>
    ${S.weights.length >= 2 ? `<div class="chart-box small-chart"><canvas id="weight-chart" aria-label="Weight over time"></canvas></div>` : ''}
    ${S.weights.length >= 2 ? `<div class="alert ${adv.level} small">${esc(adv.text)}</div>` : ''}
    <form id="weight-form" class="grid3" style="align-items:end">
      <div class="field"><label>Date</label><input type="date" name="day" value="${C.todayStr()}" required></div>
      <div class="field"><label>kg</label><input type="number" name="kg" step="0.05" inputmode="decimal" required></div>
      <button class="btn" type="submit">Add</button>
    </form>
    ${S.weights.length ? `<details><summary>All weigh-ins (${S.weights.length})</summary>
      <ul class="list">${S.weights.map(w => `<li><span>${dayLabel(w.day)} · <strong>${fmt(w.data.kg, 2)} kg</strong></span><button class="btn small danger" data-action="del" data-id="${w.id}" data-what="weight">Delete</button></li>`).join('')}</ul>
    </details>` : ''}
  </section>`;
};

function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }

AFTER.trends = () => {
  if (!window.Chart) return;
  const s = S.settings;
  Chart.defaults.color = cssVar('--muted');
  Chart.defaults.borderColor = cssVar('--line');
  Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
  const n = S.trendDays;
  const days = Array.from({ length: n }, (_, i) => C.addDays(C.todayStr(), i - n + 1));
  const tots = days.map(dayTotals);
  S.charts.kcal = new Chart($('#kcal-chart'), {
    type: 'bar',
    data: {
      labels: days,
      datasets: [
        { label: 'Home-cooked', data: tots.map(t => C.round(t.home)), backgroundColor: cssVar('--home'), stack: 'k' },
        { label: 'Kibble & mixer', data: tots.map(t => C.round(t.kibble)), backgroundColor: cssVar('--kibble'), stack: 'k' },
        { label: 'Snacks & add-ons', data: tots.map(t => C.round(t.snack + t.addon)), backgroundColor: cssVar('--treat'), stack: 'k' },
        { type: 'line', label: 'Target', data: days.map(() => s.dailyKcalTarget), borderColor: cssVar('--text'), borderDash: [6, 4], pointRadius: 0, stack: 'target' },
      ],
    },
    options: {
      maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
      scales: { x: { stacked: true, grid: { display: false }, ticks: { maxTicksLimit: 7, callback(v) { return dayLabel(this.getLabelForValue(v)).replace(/^\w+, /, ''); } } }, y: { stacked: true, beginAtZero: true } },
      plugins: { legend: { labels: { boxWidth: 12 } } },
    },
  });

  const w = S.weights.slice().sort((a, b) => a.day.localeCompare(b.day));
  if (w.length >= 2 && $('#weight-chart')) {
    S.charts.weight = new Chart($('#weight-chart'), {
      type: 'line',
      data: {
        labels: w.map(x => x.day),
        datasets: [
          { label: 'Weight (kg)', data: w.map(x => x.data.kg), borderColor: cssVar('--primary'), backgroundColor: cssVar('--primary'), tension: .25, pointRadius: 3 },
          { label: 'Target', data: w.map(() => s.targetWeightKg), borderColor: cssVar('--accent'), borderDash: [6, 4], pointRadius: 0 },
        ],
      },
      options: {
        maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
        scales: { x: { ticks: { maxTicksLimit: 5, callback(v) { return dayLabel(this.getLabelForValue(v)).replace(/^\w+, /, ''); } }, grid: { display: false } },
          y: { suggestedMin: s.targetWeightKg - 0.5, suggestedMax: Math.max(...w.map(x => x.data.kg)) + .5 } },
        plugins: { legend: { display: false } },
      },
    });
  }
};

// ---------- SETTINGS ----------
VIEWS.settings = () => {
  const s = S.settings, p = plan();
  const customIngs = Object.entries(s.customIngredients || {});
  return `
  <form id="settings-form">
  <section class="card">
    <h2>Calories</h2>
    <div class="grid2">
      <div class="field"><label>Daily calorie target (kcal)</label><input type="number" name="dailyKcalTarget" value="${s.dailyKcalTarget}" required></div>
      <div class="field"><label>Snacks & treats budget (kcal/day)</label><input type="number" name="treatKcalAllowance" value="${s.treatKcalAllowance}"></div>
      <div class="field"><label>Kibble per meal (${kibUnit()})</label><input type="number" inputmode="decimal" min="0" step="${kibStep()}" name="kibblePerMeal" value="${num(s.kibbleGramsPerMeal) ? kibToUnit(num(s.kibbleGramsPerMeal)) : ''}"></div>
    </div>
    <p class="small muted">Each meal: ${kibFmt(p.perMeal.kibbleGrams)} kibble (${fmt(p.perMeal.kibble)} kcal) + <strong>${fmt(p.perMeal.home)} kcal home-cooked</strong> (${fmt(p.food ? p.home / p.food * 100 : 0)}% of meal calories). Plus up to ${fmt(s.treatKcalAllowance)} kcal of snacks and ${fmt(p.addons)} kcal of Grizzly oil a day. The vet suggested about 1,200 kcal/day (adjust for activity). Keep snacks under ~10% of calories.</p>
  </section>
  <section class="card">
    <h2>Kibble & supplement</h2>
    <div class="field"><label>Kibble</label><input name="kibbleName" value="${esc(s.kibbleName)}"></div>
    <div class="grid2">
      <div class="field"><label>Kibble kcal per kg <span class="muted small">(on the bag)</span></label><input type="number" step="any" name="kibbleKcalPerKg" value="${s.kibbleKcalPerKg}"></div>
      <div class="field"><label>Weigh kibble in</label><select name="kibbleUnit">
        <option value="g" ${kibOz() ? '' : 'selected'}>grams (g)</option>
        <option value="oz" ${kibOz() ? 'selected' : ''}>ounces (oz)</option>
      </select></div>
      <div class="field"><label>Supplement</label><select name="supplementProduct">
        <option value="canine" ${s.supplementProduct === 'canine' ? 'selected' : ''}>Balance IT Canine</option>
        <option value="canine_plus" ${s.supplementProduct === 'canine_plus' ? 'selected' : ''}>Balance IT Canine Plus (×1.14)</option>
      </select></div>
    </div>
  </section>
  ${addonSettingsHTML(s)}
  <section class="card">
    <h2>Weight goal</h2>
    <div class="grid2">
      <div class="field"><label>Target weight (kg)</label><input type="number" step="0.1" name="targetWeightKg" value="${s.targetWeightKg}"></div>
      <div class="field"><label>Vet's suggested range</label><input name="vetTargetRange" value="${esc(s.vetTargetRange)}"></div>
    </div>
  </section>
  <section class="card">
    <h2>Snack quick-picks</h2>
    <div id="treat-rows">${(s.treats || []).map((t, i) => treatRow(t, i)).join('')}</div>
    <button type="button" class="btn small" data-action="treat-add">+ Add</button>
  </section>
  <section class="card">
    <h2>Health notes</h2>
    <textarea name="healthNotes" rows="10" placeholder="Allergies, conditions, vet guidance…">${esc(s.healthNotes)}</textarea>
  </section>
  <button class="btn primary block" type="submit">Save settings</button>
  </form>

  <section class="card" style="margin-top:1rem">
    <h2>Add an ingredient</h2>
    <p class="small muted">For foods not in the list. Use USDA values for the cooked food, per 100 g (search "FoodData Central"). Linoleic acid is "18:2" under fatty acids.</p>
    ${customIngs.length ? `<ul class="list">${customIngs.map(([k, v]) => `<li><span>${esc(v.name)} · ${fmt(v.kcal)} kcal/100 g · ${esc(v.role)}</span><button class="btn small danger" data-action="ing-del" data-k="${esc(k)}">Remove</button></li>`).join('')}</ul>` : ''}
    <form id="ing-form" class="grid2">
      <div class="field"><label>Name (cooked)</label><input name="name" required placeholder="Cauliflower, boiled"></div>
      <div class="field"><label>Type</label><select name="role"><option value="protein">Protein</option><option value="carb">Carb</option><option value="veg" selected>Veg</option><option value="oil">Oil</option><option value="other">Other</option></select></div>
      <div class="field"><label>kcal / 100 g</label><input name="kcal" type="number" step="any" required></div>
      <div class="field"><label>Protein g / 100 g</label><input name="protein" type="number" step="any"></div>
      <div class="field"><label>Fat g / 100 g</label><input name="fat" type="number" step="any"></div>
      <div class="field"><label>Carb g / 100 g</label><input name="carb" type="number" step="any"></div>
      <div class="field"><label>Linoleic acid g / 100 g</label><input name="la" type="number" step="any"></div>
      <div class="field"><label>If protein: closest Balance IT protein</label><select name="rateRef"><option value="">none</option><option value="chicken">Chicken</option><option value="beef">Beef</option><option value="cod">White fish</option><option value="salmon">Oily fish</option><option value="turkey">Turkey</option></select></div>
      <button class="btn" type="submit">Add ingredient</button>
    </form>
  </section>

  <section class="card">
    <h2>Account & data</h2>
    <p class="small">${store.mode === 'local' ? 'Demo mode: data is saved only in this browser. Follow README.md to connect Supabase so you can both use it.' : `Signed in as <strong>${esc(S.user?.email)}</strong>.`}</p>
    <div class="btn-row">
      <button class="btn small" data-action="export-json">Export all data (JSON)</button>
      ${store.mode !== 'local' ? '<button class="btn small" data-action="signout">Sign out</button>' : ''}
    </div>
  </section>`;
};
const treatRow = (t, i) => `<div class="grid2 treat-edit" data-i="${i}"><div class="field"><label>Snack</label><input name="treat-name" value="${esc(t.name)}"></div><div class="field"><label>kcal each</label><div class="inline"><input name="treat-kcal" type="number" step="any" value="${esc(t.kcal)}"><button type="button" class="btn small danger" data-action="treat-del" style="flex:0 0 auto">✕</button></div></div></div>`;

// ---------- LOGIN ----------
function loginHTML(err = '') {
  return `<section class="card login">
    <h2>Sign in</h2>
    <p class="small muted">Use the email and password set up for you in Supabase.</p>
    ${err ? `<div class="alert bad">${esc(err)}</div>` : ''}
    <form id="login-form">
      <div class="field"><label>Email</label><input type="email" name="email" autocomplete="username" required></div>
      <div class="field"><label>Password</label><input type="password" name="password" autocomplete="current-password" required></div>
      <button class="btn primary block" type="submit">Sign in</button>
    </form>
  </section>`;
}

// ---------------- actions ----------------
const draftOf = scope => (scope === 'feed' ? S.feed : scope === 'plan' ? S.planEdit : S.cook);
const rerenderCalc = scope => {
  if (scope === 'feed') $('#feed-calc').innerHTML = feedCalcHTML();
  else if (scope === 'plan') $('#plan-calc').innerHTML = planCalcHTML();
  else $('#cook-calc').innerHTML = cookCalcHTML();
};

const ACTIONS = {
  go: el => go(el.dataset.tab),
  async del(el) {
    if (!confirm(`Delete this ${el.dataset.what || 'entry'}?`)) return;
    await removeRec(el.dataset.id, 'Deleted');
  },
  'start-meal': el => { initFeed(el.dataset.v); go('feed'); },
  'feed-cancel': () => { S.feed = null; go('today'); },
  'vary-method': el => { const V = varyState(), m = C.methodInfo(INGREDIENTS[V.base]?.role, el.dataset.v); V.method = el.dataset.v; if (m && V.fat) V.keep = m[3] || 1; render(); },
  'vary-liquid-add': () => { varyState().liquids.push({ broth: 'water', cups: '' }); render(); },
  'vary-liquid-del': el => { const V = varyState(); V.liquids.splice(Number(el.dataset.idx), 1); if (!V.liquids.length) V.liquids.push({ broth: 'water', cups: '' }); render(); },
  'vary-cancel': () => { S.vary = varyDefaults(); render(); },
  'vary-edit': el => {
    const v = S.settings.customIngredients?.[el.dataset.k];
    if (!v) return;
    const spec = v.variation || (v.prepared ? { base: v.baseKey, dryCups: v.prepared.dryCups, liquids: v.prepared.liquids, cookedG: v.prepared.estimated ? '' : v.prepared.cookedG } : { base: v.baseKey });
    S.vary = { ...varyDefaults(), ...spec, key: el.dataset.k, name: v.name, preferred: !!v.preferred };
    render();
    requestAnimationFrame(() => $('#vary-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  },
  async 'vary-save'() {
    const V = varyState(), base = INGREDIENTS[V.base], spec = varySpec(V), r = C.variationNutrition(spec);
    if (!base || !r) { toast('Pick an ingredient and how it is cooked'); return; }
    if (r.needWeight) { toast('Enter the cooked or raw weight first'); return; }
    if (spec.liquids.some(l => l.broth === 'custom' && l.cups > 0) && DRY_BASES[V.base] && !(spec.ck > 0)) { toast("Enter the other broth's kcal per kg from its label"); return; }
    const name = (V.name || '').trim() || varyAutoName(V);
    if (ALLERGY.test(name)) { toast('Chibii is allergic to blueberries'); return; }
    const ci = { ...(S.settings.customIngredients || {}) };
    let key = V.key;
    if (!key) { const b = 'var_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); key = b; for (let n = 2; ci[key]; n++) key = `${b}_${n}`; }
    if (V.preferred) for (const k of Object.keys(ci)) if (k !== key && ci[k].baseKey === V.base && ci[k].preferred) ci[k] = { ...ci[k], preferred: false };
    const f = COOKING_FATS[spec.fat];
    ci[key] = {
      name, short: name, role: base.role, ...(base.sub ? { sub: base.sub } : {}), rateRef: base.rateRef ?? null,
      kcal: C.round(r.kcal, 1), protein: r.protein, fat: r.fat, carb: r.carb, la: r.la,
      baseKey: V.base, preferred: !!V.preferred, addedLa: r.addedLa, addedFat: r.addedFat, variation: spec,
      tip: `${name}.${f && r.fatG > 0 ? ` Includes about ${fmt(r.fatG, 1)} g ${f.name.toLowerCase()} per ${gr(r.weight)} g cooked.` : ''} Weigh after cooking.`,
    };
    await save({ kind: 'settings', ...settingsRec({ ...S.settings, customIngredients: ci }) }, V.key ? 'Variation updated' : `Saved "${name}"`);
    S.vary = varyDefaults();
    render();
  },
  'meal-edit': el => {
    const m = S.meals.find(x => x.id === el.dataset.id);
    if (!m) return;
    feedFromMeal(m);
    go('feed');
  },
  'feed-extras': () => { S.feed.showExtras = !S.feed.showExtras; render(); },
  'mix-scale': el => {
    const d = draftOf(el.dataset.scope), e = evalDraft(d), target = Number(el.dataset.t);
    if (e.kcal <= 0 || !(target > 0)) return;
    const f = target / e.kcal;
    d.items = d.items.map(i => (i.key && num(i.grams) > 0 ? { ...i, grams: roundG(num(i.grams) * f) } : i));
    render();
  },
  'build-toggle': el => {
    const b = S.build, g = el.dataset.g, k = el.dataset.k;
    if (g === 'oil') b.oil = b.oil === k ? null : k;
    else if (b[g].includes(k)) b[g] = b[g].filter(x => x !== k);
    else {
      if (g === 'proteins' && b.proteins.length >= 2) { toast('Pick up to 2 proteins'); return; }
      b[g] = [...b[g], k];
    }
    render();
  },
  'build-style': el => { S.build.style = el.dataset.v; render(); },
  'build-mode': el => {
    const b = S.build;
    b.mode = el.dataset.v;
    if (b.mode === 'custom' && !b.proteins.length) b.proteins = ['chicken_breast_stewed'];
    render();
  },
  'build-clear': () => { Object.assign(S.build, { proteins: [], carbs: [], veg: [] }); render(); },
  'build-feed': () => {
    const res = buildResult();
    if (!res) return;
    feedWith(res.dayItems.map(i => ({ key: i.key, grams: roundG(i.grams / 2) })), res.match?.id, res.match ? `"${res.match.title}"` : 'the recipe builder');
  },
  'build-cook': () => {
    const res = buildResult();
    if (!res) return;
    initCook(null, S.cook?.days);
    S.cook.items = res.dayItems.map(i => ({ key: i.key, grams: roundG(i.grams * S.cook.days) }));
    S.cook.templateId = res.match?.id || null;
    go('cook');
  },
  'build-verify': () => {
    const res = buildResult();
    if (!res) return;
    S.recipePrefill = { items: res.dayItems.map(i => [i.key]), title: mixTitle(res.e.rows), protein: proteinsOf(res.e.rows).join(' + ') };
    go('recipes');
    requestAnimationFrame(() => $('#custom-recipe-box')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  },
  'recipe-feed': el => {
    const r = recipeById(el.dataset.id);
    if (r) feedWith(newMixItems(r, plan().perMeal.home), r.id, `"${r.title}"`);
  },
  'feed-meal': el => {
    const v = el.dataset.v, f = S.feed;
    const untouched = !f.editId && (f.source === 'plan' || !f.items.some(i => i.key));
    if (v !== 'Snack' && v !== f.mealType && untouched) { const time = f.time; initFeed(v); S.feed.time = time; }
    else S.feed.mealType = v;
    if (S.tab !== 'feed') go('feed'); else render();
  },
  'feed-from-plan': () => {
    const r = planFor(C.todayStr(), S.feed.mealType);
    if (r) { const time = S.feed.time; initFeed(S.feed.mealType, r); S.feed.time = time; render(); }
  },
  'plan-feed': el => {
    const r = S.plans.find(x => x.id === el.dataset.id);
    if (!r) return;
    initFeed(r.data.mealType, r);
    go('feed');
  },
  'plan-week': el => {
    const d = Number(el.dataset.d);
    S.planStart = d ? C.addDays(S.planStart || C.todayStr(), d) : C.todayStr();
    S.planEdit = null;
    render();
  },
  'plan-open': el => {
    const ed = S.planEdit;
    if (ed && ed.day === el.dataset.day && ed.mealType === el.dataset.mt) { S.planEdit = null; render(); return; }
    openPlanEditor(el.dataset.day, el.dataset.mt);
    if (S.tab !== 'plan') { S.planStart = C.todayStr(); go('plan'); } else render();
  },
  'plan-cancel': () => { S.planEdit = null; render(); },
  async 'plan-del'() {
    const ed = S.planEdit;
    if (!ed?.id || !confirm(`Remove the ${ed.mealType.toLowerCase()} plan for ${dayLabel(ed.day)}?`)) return;
    S.planEdit = null;
    await removeRec(ed.id, 'Plan removed');
  },
  async 'plan-save'(el) {
    const ed = S.planEdit, e = evalDraft(ed);
    if (e.kcal <= 0) { toast('Add ingredients first'); return; }
    if (e.status === 'off' && !confirm('This mix failed a safety check (see the red box). Save the plan anyway?')) return;
    el.disabled = true;
    const data = {
      mealType: ed.mealType,
      items: ed.items.filter(i => i.key && num(i.grams) > 0).map(i => ({ key: i.key, grams: num(i.grams) })),
      templateId: e.rateSource === 'verified' ? e.template.id : (ed.templateId || null),
      batchId: ed.batchId || null,
      title: mixTitleOf(e, ed), proteins: proteinsOf(e.rows),
      homeKcal: C.round(e.kcal, 1), supplement: C.round(e.supplement, 2),
      rateSource: e.kcal > 0 ? e.rateSource : null, status: e.kcal > 0 ? e.status : 'ok',
      notes: ed.notes || '', by: S.user?.email || null,
    };
    try {
      let n = 0;
      if (ed.fill) {
        const start = S.planStart || C.todayStr();
        for (let i = 0; i < 7; i++) {
          const day = C.addDays(start, i);
          if (day > ed.day && !planFor(day, ed.mealType)) { await store.save({ kind: 'plan', day, data }); n++; }
        }
      }
      await save({ ...(ed.id ? { id: ed.id } : {}), kind: 'plan', day: ed.day, data }, n ? `Plan saved (+${n} more day${n > 1 ? 's' : ''})` : 'Plan saved');
      S.planEdit = null;
      render();
    } finally { if (el.isConnected) el.disabled = false; }
  },
  'mix-add': el => { draftOf(el.dataset.scope).items.push({ key: '', grams: '' }); render(); },
  'mix-del': el => {
    const d = draftOf(el.dataset.scope);
    d.items.splice(Number(el.dataset.idx), 1);
    if (!d.items.length) d.items.push({ key: '', grams: '' });
    render();
  },
  'mix-add-oil': el => {
    const d = draftOf(el.dataset.scope);
    const row = d.items.find(i => i.key === 'corn_oil');
    if (row) row.grams = C.round(num(row.grams) + Number(el.dataset.g), 1);
    else {
      const empty = d.items.find(i => !i.key);
      if (empty) Object.assign(empty, { key: 'corn_oil', grams: Number(el.dataset.g) });
      else d.items.push({ key: 'corn_oil', grams: Number(el.dataset.g) });
    }
    render();
  },
  'lookup-name': () => {
    const L = lookupState();
    if ((L.q || '').trim().length < 3) { toast('Type the brand and product name'); return; }
    return lookupRun({ mode: 'name', query: L.q.trim() });
  },
  'lookup-photo-del': el => {
    const L = lookupState(), [ph] = (L.photos || []).splice(Number(el.dataset.i), 1);
    if (ph) URL.revokeObjectURL(ph.url);
    render();
  },
  'lookup-photos-read': () => {
    const L = lookupState(), images = (L.photos || []).map(ph => ph.b64);
    if (!images.length) return;
    // `image` keeps an older deployed function working (it reads only the first photo).
    return lookupRun({ mode: 'photo', images, image: images[0], query: (L.q || '').trim() });
  },
  async 'lookup-use'(el) {
    const L = lookupState(), r = L.result || {};
    const name = (L.name || '').trim() || 'Snack', kcal = num(L.kcal);
    if (kcal <= 0) { toast('Enter the calories per piece first'); return; }
    if ((r.contains_blueberry || ALLERGY.test(name) || ALLERGY.test(r.ingredients || '')) && !confirm('This contains blueberry, and Chibii is allergic. Add it anyway?')) return;
    let row = { desc: name, kcal: C.round(kcal, 1) };
    if (el.dataset.save) {
      const nutrition = r.found ? {
        kcalPerKg: r.kcal_per_kg, pieceWeightG: r.piece_weight_g ?? (num(L.grams) || null), proteinMinPct: r.protein_min_pct, fatMinPct: r.fat_min_pct,
        fiberMaxPct: r.fiber_max_pct, moistureMaxPct: r.moisture_max_pct, source: r.source, sourceUrl: r.source_url,
      } : null;
      const treats = [...(S.settings.treats || []).filter(t => t.name.toLowerCase() !== name.toLowerCase()), { name, kcal: C.round(kcal, 1), ...(nutrition ? { nutrition } : {}) }];
      await save({ kind: 'settings', ...settingsRec({ ...S.settings, treats }) }, 'Saved as a quick-pick');
      row = { ...row, pick: S.settings.treats.findIndex(t => t.name === name), count: 1 };
    }
    const empty = S.feed.snacks.findIndex(x => !x.fruit && !x.desc && !x.kcal);
    if (empty >= 0) S.feed.snacks[empty] = row; else S.feed.snacks.push(row);
    lookupReset();
    render();
  },
  'snack-fruit': el => {
    const key = el.dataset.k; if (!FRUITS[key]) return;
    const existing = S.feed.snacks.find(x => x.fruit === key);
    if (existing) Object.assign(existing, fruitRow(key, num(existing.grams) + FRUITS[key].g));
    else {
      const next = fruitRow(key, FRUITS[key].g);
      const i = S.feed.snacks.findIndex(x => !x.fruit && !x.desc && !x.kcal);
      if (i >= 0) S.feed.snacks[i] = next; else S.feed.snacks.push(next);
    }
    render();
  },
  'snack-add': () => { S.feed.snacks.push({ desc: '', kcal: '' }); render(); },
  'snack-del': el => { S.feed.snacks.splice(Number(el.dataset.idx), 1); if (!S.feed.snacks.length) S.feed.snacks.push({ desc: '', kcal: '' }); render(); },
  'snack-pick': el => {
    const i = Number(el.dataset.i), t = S.settings.treats[i];
    const row = S.feed.snacks.find(x => x.pick === i);
    const count = (row?.count || 0) + 1;
    const next = { pick: i, count, desc: count > 1 ? `${count}× ${t.name}` : t.name, kcal: C.round(num(t.kcal) * count, 1) };
    if (row) Object.assign(row, next);
    else {
      const empty = S.feed.snacks.find(x => !x.desc && !x.kcal);
      if (empty) Object.assign(empty, next); else S.feed.snacks.push(next);
    }
    render();
  },
  async 'feed-save'() {
    const f = S.feed, c = feedCalc();
    if (c.total <= 0) { toast('Nothing to save yet'); return; }
    const time = f.time ? new Date(f.time) : new Date();
    let data;
    if (!c.snack && c.home <= 0 && !confirm('No home-cooked food entered (kibble only). Save anyway?')) return;
    if (c.snack) {
      data = { time: time.toISOString(), mealType: 'Snack', snacks: c.snacks, snackKcal: C.round(c.snackKcal, 1), totalKcal: C.round(c.snackKcal, 1), notes: f.notes, by: S.user?.email || null };
    } else {
      if (c.status === 'off' && !confirm('This mix failed a safety check, so the supplement amount may not balance it. Save anyway?')) return;
      if (MAIN_MEALS.includes(f.mealType) && mealsOn(C.todayStr(time)).some(m => m.data.mealType === f.mealType && m.id !== f.editId)
        && !confirm(`${f.mealType} is already logged for that day. Log another?`)) return;
      data = {
        time: time.toISOString(), mealType: f.mealType, source: f.source,
        batchId: c.batch ? c.batch.id : null, planId: f.planId || null,
        title: c.title, proteins: c.proteins, templateId: c.e.rateSource === 'verified' ? c.e.template.id : (f.templateId || null),
        portion: C.round(c.portion, 1),
        items: c.e.rows,
        homeKcal: C.round(c.home, 1), supplement: C.round(c.supp, 2), product: S.settings.supplementProduct,
        rateSource: c.rateSource, evalStatus: c.status,
        kibbleGrams: C.round(kibFromUnit(f.kibble), 1), kibbleKcal: C.round(c.kibbleKcal, 1),
        mixerGrams: num(f.mixer) || 0, mixerKcal: C.round(c.mixerKcal, 1), mixerName: num(f.mixer) ? mixerShort() : null,
        addons: C.ADDON_KEYS.filter(k => num(f.addons?.[k]) > 0).map(k => ({ key: k, qty: num(f.addons[k]) })),
        addonKcal: C.round(c.addonKcal, 1), epaDha: Math.round(c.epaDha),
        totalKcal: C.round(c.total, 1), notes: f.notes, by: S.user?.email || null,
      };
    }
    if (f.editId) Object.assign(data, { by: f.editBy ?? data.by, editedBy: S.user?.email || null, editedAt: new Date().toISOString() });
    const msg = f.editId ? (c.snack ? 'Changes saved' : `Changes saved · ${fmt(c.supp, 2)} g ${productLabel()}`)
      : c.snack ? 'Snack saved' : `Saved · give ${fmt(c.supp, 2)} g ${productLabel()}`;
    await save({ ...(f.editId ? { id: f.editId } : {}), kind: 'meal', day: C.todayStr(time), data }, msg);
    S.feed = null;
    go('today');
  },
  'cook-reset': () => { initCook(null, S.cook?.days); render(); },
  'cook-days': el => {
    const nd = Number(el.dataset.v), od = S.cook.days;
    if (S.cook.items.some(i => num(i.grams) > 0)) {
      S.cook.items = S.cook.items.map(i => ({ ...i, grams: i.grams === '' ? '' : C.round(num(i.grams) * nd / od, num(i.grams) * nd / od < 5 ? 2 : 0) }));
    }
    S.cook.days = nd;
    render();
  },
  'cook-this': el => { initCook(el.dataset.id, S.cook?.days); go('cook'); },
  async 'cook-save'() {
    const c = cookCalc(), e = c.e;
    if (e.kcal <= 0) { toast('Enter the cooked amounts first'); return; }
    if (e.status === 'off' && !confirm('This batch failed a safety check (see the red box). Save anyway?')) return;
    const data = {
      title: e.rateSource === 'verified' ? e.template.title : 'Custom: ' + mixTitle(e.rows),
      templateId: e.rateSource === 'verified' ? e.template.id : null,
      proteins: proteinsOf(e.rows), days: S.cook.days,
      items: e.rows, kcal: C.round(e.kcal, 1), mixGrams: C.round(c.mixGrams, 1),
      kcalPerGram: c.kcalPerGram, rate: e.rate, rateSource: e.rateSource, product: S.settings.supplementProduct,
      evalStatus: e.status, checks: e.checks.map(x => x.text), status: 'active',
      notes: S.cook.notes, by: S.user?.email || null,
    };
    await save({ kind: 'batch', day: C.todayStr(), data }, 'Batch saved. Choose it under "Start from" in Plan or Feed.');
    S.cook = null;
    S.feed = null;
    go('plan');
  },
  async 'batch-done'(el) {
    const b = S.batches.find(x => x.id === el.dataset.id);
    if (!b) return;
    await save({ id: b.id, kind: 'batch', day: b.day, data: { ...b.data, status: 'done' } }, 'Batch marked finished');
    if (S.feed?.batchId === b.id) S.feed.batchId = '';
    render();
  },
  'recipe-filter': el => { S.recipeFilter = el.dataset.v; render(); },
  hist: el => { S.historyDay = C.addDays(S.historyDay, Number(el.dataset.d)); render(); },
  'trend-days': el => { S.trendDays = Number(el.dataset.v); render(); },
  'stool-score': el => { S.stool.score = Number(el.dataset.v); render(); },
  'stool-set': el => { S.stool[el.dataset.k] = el.dataset.v; render(); },
  'stool-extra': el => {
    const v = el.dataset.v, x = S.stool.extras;
    S.stool.extras = x.includes(v) ? x.filter(y => y !== v) : [...x, v];
    render();
  },
  async 'stool-save'(el) {
    const st = S.stool;
    if (st.score == null) { toast('Pick a consistency (or "Not sure")'); return; }
    el.disabled = true;
    try {
      const time = st.time ? new Date(st.time) : new Date();
      const day = C.todayStr(time);
      const data = {
        type: 'stool', time: time.toISOString(), score: st.score || null,
        color: st.color, mucus: st.mucus, blood: st.blood, effort: st.effort, extras: st.extras,
        notes: st.notes, by: S.user?.email || null,
      };
      if (st.file) {
        setSync('Uploading photo…');
        const blob = await compressImage(st.file, store.photoMaxDim);
        Object.assign(data, await store.uploadPhoto(blob, `${day}/${uid()}.jpg`));
      }
      await save({ kind: 'health', day, data }, 'Stool logged');
      initStool();
      render();
      window.scrollTo(0, document.body.scrollHeight);
    } catch (e) {
      toast('Could not save: ' + (e.message || e));
    } finally {
      if (el.isConnected) el.disabled = false;
    }
  },
  'treat-add': () => { $('#treat-rows').insertAdjacentHTML('beforeend', treatRow({ name: '', kcal: '' }, Date.now())); },
  'treat-del': el => el.closest('.treat-edit').remove(),
  async 'ing-del'(el) {
    const ci = { ...(S.settings.customIngredients || {}) };
    delete ci[el.dataset.k];
    await save({ kind: 'settings', ...settingsRec({ ...S.settings, customIngredients: ci }) }, 'Removed');
    render();
  },
  'export-csv': () => {
    const rows = [['date', 'time', 'meal', 'by', 'what', 'proteins', 'home_g', 'home_kcal', 'balance_it_g', 'amount_type', 'kibble_g', 'kibble_kcal', 'mixer_g', 'mixer_kcal', 'addons', 'addon_kcal', 'epa_dha_mg', 'snack_kcal', 'total_kcal', 'check', 'notes']];
    for (const m of S.meals.slice().sort((a, b) => (a.data.time || '').localeCompare(b.data.time || ''))) {
      const d = m.data;
      const what = d.mealType === 'Snack' ? (d.snacks || []).map(s => s.desc).join('; ') : (d.title || d.recipeTitle);
      rows.push([m.day, d.time ? timeOf(d.time) : '', d.mealType, who(d.by), what, (d.proteins || []).join('; '), d.portion, d.homeKcal, d.supplement, d.rateSource, C.round(kibGramsOf(d), 1), d.kibbleKcal, d.mixerGrams, d.mixerKcal, addonList(addonQtyOf(d)), d.addonKcal, d.epaDha, num(d.snackKcal) + num(d.treatKcal), d.totalKcal, d.evalStatus, d.notes]);
    }
    download('chibii-meals.csv', rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv');
  },
  async 'export-json'() {
    const out = {};
    for (const k of ['settings', 'meal', 'batch', 'weight', 'health', 'recipe', 'plan']) out[k] = await store.list(k);
    download('chibii-data.json', JSON.stringify(out, null, 2), 'application/json');
  },
  async signout() { await store.signOut(); S.user = null; $('#main').innerHTML = loginHTML(); },
};

function settingsRec(data) { return { id: '00000000-0000-0000-0000-000000000001', day: null, data }; }

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const CHANGE = {
  async 'lookup-photo'(el) {
    const L = lookupState(); L.photos ||= [];
    const files = [...(el.files || [])]; if (!files.length) return;
    const room = MAX_LOOKUP_PHOTOS - L.photos.length;
    if (files.length > room) toast(`Up to ${MAX_LOOKUP_PHOTOS} photos: added the first ${Math.max(room, 0)}`);
    try {
      L.busy = files.length > 1 ? 'Preparing the photos…' : 'Preparing the photo…'; L.error = null; render();
      for (const file of files.slice(0, Math.max(room, 0))) {
        const blob = await compressImage(file, 1600);
        L.photos.push({ b64: await blobToBase64(blob), url: URL.createObjectURL(blob) });
      }
    } catch (e) { L.error = e.message || String(e); }
    L.busy = null; render();
  },
  'vary-base': el => {
    const base = INGREDIENTS[el.value];
    S.vary = { ...varyDefaults(), key: S.vary?.key || null, name: S.vary?.key ? S.vary.name : '', base: base ? el.value : '' };
    if (base && !DRY_BASES[el.value]) S.vary.method = (COOK_METHODS[base.role] || COOK_METHODS.veg)[0][0];
    render();
  },
  'vary-liquid': el => { varyState().liquids[Number(el.dataset.idx)].broth = el.value; render(); },
  'vary-fat': el => {
    const V = varyState(); V.fat = el.value;
    if (V.fat && !num(V.fatAmt)) V.fatAmt = 1;
    if (V.fat && !num(V.keep)) V.keep = C.methodInfo(INGREDIENTS[V.base]?.role, V.method)?.[3] || (DRY_BASES[V.base] ? 1 : 0.75);
    render();
  },
  'vary-unit': el => { varyState().fatUnit = el.value === 'tbsp' ? 'tbsp' : 'tsp'; render(); },
  'vary-keep': el => { varyState().keep = num(el.value) || 1; render(); },
  'mix-template': el => {
    if (!el.value) return;
    const scope = el.dataset.scope, d = draftOf(scope);
    const kcal = scope === 'cook' ? plan().home * S.cook.days : plan().perMeal.home;
    if (el.value.startsWith('batch:')) {
      const b = batchById(el.value.slice(6));
      if (!b) return;
      d.items = batchItems(b, kcal);
      d.templateId = b.data.templateId || null;
      d.batchId = b.id;
      render();
      toast(`Filled with a ${fmt(kcal)} kcal portion of "${b.data.title || 'batch'}".`);
      return;
    }
    const r = recipeById(el.value);
    d.items = newMixItems(r, kcal);
    d.templateId = r.id;
    if ('batchId' in d) d.batchId = '';
    render();
    toast(`Filled from "${r.title}". Adjust as needed.`);
  },
  'mix-key': el => {
    const d = draftOf(el.dataset.scope);
    d.items[Number(el.dataset.idx)].key = el.value;
    render();
  },
  async 'stool-photo'(el) {
    const file = el.files?.[0];
    if (!file) return;
    S.stool.file = file;
    S.stool.preview = URL.createObjectURL(file);
    render();
  },
};

const LIVE = {
  feed: el => { S.feed[el.name] = el.value; $('#feed-calc').innerHTML = feedCalcHTML(); },
  addon: el => { (S.feed.addons ||= {})[el.dataset.k] = el.value; $('#feed-calc').innerHTML = feedCalcHTML(); },
  cook: el => { S.cook[el.name] = el.value; $('#cook-calc').innerHTML = cookCalcHTML(); },
  mix: el => {
    const d = draftOf(el.dataset.scope);
    d.items[Number(el.dataset.idx)].grams = el.value;
    rerenderCalc(el.dataset.scope);
  },
  lookup: el => {
    const L = lookupState();
    L[el.name] = el.value;
    const kpk = L.result?.kcal_per_kg;
    if (el.name === 'grams' && kpk > 0) {
      L.kcal = num(el.value) > 0 ? C.round(num(el.value) * kpk / 1000, 1) : '';
      const k = $('#lk-kcal'); if (k) k.value = L.kcal;
    }
  },
  snack: el => {
    const i = Number(el.dataset.idx), row = S.feed.snacks[i];
    if (row.fruit) {
      Object.assign(row, fruitRow(row.fruit, el.value));
      const k = $(`#snack-kcal-${i}`); if (k) k.textContent = `${fmt(row.kcal, 1)} kcal`;
      $('#feed-calc').innerHTML = feedCalcHTML();
      return;
    }
    row[el.name] = el.value;
    delete row.pick; delete row.count; // typed by hand: no longer a quick-pick counter
    $('#feed-calc').innerHTML = feedCalcHTML();
  },
  vary: el => {
    const V = varyState();
    if (el.name === 'cups') V.liquids[Number(el.dataset.idx)].cups = el.value;
    else V[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    const out = $('#vary-out'); if (out) out.innerHTML = varyOutHTML();
    const nm = $('#vary-name'); if (nm) nm.placeholder = varyAutoName(V);
  },
  stool: el => { S.stool[el.name] = el.value; },
  plan: el => {
    S.planEdit[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    if (el.name === 'kibble' || el.name === 'mixer') $('#plan-calc').innerHTML = planCalcHTML();
  },
};

const FORMS = {
  async 'login-form'(fd) {
    try {
      S.user = await store.signIn(fd.get('email'), fd.get('password'));
      await startApp();
    } catch (e) {
      $('#main').innerHTML = loginHTML(e.message || 'Sign-in failed');
    }
  },
  async 'weight-form'(fd) {
    const kg = num(fd.get('kg'));
    if (kg < 10 || kg > 60) { toast('Enter a weight in kg'); return; }
    await save({ kind: 'weight', day: fd.get('day'), data: { kg, by: S.user?.email || null } }, 'Weight saved');
    render();
  },
  async 'health-form'(fd) {
    const data = {
      type: 'symptom', vomit: fd.get('vomit') === 'on', time: new Date(fd.get('day') + 'T' + new Date().toTimeString().slice(0, 5)).toISOString(),
      appetite: fd.get('appetite') || null, energy: fd.get('energy') || null, notes: fd.get('notes') || '', by: S.user?.email || null,
    };
    if (!data.vomit && !data.appetite && !data.energy && !data.notes) { toast('Nothing to save'); return; }
    await save({ kind: 'health', day: fd.get('day'), data }, 'Saved');
    render();
  },
  async 'settings-form'(fd, form) {
    const s = { ...S.settings };
    for (const k of ['dailyKcalTarget', 'treatKcalAllowance', 'kibbleKcalPerKg', 'targetWeightKg']) s[k] = num(fd.get(k));
    s.kibbleGramsPerMeal = C.round(kibFromUnit(fd.get('kibblePerMeal')), 1);
    s.kibbleUnit = fd.get('kibbleUnit') === 'oz' ? 'oz' : 'g';
    s.mixerName = (fd.get('mixerName') || '').trim() || DEFAULT_SETTINGS.mixerName;
    s.mixerKcalPerKg = num(fd.get('mixerKcalPerKg')) || DEFAULT_SETTINGS.mixerKcalPerKg;
    s.addons = {
      grizzly: { breakfast: num(fd.get('ad-grizzly-breakfast')), dinner: num(fd.get('ad-grizzly-dinner')), tspPerPump: num(fd.get('ad-grizzly-tpp')) || 0.7 },
      broth: { breakfast: num(fd.get('ad-broth-breakfast')), dinner: num(fd.get('ad-broth-dinner')), product: BROTHS[fd.get('ad-broth-product')] ? fd.get('ad-broth-product') : 'brutus_chicken' },
      dasuquin: { ...(S.settings.addons?.dasuquin || {}), breakfast: 0, dinner: 0 }, // logged as a snack now
    };
    for (const k of ['kibbleName', 'supplementProduct', 'vetTargetRange', 'healthNotes']) s[k] = fd.get(k) ?? s[k];
    s.homeCookPct = Math.min(100, Math.max(0, s.homeCookPct));
    s.mealsPerDay = 2;
    if (s.dailyKcalTarget < 300 || s.kibbleKcalPerKg < 1000) { toast('Check the calorie numbers'); return; }
    s.treats = [...form.querySelectorAll('.treat-edit')].map(r => ({
      name: r.querySelector('[name="treat-name"]').value.trim(),
      kcal: num(r.querySelector('[name="treat-kcal"]').value),
    })).filter(t => t.name);
    if (s.treats.some(t => ALLERGY.test(t.name))) toast('Heads up: Chibii is allergic to blueberries');
    await save({ kind: 'settings', ...settingsRec(s) }, 'Settings saved');
    S.feed = null; S.cook = null; S.planEdit = null;
    render();
  },
  async 'ing-form'(fd) {
    const name = fd.get('name').trim();
    if (ALLERGY.test(name)) { toast('Chibii is allergic to blueberries'); return; }
    const key = 'custom_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
    const v = { name, short: name, role: fd.get('role'), kcal: num(fd.get('kcal')), protein: num(fd.get('protein')), fat: num(fd.get('fat')), carb: num(fd.get('carb')), la: num(fd.get('la')), rateRef: fd.get('rateRef') || null };
    const ci = { ...(S.settings.customIngredients || {}), [key]: v };
    await save({ kind: 'settings', ...settingsRec({ ...S.settings, customIngredients: ci }) }, 'Ingredient added');
    render();
  },
  async 'custom-recipe'(fd) {
    const items = [];
    for (let i = 0; i < 8; i++) {
      const k = fd.get('ing' + i), g = num(fd.get('g' + i));
      if (k && g > 0) items.push([k, g]);
    }
    const bic = num(fd.get('bic'));
    if (!items.some(([k]) => ing(k)?.role === 'protein') || bic <= 0) { toast('Need at least one protein and the Balance IT grams'); return; }
    const recipe = {
      id: 'custom-' + Date.now(), title: fd.get('title').trim(), protein: fd.get('protein').trim() || 'Custom',
      tier: fd.get('tier'), balanceItId: fd.get('balanceItId').trim() || null, bic, items, note: fd.get('note') || '',
    };
    recipe.statedKcal = C.round(C.itemsKcal(items, S.settings));
    await save({ kind: 'recipe', day: C.todayStr(), data: recipe }, 'Recipe saved');
    S.recipePrefill = null;
    render();
  },
};

// ---------------- wiring ----------------
function wire() {
  $('#tabbar').addEventListener('click', e => {
    const b = e.target.closest('button[data-tab]');
    if (b) go(b.dataset.tab);
  });
  const main = $('#main');
  main.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el || !ACTIONS[el.dataset.action]) return;
    e.preventDefault();
    Promise.resolve(ACTIONS[el.dataset.action](el, e)).catch(err => console.error(err));
  });
  main.addEventListener('change', e => {
    const el = e.target.closest('[data-action-change]');
    if (el && CHANGE[el.dataset.actionChange]) Promise.resolve(CHANGE[el.dataset.actionChange](el)).catch(err => console.error(err));
  });
  main.addEventListener('input', e => {
    const el = e.target.closest('[data-live]');
    if (el && LIVE[el.dataset.live]) LIVE[el.dataset.live](el);
  });
  main.addEventListener('submit', e => {
    const form = e.target;
    if (!FORMS[form.id]) return;
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    if (btn) btn.disabled = true;
    Promise.resolve(FORMS[form.id](new FormData(form), form))
      .catch(err => console.error(err))
      .finally(() => { if (btn?.isConnected) btn.disabled = false; });
  });
  window.addEventListener('hashchange', () => {
    const t = location.hash.slice(1);
    if (VIEWS[t] && t !== S.tab && S.user) go(t);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && S.user) scheduleReload();
  });
}

async function startApp() {
  try {
    await loadAll();
  } catch (e) {
    console.error(e);
    $('#main').innerHTML = `<section class="card"><div class="alert bad">Could not load data: ${esc(e.message || e)}</div><p class="small">If you just set up Supabase, check that your email is in <code>household_members</code> and that schema.sql ran without errors.</p></section>`;
    return;
  }
  store.subscribe(scheduleReload);
  const t = location.hash.slice(1);
  S.tab = VIEWS[t] ? t : 'today';
  render();
}

async function boot() {
  wire();
  await initStore();
  if (store.mode === 'local') {
    $('#banner').innerHTML = '<div class="alert warn small">Demo mode: data is saved only on this device. See README.md to connect Supabase for shared use.</div>';
  }
  S.user = await store.getUser();
  store.onAuthChange(u => { S.user = u; });
  if (!S.user) { $('#main').innerHTML = loginHTML(); return; }
  await startApp();
}

boot().catch(e => {
  console.error(e);
  $('#main').innerHTML = `<div class="alert bad">Failed to start: ${esc(e.message || e)}</div>`;
});
