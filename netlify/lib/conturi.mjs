// Conturi opționale: nume de utilizator și parolă. Emailul e opțional și servește doar ca să poți intra cu el
// dacă uiți numele. Nu salvăm emailul: păstrăm doar o amprentă a lui, din care nu se poate citi.
// Nu trimitem emailuri. Parola uitată se schimbă cu cheia de recuperare primită la înscriere.
// Parolele și cheile nu se salvează niciodată: păstrăm doar o amprentă (PBKDF2-SHA256) din care nu se pot afla.
// Nu depinde de Netlify: primește magazinul de date (store), ca să poată fi testată și în afara serverului.

const LITERE = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
export const ITERATII = 310000;
export const ITERATII_EMAIL = 100000;  // amprenta emailului: lentă, ca să nu poată fi ghicită ușor
const SARE_EMAIL = 'exersare-bac/email/v1'; // aceeași pentru toți, ca să putem găsi contul după email
const ZI = 86400000;
const DURATA_SCURTA = ZI / 2;     // „nu ține minte”: 12 ore (și se uită oricum când închizi browserul)
const DURATA_LUNGA = 60 * ZI;     // „ține-mă minte”: 60 de zile, prelungite cât folosești site-ul
const INCERCARI = 8;              // după atâtea greșeli la rând, contul stă blocat puțin
const BLOCARE = 15 * 60000;
export const DATE_MAX = 400000;   // progresul unui cont: cel mult ~400 KB

const raspuns = (status, body) => ({ status, body });
const enc = new TextEncoder();
const subtle = () => globalThis.crypto.subtle;
const b64 = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const aleator = n => { const b = new Uint8Array(n); globalThis.crypto.getRandomValues(b); return b; };

export const normalizeazaNume = s => String(s || '').trim().toLowerCase();
export const numeValid = id => /^[a-z0-9][a-z0-9._-]{2,23}$/.test(id);
const parolaValida = p => typeof p === 'string' && p.length >= 8 && p.length <= 128;
export const normalizeazaEmail = s => String(s || '').trim().toLowerCase();
export const emailValid = e => e.length >= 6 && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
const MESAJ_EMAIL = 'Emailul nu pare scris corect. Verifică-l sau lasă câmpul gol.';
const cheieCurata = s => {
  const c = String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  return c.length === 16 ? c.match(/.{4}/g).join('-') : '';
};

export function genereazaCheie() {
  return [...aleator(16)].map(x => LITERE[x % 32]).join('').match(/.{4}/g).join('-');
}

async function amprenta(secret, sare, iter) {
  const k = await subtle().importKey('raw', enc.encode(String(secret)), 'PBKDF2', false, ['deriveBits']);
  const bits = await subtle().deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(sare), iterations: iter }, k, 256);
  return b64(new Uint8Array(bits));
}
async function sha(s) { return b64(new Uint8Array(await subtle().digest('SHA-256', enc.encode(s)))); }
const amprentaEmail = (e, iterEmail) => amprenta(e, SARE_EMAIL, iterEmail);

// Găsește contul după nume sau după email (dacă textul are „@”).
async function gaseste(store, ident, iterEmail) {
  const s = String(ident || '').trim();
  if (s.includes('@')) {
    const e = normalizeazaEmail(s);
    if (!emailValid(e)) return null;
    const eh = await amprentaEmail(e, iterEmail);
    const x = await store.get('email:' + eh, { type: 'json' });
    const u = x && numeValid(x.id) ? await store.get('user:' + x.id, { type: 'json' }) : null;
    return u && u.eh === eh ? u : null;
  }
  const id = normalizeazaNume(s);
  return numeValid(id) ? await store.get('user:' + id, { type: 'json' }) : null;
}
const egal = (a, b) => {
  a = String(a); b = String(b);
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
};

async function seteazaParola(u, parola, iter) { u.sare = b64(aleator(16)); u.iter = iter; u.hash = await amprenta(parola, u.sare, iter); }
async function seteazaCheie(u, iter) {
  const cheie = genereazaCheie();
  u.rsare = b64(aleator(16)); u.riter = iter; u.rhash = await amprenta(cheie, u.rsare, iter);
  return cheie;
}

async function sesiuneNoua(store, u, tine) {
  const token = b64(aleator(32));
  const exp = Date.now() + (tine ? DURATA_LUNGA : DURATA_SCURTA);
  await store.setJSON('sesiune:' + await sha(token), { id: u.id, uid: u.uid, ver: u.ver, exp, tine: !!tine });
  return { token, exp };
}
async function dinToken(store, token) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{40,60}$/.test(token)) return null;
  const k = 'sesiune:' + await sha(token);
  const s = await store.get(k, { type: 'json' });
  if (!s) return null;
  const u = s.exp > Date.now() ? await store.get('user:' + s.id, { type: 'json' }) : null;
  if (!u || u.uid !== s.uid || u.ver !== s.ver) { await store.delete(k); return null; }
  return { u, s, k };
}

const blocat = u => !!u && u.blocatPana > Date.now();
const MESAJ_BLOCAT = 'Prea multe încercări greșite. Mai încearcă peste 15 minute.';
async function greseala(store, u) {
  u.gresite = (u.gresite || 0) + 1;
  if (u.gresite >= INCERCARI) { u.gresite = 0; u.blocatPana = Date.now() + BLOCARE; }
  await store.setJSON('user:' + u.id, u);
}
async function reuseste(store, u) {
  if (u.gresite || u.blocatPana) { u.gresite = 0; u.blocatPana = 0; await store.setJSON('user:' + u.id, u); }
}
// Verifică un secret (parola sau cheia). Pentru un nume inexistent calculăm totuși o amprentă,
// ca răspunsul să dureze la fel și să nu se poată ghici ce nume există.
async function verifica(u, secret, camp, iter) {
  const [sare, it, h] = camp === 'cheie' ? [u && u.rsare, u && u.riter, u && u.rhash] : [u && u.sare, u && u.iter, u && u.hash];
  const a = await amprenta(String(secret || ''), sare || 'nimic', it || iter);
  return !!u && !!h && egal(a, h);
}

// Un singur punct de intrare: GET/PUT pentru progres, POST {actiune} pentru restul.
export async function cont({ metoda, body, token, store, iter = ITERATII, iterEmail = ITERATII_EMAIL }) {
  const b = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const auth = () => dinToken(store, token);
  const neautorizat = raspuns(401, { eroare: 'Nu ești conectat. Intră din nou în cont.' });

  if (metoda === 'GET') {
    const a = await auth();
    if (!a) return neautorizat;
    if (a.s.tine && a.s.exp - Date.now() < DURATA_LUNGA / 2) {
      a.s.exp = Date.now() + DURATA_LUNGA;
      await store.setJSON(a.k, a.s);
    }
    const d = await store.get('date:' + a.u.id, { type: 'json' });
    return raspuns(200, { nume: a.u.nume, areEmail: !!a.u.eh, date: d ? d.date : null });
  }

  if (metoda === 'PUT') {
    const a = await auth();
    if (!a) return neautorizat;
    const date = b.date;
    if (!date || typeof date !== 'object' || Array.isArray(date)) return raspuns(400, { eroare: 'Cerere invalidă.' });
    if (JSON.stringify(date).length > DATE_MAX) return raspuns(413, { eroare: 'Progresul e prea mare ca să-l salvăm.' });
    await store.setJSON('date:' + a.u.id, { date, actualizat: Date.now() });
    return raspuns(200, { ok: true });
  }

  if (metoda !== 'POST') return raspuns(405, { eroare: 'Metodă nepermisă.' });

  const id = normalizeazaNume(b.nume);
  const tine = b.tine === true;

  switch (b.actiune) {
    case 'inregistrare': {
      if (!numeValid(id)) return raspuns(400, { eroare: 'Numele trebuie să aibă 3–24 de caractere: litere fără diacritice, cifre, punct, minus sau _ (fără spații).' });
      if (!parolaValida(b.parola)) return raspuns(400, { eroare: 'Parola trebuie să aibă cel puțin 8 caractere.' });
      if (await store.get('user:' + id, { type: 'json' })) return raspuns(409, { eroare: 'Numele ăsta e deja luat. Alege altul.' });
      const em = normalizeazaEmail(b.email);
      if (em && !emailValid(em)) return raspuns(400, { eroare: MESAJ_EMAIL });
      const eh = em ? await amprentaEmail(em, iterEmail) : '';
      if (eh && await store.get('email:' + eh, { type: 'json' })) return raspuns(409, { eroare: 'Emailul ăsta are deja un cont. Intră cu el sau apasă „Am uitat parola”.' });
      const u = { id, uid: b64(aleator(12)), nume: String(b.nume).trim(), ver: 1, creat: Date.now(), gresite: 0, blocatPana: 0 };
      if (eh) u.eh = eh;
      await seteazaParola(u, b.parola, iter);
      const cheie = await seteazaCheie(u, iter);
      await store.setJSON('user:' + id, u);
      if (eh) await store.setJSON('email:' + eh, { id });
      return raspuns(200, { nume: u.nume, areEmail: !!eh, ...(await sesiuneNoua(store, u, tine)), cheie });
    }

    case 'conectare': {
      const u = await gaseste(store, b.nume, iterEmail);
      if (blocat(u)) return raspuns(429, { eroare: MESAJ_BLOCAT });
      if (!(await verifica(u, b.parola, 'parola', iter))) {
        if (u) await greseala(store, u);
        return raspuns(401, { eroare: 'Numele (sau emailul) ori parola nu sunt corecte.' });
      }
      await reuseste(store, u);
      return raspuns(200, { nume: u.nume, areEmail: !!u.eh, ...(await sesiuneNoua(store, u, tine)) });
    }

    case 'recuperare': {
      if (!parolaValida(b.parola)) return raspuns(400, { eroare: 'Parola nouă trebuie să aibă cel puțin 8 caractere.' });
      const u = await gaseste(store, b.nume, iterEmail);
      if (blocat(u)) return raspuns(429, { eroare: MESAJ_BLOCAT });
      const ch = cheieCurata(b.cheie);
      if (!(await verifica(u, ch || '-', 'cheie', iter)) || !ch) {
        if (u) await greseala(store, u);
        return raspuns(401, { eroare: 'Numele (sau emailul) ori cheia de recuperare nu sunt corecte.' });
      }
      await seteazaParola(u, b.parola, iter);
      const cheie = await seteazaCheie(u, iter); // cheia folosită nu mai merge; primești alta
      u.ver += 1; u.gresite = 0; u.blocatPana = 0; // te scoate din cont de pe celelalte dispozitive
      await store.setJSON('user:' + u.id, u);
      return raspuns(200, { nume: u.nume, areEmail: !!u.eh, ...(await sesiuneNoua(store, u, tine)), cheie });
    }

    case 'email': { // pune, schimbă sau scoate emailul cu care poți intra (cere parola)
      const a = await auth();
      if (!a) return neautorizat;
      const u = a.u;
      const em = normalizeazaEmail(b.email);
      if (em && !emailValid(em)) return raspuns(400, { eroare: MESAJ_EMAIL });
      if (blocat(u)) return raspuns(429, { eroare: MESAJ_BLOCAT });
      if (!(await verifica(u, b.parola, 'parola', iter))) { await greseala(store, u); return raspuns(401, { eroare: 'Parola nu e corectă.' }); }
      const eh = em ? await amprentaEmail(em, iterEmail) : '';
      if (eh) {
        const x = await store.get('email:' + eh, { type: 'json' });
        if (x && x.id !== u.id) return raspuns(409, { eroare: 'Emailul ăsta e deja folosit la alt cont.' });
      }
      if (u.eh && u.eh !== eh) await store.delete('email:' + u.eh);
      if (eh) { u.eh = eh; await store.setJSON('email:' + eh, { id: u.id }); } else delete u.eh;
      u.gresite = 0; u.blocatPana = 0;
      await store.setJSON('user:' + u.id, u);
      return raspuns(200, { areEmail: !!eh });
    }

    case 'parola': {
      const a = await auth();
      if (!a) return neautorizat;
      const u = a.u;
      if (blocat(u)) return raspuns(429, { eroare: MESAJ_BLOCAT });
      if (!parolaValida(b.parolaNoua)) return raspuns(400, { eroare: 'Parola nouă trebuie să aibă cel puțin 8 caractere.' });
      if (!(await verifica(u, b.parola, 'parola', iter))) { await greseala(store, u); return raspuns(401, { eroare: 'Parola de acum nu e corectă.' }); }
      await seteazaParola(u, b.parolaNoua, iter);
      u.ver += 1; u.gresite = 0; u.blocatPana = 0;
      await store.setJSON('user:' + u.id, u);
      await store.delete(a.k);
      return raspuns(200, { nume: u.nume, ...(await sesiuneNoua(store, u, a.s.tine)) });
    }

    case 'cheie': {
      const a = await auth();
      if (!a) return neautorizat;
      const u = a.u;
      if (blocat(u)) return raspuns(429, { eroare: MESAJ_BLOCAT });
      if (!(await verifica(u, b.parola, 'parola', iter))) { await greseala(store, u); return raspuns(401, { eroare: 'Parola nu e corectă.' }); }
      const cheie = await seteazaCheie(u, iter);
      u.gresite = 0; u.blocatPana = 0;
      await store.setJSON('user:' + u.id, u);
      return raspuns(200, { cheie });
    }

    case 'iesire': {
      const a = await auth();
      if (a) await store.delete(a.k);
      return raspuns(200, { ok: true });
    }

    case 'sterge': {
      const a = await auth();
      if (!a) return neautorizat;
      const u = a.u;
      if (blocat(u)) return raspuns(429, { eroare: MESAJ_BLOCAT });
      if (!(await verifica(u, b.parola, 'parola', iter))) { await greseala(store, u); return raspuns(401, { eroare: 'Parola nu e corectă.' }); }
      await store.delete('date:' + u.id);
      if (u.eh) await store.delete('email:' + u.eh);
      await store.delete('user:' + u.id);
      await store.delete(a.k);
      return raspuns(200, { ok: true });
    }

    default:
      return raspuns(400, { eroare: 'Cerere invalidă.' });
  }
}
