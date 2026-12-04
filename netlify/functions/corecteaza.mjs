// GET  /.netlify/functions/corecteaza?cod=BAC-XXXX-XXXX  -> câte corectări mai are codul
// POST /.netlify/functions/corecteaza  {cod, subiect, raspunsuri} -> corectarea cu AI
import { getStore } from '@netlify/blobs';
import { corecteaza, ramase } from '../lib/logica.mjs';
import '../../public/subiecte.js';

const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default async (req) => {
  const store = getStore('corectari');
  const env = process.env;
  try {
    if (req.method === 'GET') {
      const r = await ramase({ cod: new URL(req.url).searchParams.get('cod'), env, store });
      return json(r.body, r.status);
    }
    if (req.method !== 'POST') return json({ eroare: 'Metodă nepermisă.' }, 405);
    let body;
    try { body = await req.json(); } catch { return json({ eroare: 'Cerere invalidă.' }, 400); }
    const r = await corecteaza({ body, env, store, fetchFn: fetch, subiecte: globalThis.SUBIECTE || [] });
    return json(r.body, r.status);
  } catch (e) {
    console.error(e);
    return json({ eroare: 'Eroare pe server. Mai încearcă peste puțin timp.' }, 500);
  }
};
