#!/usr/bin/env node
/*
  scripts/build-data.mjs: genera actors-data.js (nella radice del progetto)
  per Ciak! usando l'API di TMDB.

  Uso, dalla radice del progetto (Node 18 o superiore):
    TMDB_KEY=la_tua_chiave node scripts/build-data.mjs
    (Windows PowerShell:  $env:TMDB_KEY="la_tua_chiave"; node scripts/build-data.mjs)

  TMDB_KEY può essere la "API Key" (v3) oppure il "API Read Access Token" (v4):
  si ottengono gratis da https://www.themoviedb.org/settings/api

  La chiave serve solo a questo script: NON viene scritta nel file generato
  e non finisce nell'app.

  Opzioni (variabili d'ambiente, tutte facoltative):
    ACTORS=300          quanti attori tenere
    POPULAR_PAGES=40    quante pagine di persone popolari scandire (20 per pagina, circa 800 candidati)
    MAX_FILMS=60        film massimi per attore (usati dal controllo del solitario e dai filtri)
    MIN_VOTES=500       voti minimi di un film per essere incluso (taglia i film sconosciuti)
    MAX_ORDER=10        posizione massima nel cast (taglia cameo e particine)
    NO_EXTRAS=1         non aggiungere gli attori italiani della lista EXTRA_NAMES
    OUT=percorso        file di uscita (default: actors-data.js nella radice del progetto)
*/
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const KEY = process.env.TMDB_KEY;
if (!KEY) {
  console.error("Manca TMDB_KEY. Esempio:  TMDB_KEY=xxxx node scripts/build-data.mjs");
  process.exit(1);
}
const BASE = process.env.TMDB_BASE || "https://api.themoviedb.org/3";
const num = (v, d) => (Number.isFinite(+v) && +v > 0 ? +v : d);
const CFG = {
  actors: num(process.env.ACTORS, 300),
  popularPages: num(process.env.POPULAR_PAGES, 40),
  maxFilms: num(process.env.MAX_FILMS, 60),
  minVotes: num(process.env.MIN_VOTES, 500),
  maxOrder: num(process.env.MAX_ORDER, 10),
  minFilms: 6,
  concurrency: 8,
  out: process.env.OUT || fileURLToPath(new URL("../actors-data.js", import.meta.url))
};

/* Attori che vogliamo comunque nel mazzo (TMDB tende a privilegiare i nomi di tendenza). */
const EXTRA_NAMES = process.env.NO_EXTRAS ? [] : [
  "Roberto Benigni", "Checco Zalone", "Alberto Sordi", "Totò", "Sophia Loren", "Marcello Mastroianni",
  "Monica Bellucci", "Toni Servillo", "Bud Spencer", "Terence Hill", "Massimo Troisi", "Carlo Verdone",
  "Pierfrancesco Favino", "Paolo Villaggio", "Vittorio Gassman", "Paola Cortellesi", "Adriano Celentano",
  "Claudia Cardinale", "Gian Maria Volonté", "Nino Manfredi", "Ugo Tognazzi", "Anna Magnani"
];

const sleep = ms => new Promise(r => setTimeout(r, ms));
const isToken = KEY.length > 40;

async function api(path, params = {}) {
  const url = new URL(BASE + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  if (!isToken) url.searchParams.set("api_key", KEY);
  const headers = isToken ? { Authorization: "Bearer " + KEY, accept: "application/json" } : { accept: "application/json" };
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(url, { headers });
    if (res.status === 429) { await sleep((Number(res.headers.get("retry-after")) || 1) * 1000); continue; }
    if (res.status >= 500) { await sleep(500 * (attempt + 1)); continue; }
    if (res.status === 401) throw new Error("Chiave non valida (401). Controlla TMDB_KEY.");
    if (!res.ok) throw new Error(res.status + " su " + path);
    return res.json();
  }
  throw new Error("Troppi tentativi su " + path);
}

async function mapPool(items, n, fn) {
  const out = new Array(items.length).fill(null);
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) {
      const k = i++;
      try { out[k] = await fn(items[k], k); }
      catch (e) { if (/401/.test(e.message)) throw e; console.warn("  saltato:", items[k].name, "-", e.message); }
    }
  }));
  return out;
}

const clean = s => String(s || "").replace(/\|/g, "/").replace(/\s+/g, " ").trim();

function buildFilms(credIt, credEn) {
  const today = new Date().toISOString().slice(0, 10);
  const english = new Map((credEn?.cast || []).map(c => [c.id, c.title]));
  const seen = new Set();
  const films = [];
  for (const c of credIt?.cast || []) {
    if (seen.has(c.id)) continue;
    if (c.adult || !c.release_date || c.release_date > today) continue;
    if ((c.vote_count || 0) < CFG.minVotes) continue;
    if ((c.order ?? 99) >= CFG.maxOrder) continue;
    if ((c.genre_ids || []).some(g => g === 99 || g === 10770)) continue;       // documentari, film TV
    if (/\b(self|himself|herself|archive|uncredited)\b/i.test(c.character || "")) continue;
    seen.add(c.id);
    // Posizioni fisse: [0] titolo italiano (TMDB it-IT), [1] titolo inglese (TMDB en-US), poi l'originale se diverso.
    // Sono i titoli del database, non traduzioni. Se due coincidono restano comunque entrambi.
    const it = clean(c.title), en = clean(english.get(c.id)) || it, orig = clean(c.original_title);
    const names = [it || en || orig, en || it || orig];
    if (orig && !names.some(n => n.toLowerCase() === orig.toLowerCase())) names.push(orig);
    const year = Number(String(c.release_date).slice(0, 4));
    if (names[0]) films.push({ votes: c.vote_count || 0, alias: names.join("|"), year, genres: (c.genre_ids || []).filter(Number.isInteger) });
  }
  films.sort((a, b) => b.votes - a.votes);
  return films.slice(0, CFG.maxFilms);
}

async function loadActor(p) {
  const [detail, credEn] = await Promise.all([
    api("/person/" + p.id, { language: "it-IT", append_to_response: "movie_credits" }),
    api("/person/" + p.id + "/movie_credits", { language: "en-US" })
  ]);
  const films = buildFilms(detail.movie_credits, credEn);
  return {
    id: p.id, forced: !!p.forced,
    name: clean(detail.name || p.name),
    photo: /^\/[\w-]+\.(jpg|jpeg|png|webp)$/i.test(detail.profile_path || "") ? detail.profile_path : null,   // solo il percorso: l'app costruisce l'indirizzo da image.tmdb.org
    type: /ital/i.test(detail.place_of_birth || "") ? "it" : "int",
    fame: films.slice(0, 10).reduce((s, f) => s + f.votes, 0),
    films: films.map(f => f.alias),
    meta: films.map(f => [f.year, f.genres])      // per ogni film: [anno, id dei generi TMDB], serve ai filtri
  };
}

async function main() {
  console.log("1/3 Cerco le persone più popolari…");
  const candidates = new Map();
  for (let page = 1; page <= CFG.popularPages; page++) {
    const data = await api("/person/popular", { language: "en-US", page });
    for (const r of data.results || []) {
      if (r.adult || r.known_for_department !== "Acting") continue;
      if (!candidates.has(r.id)) candidates.set(r.id, { id: r.id, name: r.name });
    }
  }
  for (const name of EXTRA_NAMES) {
    try {
      const data = await api("/search/person", { query: name, language: "it-IT" });
      const hit = (data.results || []).find(r => r.known_for_department === "Acting") || (data.results || [])[0];
      if (hit) candidates.set(hit.id, { id: hit.id, name: hit.name, forced: true });
      else console.warn("  non trovato su TMDB:", name);
    } catch (e) { console.warn("  ricerca fallita per", name, "-", e.message); }
  }
  const list = [...candidates.values()];
  console.log("   " + list.length + " candidati");

  console.log("2/3 Scarico le filmografie (può richiedere qualche minuto)…");
  let done = 0;
  const loaded = (await mapPool(list, CFG.concurrency, async p => {
    const a = await loadActor(p);
    if (++done % 25 === 0) console.log("   " + done + "/" + list.length);
    return a;
  })).filter(Boolean).filter(a => a.films.length >= (a.forced ? 4 : CFG.minFilms));

  console.log("3/3 Scelgo i più famosi…");
  const forced = loaded.filter(a => a.forced);
  const others = loaded.filter(a => !a.forced).sort((a, b) => b.fame - a.fame);
  const chosen = forced.concat(others.slice(0, Math.max(0, CFG.actors - forced.length)))
    .sort((a, b) => b.fame - a.fame);

  const payload = {
    source: "tmdb",
    generated: new Date().toISOString(),
    actors: chosen.map(a => [a.name, a.type, a.films, a.photo, a.meta])   // [nome, tipo, film, percorso foto TMDB o null, [anno, generi] per film]
  };
  const header = "/* Generato da build-data.mjs con l'API di TMDB. Non modificare a mano. */\n";
  await writeFile(CFG.out, header + "window.CIAK_DATA = " + JSON.stringify(payload) + ";\n", "utf8");

  const it = chosen.filter(a => a.type === "it").length;
  const withPhoto = chosen.filter(a => a.photo).length;
  console.log("\nFatto: " + chosen.length + " attori (" + it + " italiani, " + withPhoto + " con foto) in " + CFG.out);
  console.log("Ricorda l'attribuzione richiesta da TMDB: l'app la mostra già nella home.");
}

main().catch(e => { console.error("\nErrore: " + e.message); process.exit(1); });
