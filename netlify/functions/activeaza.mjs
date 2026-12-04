// GET /.netlify/functions/activeaza?session_id=cs_... -> verifică plata la Stripe și dă codul de corectări
import { getStore } from '@netlify/blobs';
import { activeaza } from '../lib/logica.mjs';

const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default async (req) => {
  try {
    const sessionId = new URL(req.url).searchParams.get('session_id');
    const r = await activeaza({ sessionId, env: process.env, store: getStore('corectari'), fetchFn: fetch });
    return json(r.body, r.status);
  } catch (e) {
    console.error(e);
    return json({ eroare: 'Eroare pe server. Reîncarcă pagina peste puțin timp.' }, 500);
  }
};
