// Data layer. Uses Supabase when js/config.js is filled in; otherwise falls back to
// this browser's localStorage ("demo mode") so the app can be tried before setup.
import { CONFIG } from './config.js';

const SETTINGS_ID = '00000000-0000-0000-0000-000000000001';
const LS_KEY = 'chibii-feeding-records-v1';

function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

// ---------- local (demo) backend ----------
class LocalBackend {
  constructor() { this.mode = 'local'; this.listeners = new Set(); }
  read() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch { return []; }
  }
  write(rows) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(rows)); } catch (e) { console.warn('localStorage write failed', e); }
  }
  async getUser() { return { email: 'demo@local' }; }
  async signIn() { return { email: 'demo@local' }; }
  async signOut() {}
  onAuthChange() {}
  async list(kind, { from, to } = {}) {
    return this.read()
      .filter(r => r.kind === kind && (!from || (r.day && r.day >= from)) && (!to || (r.day && r.day <= to)))
      .sort((a, b) => (b.day || '').localeCompare(a.day || '') || (b.created_at || '').localeCompare(a.created_at || ''));
  }
  async save(rec) {
    const rows = this.read();
    const now = new Date().toISOString();
    const i = rows.findIndex(r => r.id === rec.id);
    if (i >= 0) rows[i] = { ...rows[i], ...rec, updated_at: now };
    else rows.push({ id: rec.id || uuid(), created_at: now, updated_at: now, created_by: 'demo@local', ...rec });
    this.write(rows);
    return rows[i >= 0 ? i : rows.length - 1];
  }
  async remove(id) { this.write(this.read().filter(r => r.id !== id)); }
  subscribe() {}
  // Demo mode keeps a small inline copy of the photo in the record itself.
  get photoMaxDim() { return 480; }
  async uploadPhoto(blob) {
    const dataUrl = await new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result);
      fr.onerror = rej;
      fr.readAsDataURL(blob);
    });
    return { photoData: dataUrl };
  }
  async photoUrl() { return null; }
  async removePhoto() {}
  // Demo mode has no server, so snack lookup returns a fixed sample result.
  async lookupSnack({ mode, query, images }) {
    await new Promise(r => setTimeout(r, 600));
    return {
      found: true, brand: 'Demo Brand', product_name: (mode === 'photo' ? `Label photo sample (${images?.length || 1} photo${images?.length > 1 ? 's' : ''})` : (query || 'Sample treat')) + ' (demo result)',
      kcal_per_piece: 3, piece_label: 'treat', kcal_per_kg: 3000, piece_weight_g: 1,
      protein_min_pct: 10, fat_min_pct: 7, fiber_max_pct: 3, moisture_max_pct: 25,
      ingredients: 'Chicken, potatoes, vegetable glycerin, …', contains_blueberry: false,
      source: 'other site', source_url: null, confidence: 'low',
      notes: 'Demo mode: this is a made-up sample. Real lookups work once signed in.',
    };
  }
}

// ---------- Supabase backend ----------
class SupabaseBackend {
  constructor(client) { this.mode = 'supabase'; this.sb = client; this.channel = null; }
  async getUser() {
    const { data } = await this.sb.auth.getSession();
    return data.session?.user || null;
  }
  async signIn(email, password) {
    const { data, error } = await this.sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.user;
  }
  async signOut() { await this.sb.auth.signOut(); }
  onAuthChange(cb) { this.sb.auth.onAuthStateChange((_e, session) => cb(session?.user || null)); }
  async list(kind, { from, to } = {}) {
    let q = this.sb.from('records').select('*').eq('kind', kind);
    if (from) q = q.gte('day', from);
    if (to) q = q.lte('day', to);
    q = q.order('day', { ascending: false, nullsFirst: false }).order('created_at', { ascending: false }).limit(2000);
    const { data, error } = await q;
    if (error) throw error;
    return data;
  }
  async save(rec) {
    const row = { ...rec, updated_at: new Date().toISOString() };
    if (!row.id) row.id = uuid();
    delete row.created_at;
    delete row.created_by;
    const { data, error } = await this.sb.from('records').upsert(row).select().single();
    if (error) throw error;
    return data;
  }
  async remove(id) {
    const { error } = await this.sb.from('records').delete().eq('id', id);
    if (error) throw error;
  }
  // Photos go to a PRIVATE storage bucket; the app shows them via short-lived signed links.
  get photoMaxDim() { return 1280; }
  async uploadPhoto(blob, path) {
    const { error } = await this.sb.storage.from('stool-photos').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
    if (error) throw error;
    return { photoPath: path };
  }
  async photoUrl(path) {
    const { data, error } = await this.sb.storage.from('stool-photos').createSignedUrl(path, 3600);
    if (error) { console.warn(error); return null; }
    return data.signedUrl;
  }
  // Snack lookup runs in the "snack-lookup" Edge Function (it holds the Anthropic API key).
  async lookupSnack(payload) {
    const { data, error } = await this.sb.functions.invoke('snack-lookup', { body: payload });
    if (error) {
      let msg = '';
      try { msg = (await error.context.json()).error; } catch { /* not JSON */ }
      if (!msg && /not found|404/i.test(error.message)) msg = "Snack lookup isn't set up yet (the snack-lookup function isn't deployed).";
      throw new Error(msg || error.message || 'Lookup failed');
    }
    return data.result;
  }
  async removePhoto(path) {
    if (path) await this.sb.storage.from('stool-photos').remove([path]);
  }
  subscribe(cb) {
    if (this.channel) return;
    this.channel = this.sb.channel('records-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'records' }, () => cb())
      .subscribe();
  }
}

export let store = null;

export async function initStore() {
  const demo = new URLSearchParams(location.search).has('demo'); // ?demo forces local demo mode (for testing)
  if (!demo && CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY) {
    const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/+esm');
    const client = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
    store = new SupabaseBackend(client);
  } else {
    store = new LocalBackend();
  }
  return store;
}

export async function loadSettings(defaults) {
  const rows = await store.list('settings');
  const row = rows.find(r => r.id === SETTINGS_ID) || rows[0];
  return { ...defaults, ...(row?.data || {}) };
}

export async function saveSettings(data) {
  return store.save({ id: SETTINGS_ID, kind: 'settings', day: null, data });
}
