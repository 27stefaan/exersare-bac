// Conturile opționale.
// POST /.netlify/functions/cont  {actiune: inregistrare | conectare | recuperare | parola | cheie | iesire | sterge, ...}
// GET  /.netlify/functions/cont  (Authorization: Bearer <token>) -> progresul salvat
// PUT  /.netlify/functions/cont  {date} (Authorization: Bearer <token>) -> salvează progresul
// Nu salvăm IP-uri, email sau alte date: doar numele ales, amprenta parolei și progresul.
import { getStore } from '@netlify/blobs';
import { cont, DATE_MAX } from '../lib/conturi.mjs';

const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default async (req) => {
  try {
    const store = getStore({ name: 'conturi', consistency: 'strong' });
    const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
    let body = null;
    if (req.method === 'POST' || req.method === 'PUT') {
      const t = await req.text();
      if (t.length > DATE_MAX + 10000) return json({ eroare: 'Progresul e prea mare ca să-l salvăm.' }, 413);
      try { body = JSON.parse(t); } catch { return json({ eroare: 'Cerere invalidă.' }, 400); }
    }
    const r = await cont({ metoda: req.method, body, token, store });
    return json(r.body, r.status);
  } catch (e) {
    console.error(e);
    return json({ eroare: 'Eroare pe server. Mai încearcă peste puțin timp.' }, 500);
  }
};
