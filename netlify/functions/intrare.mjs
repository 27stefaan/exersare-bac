// Intrarea în cont și tot ce cere parola sau cheia.
// POST /api/intrare  {actiune: inregistrare | conectare | recuperare | parola | cheie | email | iesire | sterge, ...}
// E separată de /.netlify/functions/cont (încărcarea și salvarea progresului) ca să aibă o limită de cereri:
// verificarea parolei e lentă intenționat, iar limita oprește pe cine ar încerca mii de parole sau ar face mii de conturi.
// Limita o aplică Netlify, înainte ca cererea să ajungă aici. Noi tot nu vedem și nu salvăm IP-uri.
import { getStore } from '@netlify/blobs';
import { cont } from '../lib/conturi.mjs';

const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default async (req) => {
  if (req.method !== 'POST') return json({ eroare: 'Metodă nepermisă.' }, 405);
  try {
    const store = getStore({ name: 'conturi', consistency: 'strong' });
    const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
    const t = await req.text();
    if (t.length > 4000) return json({ eroare: 'Cerere prea mare.' }, 413);
    let body;
    try { body = JSON.parse(t); } catch { return json({ eroare: 'Cerere invalidă.' }, 400); }
    const r = await cont({ metoda: 'POST', body, token, store });
    return json(r.body, r.status);
  } catch (e) {
    console.error(e);
    return json({ eroare: 'Eroare pe server. Mai încearcă peste puțin timp.' }, 500);
  }
};

// Cel mult 30 de cereri pe minut de pe aceeași rețea. Peste atât, Netlify răspunde singur cu 429 („prea multe cereri”).
export const config = {
  path: '/api/intrare',
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};
