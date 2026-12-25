// VaultWatch · Ellecci Studio — account delle persone invitate (dal 25/12/2026).
// Le iscrizioni pubbliche restano chiuse: un account nasce solo da qui, con un codice di invito.
// Qui non arrivano mai né la password né la chiave dei dati: dal dispositivo arrivano un «segreto» derivato dalla password (è la password per Supabase)
// e la chiave dei dati già chiusa. Nessun dato personale nei registri.
const ORIGINI = ["https://elleccistudio.github.io", "http://127.0.0.1:8765"];
const U = Deno.env.get("SUPABASE_URL")!, K = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const T = { apikey: K, Authorization: "Bearer " + K, "Content-Type": "application/json" };
class Errore extends Error { constructor(m: string, public stato = 400) { super(m); } }

async function db(metodo: string, via: string, corpo?: unknown, rappresenta = true) {
  const r = await fetch(U + "/rest/v1/" + via, { method: metodo, headers: { ...T, Prefer: rappresenta ? "return=representation" : "return=minimal" }, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
  if (!r.ok) throw new Error("db " + r.status);
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
const admin = (metodo: string, via: string, corpo?: unknown) => fetch(U + "/auth/v1/admin/users" + via, { method: metodo, headers: T, body: corpo ? JSON.stringify(corpo) : undefined });
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");

async function limite(chiave: string, max: number) {
  const k = (await sha(chiave)).slice(0, 32), da = new Date(Date.now() - 3600e3).toISOString();
  const v = await db("GET", `tentativi?select=id&chiave=eq.${k}&ora=gte.${da}&limit=${max}`);
  if (v.length >= max) throw new Errore("Troppi tentativi. Riprova tra un'ora.", 429);
  await db("POST", "tentativi", { chiave: k }, false);
  if (Math.random() < .05) await db("DELETE", `tentativi?ora=lt.${new Date(Date.now() - 86400e3).toISOString()}`, undefined, false);
}
const testo = (x: unknown, re: RegExp, m: string) => { const s = typeof x === "string" ? x : ""; if (!re.test(s)) throw new Errore(m); return s; };
const email = (x: unknown) => testo(typeof x === "string" ? x.trim().toLowerCase() : "", /^[^\s@,;"']{1,64}@[^\s@,;"']{1,180}\.[a-z]{2,24}$/, "Controlla l'email.");
const segreto = (x: unknown) => testo(x, /^[A-Za-z0-9_-]{43}$/, "Richiesta non valida.");
const chiusa = (x: any) => { if (!x || typeof x !== "object" || !/^[A-Za-z0-9+/=]{16}$/.test(x.iv) || !/^[A-Za-z0-9+/=]{40,120}$/.test(x.c)) throw new Errore("Richiesta non valida."); return { iv: x.iv, c: x.c }; };
const utente = async (e: string) => (await db("POST", "rpc/utente_per_email", { e }))[0] ?? null;

async function chi(req: Request) {
  const a = req.headers.get("authorization") ?? "";
  const r = await fetch(U + "/auth/v1/user", { headers: { apikey: K, Authorization: a } });
  if (!r.ok) throw new Errore("Accesso scaduto: esci e rientra.", 401);
  return (await r.json()).id as string;
}
async function soloAdmin(req: Request) { const id = await chi(req); if (!(await db("GET", `amministratori?select=user_id&user_id=eq.${id}`)).length) throw new Errore("Non puoi farlo da questo account.", 403); }
const ALFA = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const nuovoCodice = () => [...crypto.getRandomValues(new Uint8Array(10))].map((b) => ALFA[b & 31]).join("");
const pulisci = (x: unknown) => String(x ?? "").toUpperCase().replace(/O/g, "0").replace(/[IL]/g, "1").replace(/[^0-9A-Z]/g, "").slice(0, 40);

async function esegui(c: any, req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "ignoto";
  switch (c.azione) {
    // dice soltanto se quell'email è di un account vecchio, non cifrato: per tutte le altre, esistenti o no, la risposta è uguale
    case "tipo": { await limite("tipo " + ip, 60); const u = await utente(email(c.email)); return { vecchio: !!u?.vecchio }; }
    case "crea": {
      await limite("crea " + ip, 15);
      const e = email(c.email), s = segreto(c.segreto), v = segreto(c.verifica), kp = chiusa(c.kp), kr = chiusa(c.kr), cod = pulisci(c.invito);
      if (cod.length !== 10) throw new Errore("Il codice di invito non è giusto.");
      const preso = await db("PATCH", `inviti?codice=eq.${cod}&attivo=is.true&usato_il=is.null`, { usato_il: new Date().toISOString() });
      if (!preso.length) throw new Errore("Questo codice di invito non è valido o è già stato usato.");
      let id = "";
      try {
        const r = await admin("POST", "", { email: e, password: s, email_confirm: true }), d = await r.json();
        if (!r.ok) throw new Errore(r.status === 422 || /exist|registered/i.test(JSON.stringify(d)) ? "Questa email ha già un account: torna indietro e accedi." : "Non riesco a creare l'account. Riprova tra poco.", 409);
        id = d.id;
        await db("POST", "chiavi", { user_id: id, kp: [kp], kr }, false);
        await db("POST", "recuperi", { user_id: id, impronta: await sha(v) }, false);
        await db("PATCH", `inviti?codice=eq.${cod}`, { usato_da: id }, false);
      } catch (x) {
        if (id) await admin("DELETE", "/" + id);
        await db("PATCH", `inviti?codice=eq.${cod}`, { usato_il: null, usato_da: null }, false);
        throw x;
      }
      return { fatto: true };
    }
    // primo passo: con il codice giusto restituisce la chiave chiusa; secondo passo: nuova password e chiave richiusa
    case "recupera": {
      const e = email(c.email); await limite("rec " + ip, 20); await limite("rec " + e, 20);
      const no = new Errore("Email o codice di recupero non corretti."), v = segreto(c.verifica), u = await utente(e);
      if (!u || u.vecchio) throw no;
      const r = (await db("GET", `recuperi?select=impronta&user_id=eq.${u.id}`))[0]; if (!r || r.impronta !== await sha(v)) throw no;
      if (!c.segreto) return { kr: (await db("GET", `chiavi?select=kr&user_id=eq.${u.id}`))[0].kr };
      const s = segreto(c.segreto), kp = chiusa(c.kp), prima = (await db("GET", `chiavi?select=kp&user_id=eq.${u.id}`))[0].kp;
      await db("PATCH", `chiavi?user_id=eq.${u.id}`, { kp: [kp, prima[0]] }, false);
      if (!(await admin("PUT", "/" + u.id, { password: s })).ok) throw new Errore("Non riesco a cambiare la password. Riprova tra poco.", 502);
      return { fatto: true };
    }
    case "codice": { const id = await chi(req), v = segreto(c.verifica), kr = chiusa(c.kr); await db("PATCH", `chiavi?user_id=eq.${id}`, { kr }, false); await db("PATCH", `recuperi?user_id=eq.${id}`, { impronta: await sha(v) }, false); return { fatto: true }; }
    case "cancella": {
      const id = await chi(req); if ((await db("GET", `amministratori?select=user_id&user_id=eq.${id}`)).length) throw new Errore("Questo account non si può cancellare da qui.", 403);
      if (!(await admin("DELETE", "/" + id)).ok) throw new Errore("Non riesco a cancellare adesso. Riprova tra poco.", 502); return { fatto: true };
    }
    case "inviti": { await soloAdmin(req); return { inviti: await db("GET", "inviti?select=codice,nota,attivo,creato,usato_il,usato_da&order=creato.desc&limit=100") }; }
    case "invita": { await soloAdmin(req); const cod = nuovoCodice(); await db("POST", "inviti", { codice: cod, nota: String(c.nota ?? "").slice(0, 40) }, false); return { codice: cod }; }
    case "spegni": { await soloAdmin(req); await db("PATCH", `inviti?codice=eq.${pulisci(c.codice)}&usato_il=is.null`, { attivo: c.attivo === true }, false); return { fatto: true }; }
  }
  throw new Errore("Richiesta non valida.");
}

Deno.serve(async (req) => {
  const o = req.headers.get("origin") ?? "";
  const testa = { "Access-Control-Allow-Origin": ORIGINI.includes(o) ? o : ORIGINI[0], "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin", "Content-Type": "application/json", "Cache-Control": "no-store" };
  const fuori = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: testa });
  if (req.method === "OPTIONS") return new Response("ok", { headers: testa });
  if (req.method !== "POST") return fuori({ errore: "Metodo non ammesso" }, 405);
  try { const t = await req.text(); if (t.length > 8000) throw new Errore("Richiesta non valida."); let c; try { c = JSON.parse(t); } catch { throw new Errore("Richiesta non valida."); } return fuori(await esegui(c, req)); }
  catch (e) { if (e instanceof Errore) return fuori({ errore: e.message }, 200); console.error("conto", (e as Error).message); return fuori({ errore: "Il servizio non risponde adesso. Riprova tra poco." }, 200); }
});
