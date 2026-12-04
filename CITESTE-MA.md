# Exersare Bac Română: cum îl pui online și cum primești bani

Site-ul are trei părți:

- **Partea gratuită** (lecții, 95 de grile, 40 de subiecte cu barem, „Progresul meu” cu nota estimată, alegerea aspectului textului) merge pe orice găzduire și nu are nevoie de nimic în plus.
- **Conturile elevilor** (opționale) merg singure pe **Netlify**, fără nicio cheie sau setare în plus. Pe altă găzduire, butonul de cont arată doar o eroare, dar restul site-ului merge.
- **Partea plătită** (corectarea cu AI) are nevoie de 3 conturi: **Netlify** (găzduirea), **Stripe** (plățile) și **Anthropic** (AI-ul care corectează).

> **Important:** pentru Stripe și Anthropic trebuie să ai **minimum 18 ani**. Dacă ai sub 18, contul și banii trebuie să fie pe numele unui părinte. Fă pașii 3–6 împreună cu el sau cu ea.

---

## Ce e în folder

| Fișier | Ce face |
|---|---|
| `public/index.html` | Pagina site-ului. Sus în script e `CONFIG`, singurul loc pe care trebuie să-l modifici. |
| `public/style.css` | Cum arată site-ul. |
| `public/subiecte.js` | Cele 40 de subiecte (fiecare cu temă, text, cerințe și răspunsuri model). Le folosesc și pagina, și serverul. Dacă adaugi unul, pune-l la sfârșit, ca să nu se încurce progresul salvat al elevilor. |
| `netlify/functions/corecteaza.mjs` | Serverul care trimite răspunsurile la AI și scade o corectare din cod. |
| `netlify/functions/activeaza.mjs` | Serverul care verifică plata la Stripe și dă codul. |
| `netlify/lib/logica.mjs` | Toată logica serverului pentru plată și corectare. |
| `netlify/functions/cont.mjs` | Serverul pentru conturi: intrare, cont nou, parolă uitată, salvarea progresului. |
| `netlify/lib/conturi.mjs` | Toată logica pentru conturi. |
| `netlify.toml`, `package.json` | Setări pentru Netlify. Nu le schimba. |

## Cum funcționează conturile

Contul e **opțional**. Cine nu vrea cont apasă „Continuă fără cont”, iar progresul rămâne doar în browserul lui, ca până acum.

1. **La prima intrare** pe site apare o fereastră: „Intră în cont”, „Fă-ți cont” sau „Continuă fără cont”. Oricând se poate ajunge acolo din butonul cu omuleț din colțul de sus.
2. **Contul nou** cere doar un **nume ales de elev** (3–24 caractere: litere fără diacritice, cifre, punct, minus, liniuță jos) și o **parolă** de minimum 8 caractere. **Nu se cere email**, ca să rămână anonim. Pe site scrie să nu folosească numele adevărat.
3. **Cheia de recuperare.** Pentru că nu există email, la crearea contului elevul primește o cheie de 16 caractere, de forma `ABCD-EFGH-JKLM-NPQR`. O vede **o singură dată** și trebuie s-o noteze sau s-o copieze. Fereastra nu se închide până nu bifează „Am notat cheia într-un loc sigur”.
4. **„Ține-mă minte”** (bifat de obicei): la următoarea vizită intră direct în cont, fără parolă, timp de 60 de zile. Termenul se prelungește singur cât timp folosește site-ul. Nebifat, contul se uită când închide browserul (sau după cel mult 12 ore). E util pe calculatorul de la școală.
5. **Am uitat parola:** elevul scrie numele, cheia de recuperare și o parolă nouă. Primește apoi o **cheie nouă**, iar cea veche nu mai merge. Toate celelalte telefoane și calculatoare pe care era conectat ies din cont.
6. **Dacă pierde și parola, și cheia, contul nu mai poate fi recuperat**, nici de tine. Asta e prețul anonimatului. Poate face un cont nou.
7. **Din cont** (butonul cu inițiala lui) poate să schimbe parola, să ceară o cheie nouă, să iasă din cont sau să-și **șteargă contul** de tot, cu tot progresul.
8. **Ce se salvează în cont:** răspunsurile, punctele, grilele făcute, corectările AI și codul de corectare. Toate se sincronizează pe toate dispozitivele. Progresul făcut înainte de a avea cont se adaugă în cont la prima intrare, nu se pierde.
9. **Siguranță:**
   - parola nu se salvează, ci doar o amprentă din care nu poate fi aflată (PBKDF2 cu 310 000 de repetări); la fel cheia de recuperare;
   - după 8 parole greșite la rând, contul se blochează 15 minute;
   - nu se folosesc cookie-uri: conexiunea e ținută cu un bilet aleator, salvat în browser.
10. **Unde stau datele:** în Netlify, la **Blobs → conturi**:
    - `user:<nume>` conține numele, amprentele și data creării;
    - `date:<nume>` conține progresul;
    - `sesiune:<...>` sunt conexiunile active.

    Nu se salvează IP-uri, email sau alte date. Dacă un elev îți cere să-i ștergi contul și nu mai are parola, șterge din Blobs cheile `user:<nume>` și `date:<nume>`.

## Cum funcționează plata (cu sau fără cont)

1. Elevul apasă **„Deblochează corectarea”** și plătește pe pagina Stripe.
2. Stripe îl trimite înapoi pe site. Site-ul verifică plata și îi dă un cod de forma `BAC-XXXX-XXXX`, cu 5 corectări.
3. Codul rămâne salvat în browser și, dacă elevul are cont, și în cont, deci îl are pe toate dispozitivele. Fără cont, îl poate scrie de mână pe alt telefon, la „Am deja un cod”.
4. La fiecare corectare se scade 1. Dacă AI-ul dă greș, corectarea nu se scade.

---

## Pasul 1. Pune fișierele pe GitHub

1. Fă-ți cont pe **github.com**.
2. Apasă **New repository**, dă-i un nume (de exemplu `exersare-bac`) și alege **Private**.
3. Apasă **uploading an existing file**. Trage în pagină **tot ce e în folderul `site-bac`** (folderele `public` și `netlify` și fișierele `netlify.toml`, `package.json`, `CITESTE-MA.md`).
4. Apasă **Commit changes**.

## Pasul 2. Pune site-ul online cu Netlify (gratuit)

1. Fă-ți cont pe **netlify.com**, cu contul de GitHub.
2. Alege **Add new site → Import an existing project → GitHub** și selectează `exersare-bac`.
3. Lasă setările cum sunt (le ia din `netlify.toml`) și apasă **Deploy**.
4. Într-un minut primești o adresă de forma `https://ceva.netlify.app`. Din **Site configuration → Change site name** o poți schimba, de exemplu în `exersare-bac.netlify.app`.

Acum partea gratuită merge. Panoul de corectare cu AI nu apare încă, pentru că nu ai pus linkul de plată.

## Pasul 3. AI-ul (Anthropic)

1. Fă-ți cont pe **console.anthropic.com**.
2. La **Billing**, pune credit (pentru început ajung 5–10 dolari).
3. **Pune o limită de cheltuieli** (Limits / Spend limit), de exemplu 20 de dolari pe lună. Așa nu ai surprize.
4. La **API Keys → Create Key**, copiază cheia (începe cu `sk-ant-`). **N-o arăta nimănui și n-o pune în niciun fișier din site.**

O corectare costă de obicei câțiva cenți, adică mult sub prețul pe care îl ceri. Verifică prețul exact pe pagina de prețuri Anthropic, la modelul folosit.

## Pasul 4. Plățile (Stripe)

1. Fă-ți cont pe **stripe.com**. Începe în **Test mode** (comutatorul din dreapta sus).
2. **Product catalog → Add product**: „5 corectări cu AI”, preț unic de **10 RON**. Trebuie să fie același preț ca în `textPret` de la pasul 6. Dacă îl schimbi, schimbă-l în ambele locuri.
3. **Payment Links → New**: alege produsul. La **After payment**, alege **Don't show confirmation page → Redirect** și pune adresa:

   ```
   https://NUMELE-SITE-ULUI.netlify.app/?plata={CHECKOUT_SESSION_ID}#subiecte
   ```

   Scrie `{CHECKOUT_SESSION_ID}` exact așa, cu acolade. Stripe pune acolo singur numărul plății.
4. Copiază linkul de plată (de forma `https://buy.stripe.com/...`).
5. Fă o cheie pentru server, la **Developers → API keys → Create restricted key**. Dă-i doar permisiunea **Checkout Sessions: Read** și copiaz-o (începe cu `rk_test_`). E mai sigur decât cheia secretă întreagă: cheia asta poate doar să citească plățile.

## Pasul 5. Spune-i lui Netlify cheile

În Netlify: **Site configuration → Environment variables → Add a variable**. Pune:

| Nume | Valoare |
|---|---|
| `ANTHROPIC_API_KEY` | cheia de la pasul 3 (`sk-ant-...`) |
| `STRIPE_SECRET_KEY` | cheia de la pasul 4 (`rk_test_...`, mai târziu `rk_live_...`) |
| `CREDITE_PE_PACHET` | `5` (câte corectări primește cineva la o plată) |
| `COD_ADMIN` | o parolă lungă, doar a ta (minimum 12 caractere, de exemplu `profu-meu-secret-2026`). Cu ea testezi corectarea gratis, scriind-o la „Am deja un cod”. |
| `CLAUDE_MODEL` | opțional. Gol = `claude-sonnet-5-5`. Cu `claude-haiku-5-5` e mai ieftin, dar corectează mai puțin atent. |

Apoi **Deploys → Trigger deploy → Deploy site**, ca să le ia în seamă.

## Pasul 6. Pornește butonul de plată pe site

Pe GitHub, deschide `public/index.html`, apasă creionul (Edit) și caută `const CONFIG`:

```js
const CONFIG={
  linkPlata:'https://buy.stripe.com/...',   // linkul de la pasul 4
  textPret:'5 corectări · 10 lei',
  linkDonatie:''                            // opțional
};
```

Apasă **Commit changes**. Netlify pune singur noua versiune online în ~1 minut.

## Pasul 7. Testează, apoi treci pe bani adevărați

1. Pe site, la **Subiecte ca la Bac**, apasă **Deblochează corectarea** și plătește cu cardul de test Stripe: `4242 4242 4242 4242`, orice dată din viitor, orice CVC.
2. Trebuie să te întoarcă pe site cu un cod și „Mai ai 5 corectări”. Scrie câteva răspunsuri și apasă **Corectează cu AI**.
3. Dacă merge, în Stripe ieși din Test mode, refaci produsul, Payment Link-ul și cheia restricționată în modul live, apoi înlocuiești `linkPlata` și `STRIPE_SECRET_KEY` cu cele live.

---

## Bani, legi și confidențialitate (citește cu un părinte)

- **Impozit:** banii primiți din vânzări sunt venit și trebuie declarați la ANAF (de obicei prin Declarația unică sau un PFA). Întreabă un contabil înainte să treci pe live. Nu e sfat juridic, e doar ca să știi de el.
- **Stripe** ia un mic comision la fiecare plată. Vezi prețurile pe site-ul lor.
- **Anonimat:** site-ul nu are cookie-uri sau statistici și nu încarcă nimic de pe alte site-uri. Tu nu vezi cine intră. Contul e opțional și nu cere email sau nume adevărat: în Blobs vezi doar numele ales de elev și progresul lui, niciodată parola. Excepții, scrise și în subsolul site-ului:
  - progresul celor care își fac cont stă pe serverul Netlify, ca să-l aibă pe orice telefon;
  - răspunsurile trimise la corectare ajung la Anthropic, fără nume sau alte date;
  - plata trece prin Stripe (tu vezi în Stripe doar ce completează cel care plătește);
  - Netlify, ca orice găzduire, păstrează jurnale tehnice ale serverului pentru securitate. Codul site-ului nu salvează IP-uri.
- **Rambursări:** dacă cineva scrie că n-a primit codul, caută plata în Stripe. Codul e salvat în Netlify, la **Blobs → corectari**, sub `sesiune:<id plată>`. Poți și să dai banii înapoi din Stripe.

## Probleme frecvente

| Ce vezi | De ce |
|---|---|
| Panoul de AI nu apare | `linkPlata` e gol în `CONFIG`. |
| „Corectarea nu e configurată pe server” | Lipsește `ANTHROPIC_API_KEY` sau n-ai refăcut deploy-ul după ce ai pus-o. |
| „Plata nu e configurată pe server” | Lipsește `STRIPE_SECRET_KEY`. |
| „Nu am găsit plata” | Cheia Stripe e de test, iar plata e live (sau invers). |
| „Corectarea nu a mers de data asta” | AI-ul n-a răspuns la timp sau ai rămas fără credit la Anthropic. Elevului nu i se scade nimic. |
| Pe butonul de cont apare un punct galben | Progresul tocmai se salvează. Dispare singur în câteva secunde. |
| Pe butonul de cont apare un punct roșu | Elevul n-are internet în acel moment. Progresul rămâne în telefon și se salvează singur când revine internetul. |
| Butonul de cont dă eroare peste tot | Site-ul nu e pe Netlify sau `netlify/functions/cont.mjs` lipsește din GitHub. |
| Un elev și-a pierdut și parola, și cheia | Contul nu poate fi recuperat. Poate face altul. Dacă vrea să dispară cel vechi, îl ștergi tu din Blobs (vezi „Cum funcționează conturile”). |

## Ce e nou în această versiune

- **Conturi opționale** fără email, cu cheie de recuperare, „ține-mă minte” și progres sincronizat pe toate dispozitivele (vezi „Cum funcționează conturile”).
- **Animații la derulare:**
  - o bară subțire sus arată cât ai citit din pagină;
  - desenul de sus se mișcă mai încet decât textul (efect de adâncime);
  - „pas cu pas” și titlurile se subliniază singure cu o linie ondulată;
  - lecțiile intră din stânga și din dreapta, rândurile din tabele apar pe rând, iar barele de la „Progresul meu” se umplu când ajungi la ele;
  - cardurile au o lumină care urmărește mouse-ul;
  - butonul „sus” are un inel care se umple pe măsură ce derulezi.

  Și acestea se opresc dacă telefonul are „Reducere mișcare”.
- **40 de subiecte diferite.** Textele de la Subiectul I sunt jurnale, scrisori, interviuri, articole și amintiri. La Subiectul al II-lea sunt poezii, fragmente de teatru și de proză, cu cerințe variate. Toate textele sunt originale. Subiectul îl alegi din listă, cu săgețile sau „La întâmplare”. În listă, ✓ înseamnă corectat, iar ✎ înseamnă început.
- **„Progresul meu”:** nota estimată la română, media la fiecare cerință, unde poți câștiga cele mai multe puncte și o bară pentru fiecare dintre cele 40 de subiecte.
  - Calculul: punctele de la Subiectele I și II (din 60) se scalează la 90, apoi se adaugă 10 din oficiu. Se presupune că la eseu te descurci la fel.
  - Dacă un subiect are corectare cu AI, se folosește aceea; altfel se folosesc punctele puse de elev după barem.
  - Totul se calculează în browser; nimic nu pleacă de pe telefon.
- **Aspect text** (butonul „Aa” din colțul de sus): Clasic (ca în carte), Modern (litere drepte) și Ușor de citit (litere late, rânduri mai aerisite). Tot acolo se alege și mărimea textului. Se folosesc doar fonturile din telefon sau calculator, nimic descărcat de pe alte site-uri.
- **Animații:** stiloul care scrie pe foaie la deschidere, apariții line la derulare, cifre care cresc și o mișcare scurtă la răspuns greșit sau corect. Dacă telefonul are activată opțiunea „Reducere mișcare”, animațiile se opresc singure.
- **Printează subiectul:** subiectul iese pe hârtie ca o foaie de examen, sau îl salvezi ca PDF din fereastra de printare.

## Ce a fost testat

- Logica serverului: 78 de verificări, toate trec. Acoperă:
  - coduri, plată plătită/neplătită/repetată, coduri greșite, pachet terminat;
  - AI căzut, răspuns stricat de la AI, timeout;
  - cod de admin, limite de lungime;
  - cele 40 de subiecte: toate complete, cu teme și texte diferite;
  - conturile:
    - nume greșite sau luate, parole scurte;
    - intrare cu parolă greșită și blocarea după 8 încercări;
    - recuperarea cu cheie (cheia veche nu mai merge după aceea);
    - schimbarea parolei, care scoate celelalte dispozitive din cont;
    - ieșirea, ștergerea și refacerea unui cont cu același nume;
    - progres prea mare sau stricat;
    - faptul că parola nu apare nicăieri în ce se salvează.
- Toate citatele din cerințele celor 35 de subiecte noi au fost verificate automat, ca să existe chiar în text. La fel, răspunsurile model de la cerința 5 au fost verificate să aibă 30–50 de cuvinte.
- Pagina, cu un server de probă:
  - întoarcerea de la plată, scrierea codului, corectarea, scăderea corectărilor, pachetul terminat;
  - alegerea subiectului, care e blocată cât timp corectează AI-ul;
  - nota estimată, pentru care calculul a fost verificat de mână;
  - cele trei aspecte de text, păstrate după reîncărcare;
  - animațiile la grile și la derulare;
  - conturile, cap-coadă:
    - fereastra de la prima intrare;
    - contul nou cu cheia;
    - progresul de dinainte, care se adaugă în cont;
    - intrarea automată după reîncărcare;
    - „ține-mă minte” nebifat;
    - parola uitată și schimbarea parolei;
    - lipsa internetului, cu salvarea la revenire;
    - ieșirea din cont și ștergerea contului;
  - modul luminos și întunecat, telefon.
- Pagina nu face nicio cerere spre alte site-uri.
- Ce **nu** s-a putut testa de aici: Netlify, Stripe și Anthropic reali. Pentru asta e pasul 7.
