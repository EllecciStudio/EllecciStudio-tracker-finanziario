// VaultWatch · Ellecci Studio — prezzi pubblici per la sezione Investimenti (dal 25/12/2026).
// Risponde solo a chi ha fatto l'accesso (verify_jwt). Riceve soltanto simboli: mai quantità, importi o nomi. Non scrive niente nei registri.
// POST {azione:"prezzi", crypto:[{ex,sym}], titoli:["VWCE.DE"]} · {azione:"lista", ex} · {azione:"cerca", q}
type Mappa = Map<string, Record<string, number>>;
const ORIGINI = ["https://elleccistudio.github.io", "http://127.0.0.1:8765"];
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const memoria = new Map<string, [number, unknown]>();

async function json(url: string, ttl: number): Promise<any> {
  const h = memoria.get(url);
  if (h && Date.now() - h[0] < ttl * 1000) return h[1];
  const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: AbortSignal.timeout(9000) });
  if (!r.ok) { await r.body?.cancel(); throw new Error("risposta " + r.status); }
  const d = await r.json();
  memoria.set(url, [Date.now(), d]);
  if (memoria.size > 400) memoria.delete(memoria.keys().next().value!);
  return d;
}

const QUOTE = ["USDT", "USDC", "EUR", "USD"];
function aggiungi(m: Mappa, simbolo: string, prezzo: unknown) {
  const s = String(simbolo).toUpperCase().replace(/[-_/]/g, ""), p = Number(prezzo);
  if (!(p > 0)) return;
  for (const q of QUOTE) if (s.length > q.length && s.endsWith(q)) {
    const b = s.slice(0, -q.length), r = m.get(b) ?? {};
    r[q] = p; m.set(b, r); return;
  }
}
const tabella = (righe: [string, unknown][]) => { const m: Mappa = new Map(); for (const [s, p] of righe) aggiungi(m, s, p); return m; };

const EXCHANGE: Record<string, () => Promise<Mappa>> = {
  binance: async () => tabella((await json("https://data-api.binance.vision/api/v3/ticker/price", 8)).map((x: any) => [x.symbol, x.price])),
  bitget: async () => tabella((await json("https://api.bitget.com/api/v2/spot/market/tickers", 8)).data.map((x: any) => [x.symbol, x.lastPr])),
  bybit: async () => tabella((await json("https://api.bybit.com/v5/market/tickers?category=spot", 8)).result.list.map((x: any) => [x.symbol, x.lastPrice])),
  okx: async () => tabella((await json("https://www.okx.com/api/v5/market/tickers?instType=SPOT", 8)).data.map((x: any) => [x.instId, x.last])),
  kucoin: async () => tabella((await json("https://api.kucoin.com/api/v1/market/allTickers", 8)).data.ticker.map((x: any) => [x.symbol, x.last])),
  gate: async () => tabella((await json("https://api.gateio.ws/api/v4/spot/tickers", 8)).map((x: any) => [x.currency_pair, x.last])),
  mexc: async () => tabella((await json("https://api.mexc.com/api/v3/ticker/price", 8)).map((x: any) => [x.symbol, x.price])),
  bingx: async () => tabella((await json("https://open-api.bingx.com/openApi/spot/v1/ticker/24hr?timestamp=" + Math.floor(Date.now() / 8000) * 8000, 8)).data.map((x: any) => [x.symbol, x.lastPrice])),
  cryptocom: async () => tabella((await json("https://api.crypto.com/exchange/v1/public/get-tickers", 8)).result.data.map((x: any) => [x.i, x.a])),
  kraken: async () => {
    const [cop, pr] = await Promise.all([json("https://api.kraken.com/0/public/AssetPairs", 3600), json("https://api.kraken.com/0/public/Ticker", 8)]);
    return tabella(Object.entries(pr.result).map(([k, v]: any) => [String(cop.result[k]?.wsname ?? k).replace("XBT", "BTC").replace("XDG", "DOGE"), v.c?.[0]]));
  },
  coinbase: async () => {
    const [mon, cam] = await Promise.all([json("https://api.coinbase.com/v2/currencies/crypto", 3600), json("https://api.coinbase.com/v2/exchange-rates?currency=USD", 8)]);
    const m: Mappa = new Map();
    for (const c of mon.data) { const t = Number(cam.data.rates[c.code]); if (t > 0) m.set(String(c.code).toUpperCase(), { USD: 1 / t }); }
    return m;
  },
  bitunix: async () => {
    const l = await json("https://openapi.bitunix.com/api/spot/v1/common/coin_pair/list", 3600);
    const m: Mappa = new Map();
    for (const x of l.data) if (String(x.quote).toUpperCase() === "USDT") m.set(String(x.base).toUpperCase(), {});
    return m;
  },
};
const RISERVE = ["binance", "bitget", "gate", "mexc", "kucoin"];

async function euroPerUsdt(): Promise<number | null> {
  try { const r = (await EXCHANGE.binance()).get("EUR"); if (r?.USDT) return 1 / r.USDT; } catch { /* riserva sotto */ }
  try { const r = (await EXCHANGE.kraken()).get("USDT"); if (r?.EUR) return r.EUR; } catch { /* niente */ }
  return null;
}
function inUsdt(r: Record<string, number> | undefined, eur: number | null): number | null {
  if (!r) return null;
  return r.USDT ?? r.USDC ?? r.USD ?? (r.EUR && eur ? r.EUR / eur : null);
}
async function prezzoCrypto(ex: string, sym: string, eur: number | null) {
  if (sym === "USDT") return { p: 1, da: ex };
  if (ex === "bitunix") try {
    const r = await json("https://openapi.bitunix.com/api/spot/v1/market/last_price?symbol=" + encodeURIComponent(sym + "USDT"), 8), p = Number(r.data);
    if (p > 0) return { p, da: ex };
  } catch { /* riserva sotto */ }
  for (const e of [ex, ...RISERVE.filter((x) => x !== ex)]) {
    if (!EXCHANGE[e] || e === "bitunix") continue;
    try { const p = inUsdt((await EXCHANGE[e]()).get(sym), eur); if (p) return { p, da: e }; } catch { /* prova il prossimo */ }
  }
  return null;
}

async function quota(sym: string) {
  for (const host of ["query1", "query2"]) try {
    const d = await json(`https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=1d&range=5d`, 30), m = d.chart?.result?.[0]?.meta;
    if (m?.regularMarketPrice > 0) {
      const pence = m.currency === "GBp" || m.currency === "GBX", k = pence ? 100 : 1;
      return { p: m.regularMarketPrice / k, v: pence ? "GBP" : m.currency, t: m.regularMarketTime, nome: m.longName ?? m.shortName ?? null };
    }
  } catch { /* prova l'altro indirizzo */ }
  return null;
}
const RE_SYM = /^[A-Z0-9.\-=^]{1,24}$/i, RE_COIN = /^[A-Z0-9]{1,20}$/;

Deno.serve(async (req) => {
  const o = req.headers.get("origin") ?? "";
  const testa = { "Access-Control-Allow-Origin": ORIGINI.includes(o) ? o : ORIGINI[0], "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin", "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
  const fuori = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: testa });
  if (req.method === "OPTIONS") return new Response("ok", { headers: testa });
  // la piattaforma accetta anche la sola chiave pubblica dell'app: qui serve il gettone di una persona che ha fatto l'accesso
  try {
    const c = JSON.parse(atob((req.headers.get("authorization") ?? "").split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (c.role !== "authenticated" || c.exp * 1000 < Date.now()) throw 0;
  } catch { return fuori({ errore: "Accesso non fatto" }, 401); }
  if (req.method !== "POST") return fuori({ errore: "metodo non ammesso" }, 405);
  let c: any;
  try { c = await req.json(); } catch { return fuori({ errore: "richiesta non valida" }, 400); }
  try {
    if (c.azione === "lista") {
      if (!Object.hasOwn(EXCHANGE, c.ex)) return fuori({ errore: "exchange non in elenco" }, 400);
      return fuori({ monete: [...(await EXCHANGE[c.ex]()).keys()].filter((x) => RE_COIN.test(x)).sort() });
    }
    if (c.azione === "cerca") {
      const q = String(c.q ?? "").trim().slice(0, 60);
      if (q.length < 2) return fuori({ titoli: [] });
      const trova = async (x: string) => (await json("https://query2.finance.yahoo.com/v1/finance/search?newsCount=0&listsCount=0&quotesCount=20&q=" + encodeURIComponent(x), 600)).quotes ?? [];
      let r = await trova(q);
      // con un codice ISIN la ricerca dà una o due borse: si ricerca anche il nome trovato, per avere Milano e Francoforte
      if (/^[A-Z]{2}[A-Z0-9]{9}[0-9]$/i.test(q) && r[0]) try { const visti = new Set(r.map((x: any) => x.symbol)); r = [...r, ...(await trova(r[0].longname ?? r[0].shortname)).filter((x: any) => !visti.has(x.symbol))]; } catch { /* basta il primo elenco */ }
      return fuori({ titoli: r.filter((x: any) => x.symbol && ["ETF", "EQUITY", "MUTUALFUND", "BOND"].includes(x.quoteType)).map((x: any) => ({ sym: x.symbol, nome: x.longname ?? x.shortname ?? x.symbol, borsa: x.exchDisp ?? x.exchange ?? "", tipo: x.quoteType })) });
    }
    if (c.azione === "prezzi") {
      const cr = (Array.isArray(c.crypto) ? c.crypto : []).slice(0, 80).map((x: any) => ({ ex: String(x?.ex ?? "altro"), sym: String(x?.sym ?? "").toUpperCase() })).filter((x: any) => RE_COIN.test(x.sym));
      const ti = [...new Set((Array.isArray(c.titoli) ? c.titoli : []).slice(0, 50).map(String))].filter((x) => RE_SYM.test(x as string)) as string[];
      const eur = await euroPerUsdt(), crypto: Record<string, unknown> = {}, titoli: Record<string, any> = {}, cambi: Record<string, number> = { EUR: 1 };
      // prima gli elenchi degli exchange usati, una volta sola e insieme
      await Promise.allSettled([...new Set(cr.map((x: any) => x.ex))].filter((e: any) => Object.hasOwn(EXCHANGE, e)).map((e: any) => EXCHANGE[e]()));
      await Promise.all([...cr.map(async (x: any) => { const r = await prezzoCrypto(x.ex, x.sym, eur); if (r) crypto[x.ex + ":" + x.sym] = r; }), ...ti.map(async (s) => { const r = await quota(s); if (r) titoli[s] = r; })]);
      await Promise.all([...new Set(Object.values(titoli).map((x: any) => x.v as string))].filter((v) => /^[A-Z]{3}$/.test(v) && v !== "EUR").map(async (v) => { const r = await quota("EUR" + v + "=X"); if (r) cambi[v] = 1 / r.p; }));
      return fuori({ crypto, titoli, cambi, eurPerUsdt: eur, ora: Date.now() });
    }
    return fuori({ errore: "azione sconosciuta" }, 400);
  } catch (e) { return fuori({ errore: "Il fornitore dei prezzi non risponde", dettaglio: String((e as Error).message).slice(0, 80) }, 502); }
});
