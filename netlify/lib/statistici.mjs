// Statistici anonime: păstrăm doar câte un număr pe zi pentru fiecare tip de eveniment.
// Nu primim și nu salvăm IP-uri, cookie-uri sau vreun identificator: doar „azi +1 vizită”.
// Nu depinde de Netlify: primește magazinul de date (store) și variabilele de mediu (env), ca să poată fi testată.

export const EVENIMENTE = ['vizita', 'nou', 'grila', 'subiect', 'plata'];
export const ZILE = 60;
const ZI = 86400000;

const raspuns = (status, body) => ({ status, body });
const fmt = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Bucharest', year: 'numeric', month: '2-digit', day: '2-digit' });
export const ziua = t => fmt.format(new Date(t)); // „2026-12-05”, după ora României
// Ziua cu i zile înainte, numărată pe calendar (fără să încurce schimbarea orei de vară/iarnă).
const inapoi = (z, i) => new Date(Date.parse(z + 'T00:00:00Z') - i * ZI).toISOString().slice(0, 10);

// Compară două texte în timp constant, ca să nu se poată ghici codul după cât durează răspunsul.
function egale(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// POST {e}                         -> numără un eveniment pentru ziua de azi
// GET  (Authorization: Bearer COD) -> ultimele 60 de zile, doar pentru tine (COD_ADMIN)
export async function statistici({ metoda, body, token, env, store, acum = Date.now() }) {
  if (metoda === 'POST') {
    const e = body && typeof body === 'object' ? body.e : null;
    if (!EVENIMENTE.includes(e)) return raspuns(400, { eroare: 'Eveniment necunoscut.' });
    const k = 'zi:' + ziua(acum);
    const d = (await store.get(k, { type: 'json' })) || {};
    d[e] = Math.min((Number(d[e]) || 0) + 1, 1e9);
    await store.setJSON(k, d);
    return raspuns(200, { ok: true });
  }
  if (metoda === 'GET') {
    const admin = String(env.COD_ADMIN || '').trim().toUpperCase();
    if (admin.length < 12) return raspuns(503, { eroare: 'COD_ADMIN nu e setat pe server (minimum 12 caractere).' });
    if (!egale(String(token || '').trim().toUpperCase(), admin)) return raspuns(401, { eroare: 'Codul de admin nu e corect.' });
    const azi = ziua(acum), zile = [];
    for (let i = ZILE - 1; i >= 0; i--) zile.push(inapoi(azi, i));
    const date = await Promise.all(zile.map(z => store.get('zi:' + z, { type: 'json' })));
    return raspuns(200, {
      zile: zile.map((zi, i) => {
        const d = date[i] || {};
        const r = { zi };
        for (const e of EVENIMENTE) r[e] = Number(d[e]) || 0;
        return r;
      })
    });
  }
  return raspuns(405, { eroare: 'Metodă nepermisă.' });
}
