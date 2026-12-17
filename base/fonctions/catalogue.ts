// Fonction Supabase « catalogue » : interroge la BnF pour l'équipe et garde les réponses.
//   ?requete=…&n=10&debut=1   recherche (réponse XML de la BnF)
//   ?ark=ark:/12148/…&isbn=…  couverture d'un livre (BnF, puis Open Library)
// La BnF bloque une connexion trop pressée : chaque question ne lui est posée qu'une fois.
const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey', 'access-control-allow-methods': 'GET, OPTIONS' };
const BASE = Deno.env.get('SUPABASE_URL')!, MOIS = 30 * 864e5;
const fin = (statut: number, texte: string) => new Response(texte, { status: statut, headers: { ...H, 'content-type': 'text/plain; charset=utf-8' } });
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function prendre(url: string, essais = 2): Promise<Response | null> {
  for (let i = 0; i < essais; i++) {
    if (i) await pause(1200);
    try { const r = await fetch(url, { signal: AbortSignal.timeout(12000) }); if (r.ok) return r; await r.body?.cancel(); if (r.status === 404) return null; }
    catch { /* on réessaie */ }
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: H });
  if (req.method !== 'GET') return fin(405, 'Méthode refusée');
  const droits = { authorization: req.headers.get('authorization') ?? '', apikey: req.headers.get('apikey') ?? '', 'content-type': 'application/json' };
  // Réservé à l'équipe, avec les droits de la personne connectée
  const e = await fetch(BASE + '/rest/v1/rpc/est_equipe', { method: 'POST', headers: droits, body: '{}' });
  if (!e.ok || (await e.json()) !== true) return fin(401, "Réservé à l'équipe");
  const p = new URL(req.url).searchParams, ark = p.get('ark') ?? '', isbn = p.get('isbn') ?? '', requete = p.get('requete') ?? '';

  if (ark || isbn) {
    const S = [];
    if (/^ark:\/12148\/cb\w+$/.test(ark)) S.push(`https://catalogue.bnf.fr/couverture?&appName=NE&idArk=${ark}&couverture=1`);
    if (/^\d{13}$/.test(isbn)) S.push(`https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`);
    for (const u of S) {
      const r = await prendre(u, 1), t = r?.headers.get('content-type') ?? '';
      if (!r || !t.startsWith('image/')) continue;
      const b = await r.arrayBuffer();
      if (b.byteLength > 1500 && b.byteLength < 12e6) return new Response(b, { headers: { ...H, 'content-type': t } });
    }
    return fin(404, 'Pas de couverture');
  }

  if (!requete || requete.length > 400) return fin(400, 'Recherche vide ou trop longue');
  const n = Math.min(30, Math.max(1, Number(p.get('n')) | 0)), debut = Math.max(1, Number(p.get('debut')) | 0), cle = `${n}|${debut}|${requete}`;
  const xml = (x: string, memoire: string) => new Response(x, { headers: { ...H, 'content-type': 'text/xml; charset=utf-8', 'x-memoire': memoire, 'access-control-expose-headers': 'x-memoire' } });
  const m = await fetch(`${BASE}/rest/v1/catalogue_cache?select=reponse,cree_le&cle=eq.${encodeURIComponent(cle)}`, { headers: droits }).then((r) => r.ok ? r.json() : []).catch(() => []);
  if (m[0] && Date.now() - Date.parse(m[0].cree_le) < MOIS) return xml(m[0].reponse, 'oui');
  const r = await prendre('https://catalogue.bnf.fr/api/SRU?version=1.2&operation=searchRetrieve&recordSchema=unimarcxchange&maximumRecords=' + n + '&startRecord=' + debut + '&query=' + encodeURIComponent(requete));
  const x = r ? await r.text() : '';
  if (!x.includes('numberOfRecords')) return m[0] ? xml(m[0].reponse, 'ancienne') : fin(503, 'La BnF ne répond pas');
  await fetch(`${BASE}/rest/v1/catalogue_cache?on_conflict=cle`, { method: 'POST', headers: { ...droits, prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ cle, reponse: x, cree_le: new Date().toISOString() }) }).catch(() => {});
  return xml(x, 'non');
});
