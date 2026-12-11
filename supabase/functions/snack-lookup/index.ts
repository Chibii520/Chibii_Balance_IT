// Chibii Meals: snack lookup (Supabase Edge Function "snack-lookup").
// Looks up a dog treat's calories and nutrition facts, either by brand/product name (Claude searches
// the web) or from up to 4 photos of the bag (Claude reads the label). Only signed-in household members can call it.
//
// Setup (once): Supabase Dashboard -> Edge Functions -> Secrets -> add ANTHROPIC_API_KEY.
// Then deploy this file as a function named "snack-lookup" (Dashboard editor, or `supabase functions deploy snack-lookup`).
import Anthropic from "npm:@anthropic-ai/sdk@1.14.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const CORS = {
  "Access-Control-Allow-Origin": "*", // every call still needs a household member's sign-in (checked below)
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const MAX_IMAGE_B64 = 6_000_000; // ~4.5 MB of JPEG per photo; the app sends ~0.2-0.8 MB
const MAX_IMAGES = 4;

const SYSTEM = `You help a household track calories for their dog: Chibii, an 8-year-old neutered male Golden Retriever (~31 kg) on a weight-loss plan, who is allergic to blueberries.
Find the calorie content and nutrition facts of one dog treat or snack product, then call report_treat exactly once.
- US dog treat labels carry a calorie statement ("kcal/kg" and usually "kcal per treat/piece/stick") and a guaranteed analysis (crude protein min, crude fat min, crude fiber max, moisture max). Report those numbers exactly as printed; never estimate a number that you did not find.
- Prefer the manufacturer's own product page, then a large retailer's listing (Chewy, Petco, PetSmart, Amazon). Make sure it is the same product, flavor and size the user named; if several sizes differ (e.g. small vs large biscuits), give the most likely one and say so in notes.
- If only kcal/kg is known, leave kcal_per_piece null and give piece_weight_g only if a source states it.
- Set contains_blueberry true if blueberries appear anywhere in the ingredients.
- Keep notes short and plain (one or two sentences).`;

const REPORT_TOOL = {
  name: "report_treat",
  description: "Report the treat's calories and nutrition facts. Call exactly once, with found=false if the product or its calories could not be found.",
  strict: true,
  input_schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      found: { type: "boolean", description: "True if the product and at least one calorie figure were found." },
      brand: { type: "string" },
      product_name: { type: "string", description: "Product name including flavor and size, as sold." },
      kcal_per_piece: { type: ["number", "null"], description: "Calories per treat/piece/stick, as stated by the source." },
      piece_label: { type: "string", description: "What one piece is called on the label, e.g. 'treat', 'stick', 'biscuit', 'chew'." },
      kcal_per_kg: { type: ["number", "null"] },
      piece_weight_g: { type: ["number", "null"], description: "Weight of one piece in grams, only if a source states it." },
      protein_min_pct: { type: ["number", "null"] },
      fat_min_pct: { type: ["number", "null"] },
      fiber_max_pct: { type: ["number", "null"] },
      moisture_max_pct: { type: ["number", "null"] },
      ingredients: { type: "string", description: "The ingredient list (first ~12 ingredients is enough), or empty." },
      contains_blueberry: { type: "boolean" },
      source: { type: "string", enum: ["label photo", "manufacturer site", "retailer site", "other site", "none"] },
      source_url: { type: ["string", "null"] },
      confidence: { type: "string", enum: ["high", "medium", "low"] },
      notes: { type: "string" },
    },
    required: ["found", "brand", "product_name", "kcal_per_piece", "piece_label", "kcal_per_kg", "piece_weight_g",
      "protein_min_pct", "fat_min_pct", "fiber_max_pct", "moisture_max_pct", "ingredients", "contains_blueberry",
      "source", "source_url", "confidence", "notes"],
  },
} as const;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return reply({ error: "Use POST." }, 405);

  // 1) Only signed-in household members (same rule as the database).
  const auth = req.headers.get("Authorization") ?? "";
  const apikey = req.headers.get("apikey") ?? Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, apikey, { global: { headers: { Authorization: auth } } });
  const { data: member, error: memberErr } = await sb.rpc("is_household");
  if (memberErr || member !== true) return reply({ error: "Sign in with a household account to look up snacks." }, 403);

  // 2) Validate the request.
  let body: { mode?: string; query?: string; image?: string; images?: unknown };
  try { body = await req.json(); } catch { return reply({ error: "Bad request." }, 400); }
  const mode = body.mode === "photo" ? "photo" : "name";
  const query = String(body.query ?? "").trim().slice(0, 200);
  const images = (Array.isArray(body.images) ? body.images : body.image ? [body.image] : []).map((x) => String(x ?? ""));
  if (mode === "name" && query.length < 3) return reply({ error: "Type the brand and product name." }, 400);
  if (mode === "photo" && images.length > MAX_IMAGES) return reply({ error: `Send at most ${MAX_IMAGES} photos.` }, 400);
  if (mode === "photo" && (!images.length || images.some((im) => !im || im.length > MAX_IMAGE_B64 || !/^[A-Za-z0-9+/=]+$/.test(im))))
    return reply({ error: "A photo could not be read. Try a smaller or clearer photo." }, 400);

  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) return reply({ error: "Snack lookup isn't set up yet: add ANTHROPIC_API_KEY in Supabase Edge Function secrets." }, 500);
  const client = new Anthropic({ apiKey });

  const userContent: Anthropic.Beta.BetaContentBlockParam[] = mode === "photo"
    ? [
      ...images.map((data) => ({ type: "image" as const, source: { type: "base64" as const, media_type: "image/jpeg" as const, data } })),
      { type: "text", text: `${images.length > 1 ? `These ${images.length} photos show the same dog treat package (for example front, back and close-ups)` : "This is a photo of a dog treat package"}${query ? ` (the user says: "${query}")` : ""}. Read the product name, calorie statement, guaranteed analysis and ingredients, combining what each photo shows, then call report_treat with source "label photo". If the calorie statement isn't visible in any photo, report found=false and say in notes which part of the bag to photograph.` },
    ]
    : [{ type: "text", text: `Look up this dog treat: "${query}". Search the web, then call report_treat.` }];

  const tools: Anthropic.Beta.BetaToolUnion[] = [
    ...(mode === "name" ? [{ type: "web_search_20260209", name: "web_search", max_uses: 5 } as Anthropic.Beta.BetaToolUnion] : []),
    REPORT_TOOL as unknown as Anthropic.Beta.BetaToolUnion,
  ];

  // 3) Ask Claude. Server-side web search can pause a long turn (pause_turn): resend to resume.
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: userContent }];
  try {
    for (let round = 0; round < 4; round++) {
      const res = await client.beta.messages.create({
        model: "claude-opus-5-5",
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default", // if a safety check declines, the API retries on a fallback model in the same call
        output_config: { effort: "medium" },
        system: SYSTEM,
        tools,
        messages,
      });
      if (res.stop_reason === "refusal") return reply({ error: "The lookup was declined. Try typing the name differently." }, 422);

      const call = res.content.find((b) => b.type === "tool_use" && b.name === "report_treat");
      if (call && call.type === "tool_use") return reply({ result: call.input });

      messages.push({ role: "assistant", content: res.content });
      if (res.stop_reason !== "pause_turn") {
        messages.push({ role: "user", content: "Please call report_treat now with what you found (found=false if nothing)." });
      }
    }
    return reply({ error: "The lookup didn't finish. Try again, or try a label photo." }, 504);
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) return reply({ error: "The Anthropic API key in Supabase secrets isn't valid." }, 500);
    if (err instanceof Anthropic.RateLimitError) return reply({ error: "Too many lookups right now. Try again in a minute." }, 429);
    if (err instanceof Anthropic.BadRequestError) { console.error(err.message); return reply({ error: "The lookup request was rejected: " + err.message }, 500); }
    if (err instanceof Anthropic.APIError) { console.error(err.status, err.message); return reply({ error: `Lookup service error (${err.status}). Try again.` }, 502); }
    console.error(err);
    return reply({ error: "Lookup failed. Try again." }, 500);
  }
});
