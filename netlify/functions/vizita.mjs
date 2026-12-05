// Numărătoarea anonimă a vizitelor.
// POST /api/vizita  {e: vizita | nou | grila | subiect | plata}  -> +1 pentru azi
// GET  /api/vizita  (Authorization: Bearer <COD_ADMIN>)       -> ultimele 60 de zile
// Nu citim și nu salvăm IP-ul sau alte date despre vizitator: doar un număr pe zi.
import { getStore } from '@netlify/blobs';
import { statistici } from '../lib/statistici.mjs';

const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default async (req) => {
  try {
    const store = getStore({ name: 'statistici', consistency: 'strong' });
    let body = null;
    if (req.method === 'POST') {
      const t = await req.text();
      if (t.length > 200) return json({ eroare: 'Cerere prea mare.' }, 413);
      try { body = JSON.parse(t); } catch { return json({ eroare: 'Cerere invalidă.' }, 400); }
    }
    const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
    const r = await statistici({ metoda: req.method, body, token, env: process.env, store });
    return json(r.body, r.status);
  } catch (e) {
    console.error(e);
    return json({ eroare: 'Eroare pe server. Mai încearcă peste puțin timp.' }, 500);
  }
};

// Cel mult 60 de cereri pe minut de pe aceeași rețea, ca nimeni să nu poată umfla statisticile sau consuma creditele.
// Peste atât, Netlify răspunde singur cu 429. Un vizitator normal trimite cel mult 5 pe sesiune.
export const config = {
  path: '/api/vizita',
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};
