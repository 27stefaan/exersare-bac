// Progresul din cont (cu biletul primit la intrare).
// GET /.netlify/functions/cont  (Authorization: Bearer <token>) -> progresul salvat
// PUT /.netlify/functions/cont  {date} (Authorization: Bearer <token>) -> salvează progresul
// Intrarea, contul nou, parola uitată și restul sunt la /api/intrare (vezi intrare.mjs), care are limită de cereri.
// Nu salvăm IP-uri, emailuri sau alte date: doar numele ales, amprente (parolă, cheie, email opțional) și progresul.
import { getStore } from '@netlify/blobs';
import { cont, DATE_MAX } from '../lib/conturi.mjs';

const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export default async (req) => {
  // O pagină deschisă de dinainte de actualizare ar trimite intrarea aici: îi spunem să se reîncarce.
  if (req.method !== 'GET' && req.method !== 'PUT') return json({ eroare: 'Site-ul s-a actualizat. Reîncarcă pagina și mai încearcă.' }, 405);
  try {
    const store = getStore({ name: 'conturi', consistency: 'strong' });
    const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
    let body = null;
    if (req.method === 'PUT') {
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
