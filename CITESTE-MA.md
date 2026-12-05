# Exersare Bac Română: cum îl pui online și cum primești bani

Site-ul are trei părți:

- **Partea gratuită** (11 lecții, 146 de grile, 44 de subiecte cu baremul pentru 2027, „Progresul meu” cu nota estimată, alegerea aspectului textului) merge pe orice găzduire și nu are nevoie de nimic în plus.
- **Conturile elevilor** (opționale) merg singure pe **Netlify**, fără nicio cheie sau setare în plus. Pe altă găzduire, butonul de cont arată doar o eroare, dar restul site-ului merge.
- **Partea plătită** (corectarea cu AI) are nevoie de 3 conturi: **Netlify** (găzduirea), **Stripe** (plățile) și **Anthropic** (AI-ul care corectează).

> **Important:** pentru Stripe și Anthropic trebuie să ai **minimum 18 ani**. Dacă ai sub 18, contul și banii trebuie să fie pe numele unui părinte. Fă pașii 3–6 împreună cu el sau cu ea.

---

## Ce e în folder

| Fișier | Ce face |
|---|---|
| `public/index.html` | Pagina site-ului. Sus în script e `CONFIG`, singurul loc pe care trebuie să-l modifici. |
| `public/style.css` | Cum arată site-ul. |
| `public/subiecte.js` | Cele 44 de subiecte (fiecare cu temă, text, cerințe și răspunsuri model). Le folosesc și pagina, și serverul. Dacă adaugi unul, pune-l la sfârșit, ca să nu se încurce progresul salvat al elevilor. |
| `netlify/functions/corecteaza.mjs` | Serverul care trimite răspunsurile la AI și scade o corectare din cod. |
| `netlify/functions/activeaza.mjs` | Serverul care verifică plata la Stripe și dă codul. |
| `netlify/lib/logica.mjs` | Toată logica serverului pentru plată și corectare. |
| `netlify/functions/intrare.mjs` | Serverul pentru conturi, la adresa `/api/intrare`: intrare (cu nume sau email), cont nou, parolă uitată, schimbări, ștergere. Are limită de cereri. |
| `netlify/functions/cont.mjs` | Încarcă și salvează progresul din cont. |
| `netlify/lib/conturi.mjs` | Toată logica pentru conturi. |
| `netlify/functions/vizita.mjs` | Serverul care numără vizitele (anonim) și ți le arată ție, la adresa `/api/vizita`. Are limită de cereri. |
| `netlify/lib/statistici.mjs` | Logica numărătorii: doar un număr pe zi. |
| `public/statistici.html` | Pagina ta cu statistici. Se deschide cu `COD_ADMIN`. |
| `public/robots.txt`, `public/sitemap.xml` | Îi spun lui Google ce să citească de pe site (vezi „Cum te găsește Google”). |
| `public/favicon.svg`, `public/apple-touch-icon.png` | Iconița site-ului: în tab, în rezultatele Google și pe ecranul telefonului. |
| `public/og.png` | Imaginea care apare când cineva trimite linkul pe WhatsApp, Instagram sau Facebook. |
| `netlify.toml`, `package.json` | Setări pentru Netlify. Nu le schimba. |

## Cum te găsește Google

Pe site sunt deja: titlul și descrierea pentru Google, codul de verificare pentru Google Search Console, harta site-ului (`sitemap.xml`), `robots.txt`, iconița și imaginea pentru linkuri. Search Console nu pune nimic pe site (nici cookie-uri, nici urmărire): îți arată doar ce caută oamenii pe Google când găsesc site-ul.

După ce urci fișierele și se termină publicarea pe Netlify:

1. Intră pe https://search.google.com/search-console și alege proprietatea `https://exersare-bac.netlify.app/`.
2. Dacă îți cere confirmarea, deschide **Etichetă HTML** și apasă **VERIFICAȚI**. Nu scoate eticheta `google-site-verification` din `index.html`, altfel Google te scoate din proprietate.
3. În meniul din stânga, la **Sitemapuri**, scrie `sitemap.xml` și apasă **Trimite**.
4. Sus, în bara de căutare, lipește `https://exersare-bac.netlify.app/`, apoi apasă **Solicită indexarea**.
5. Așteaptă câteva zile. Ca să vezi dacă Google știe de site, caută pe Google `site:exersare-bac.netlify.app`.

Ce ajută cel mai mult de aici încolo: linkuri spre site din alte locuri (story pe Instagram cu cardul din „Progresul meu”, grupuri de Bac, profesorul de română).

**În fiecare an**, odată cu `dataBac`, schimbă anul din titlul paginii (`<title>` și `og:title` din `index.html`) și data din `sitemap.xml`. Imaginea `og.png` are scrise numărul de lecții, grile și subiecte; dacă adaugi multe, cere să fie refăcută.

## Cum funcționează conturile

Contul e **opțional**. Cine nu vrea cont apasă „Continuă fără cont”, iar progresul rămâne doar în browserul lui, ca până acum.

1. **La prima intrare** pe site apare o fereastră: „Intră în cont”, „Fă-ți cont” sau „Continuă fără cont”. Oricând se poate ajunge acolo din butonul cu omuleț din colțul de sus.
2. **Contul nou** cere un **nume ales de elev** (3–24 caractere: litere fără diacritice, cifre, punct, minus, liniuță jos) și o **parolă** de minimum 8 caractere. Pe site scrie să nu folosească numele adevărat.
   - **Emailul e opțional.** Dacă elevul îl pune, poate intra cu emailul în loc de nume (și la „Am uitat parola”). E util pentru cine uită numele.
   - **Emailul nu se salvează.** Se păstrează doar o amprentă a lui (PBKDF2), din care nu se poate citi. Nici tu nu vezi emailurile și nu poți face o listă cu ele. Singurul lucru posibil: cine are acces la Blobs și știe deja un email poate verifica dacă are cont.
   - **Nu se trimit emailuri.** Parola uitată se schimbă tot cu cheia de recuperare.
   - Din **„Contul tău”** elevul poate pune, schimba sau scoate emailul (cu parola).
3. **Cheia de recuperare.** Pentru că nu există email, la crearea contului elevul primește o cheie de 16 caractere, de forma `ABCD-EFGH-JKLM-NPQR`. O vede **o singură dată** și trebuie s-o noteze sau s-o copieze. Fereastra nu se închide până nu bifează „Am notat cheia într-un loc sigur”.
4. **„Ține-mă minte”** (bifat de obicei): la următoarea vizită intră direct în cont, fără parolă, timp de 60 de zile. Termenul se prelungește singur cât timp folosește site-ul. Nebifat, contul se uită când închide browserul (sau după cel mult 12 ore). E util pe calculatorul de la școală.
5. **Am uitat parola:** elevul scrie numele, cheia de recuperare și o parolă nouă. Primește apoi o **cheie nouă**, iar cea veche nu mai merge. Toate celelalte telefoane și calculatoare pe care era conectat ies din cont.
6. **Dacă pierde și parola, și cheia, contul nu mai poate fi recuperat**, nici de tine. Asta e prețul anonimatului. Poate face un cont nou.
7. **Din cont** (butonul cu inițiala lui) poate să schimbe parola, să ceară o cheie nouă, să iasă din cont sau să-și **șteargă contul** de tot, cu tot progresul.
8. **Ce se salvează în cont:** răspunsurile, punctele, grilele făcute, corectările AI, codul de corectare, ținta (nota pe care o vrea), zilele în care a exersat, insignele, tema de culori și grila zilei. Toate se sincronizează pe toate dispozitivele. Progresul făcut înainte de a avea cont se adaugă în cont la prima intrare, nu se pierde.
9. **Siguranță:**
   - parola nu se salvează, ci doar o amprentă din care nu poate fi aflată (PBKDF2 cu 310 000 de repetări); la fel cheia de recuperare;
   - după 8 parole greșite la rând, contul se blochează 15 minute;
   - nu se folosesc cookie-uri: conexiunea e ținută cu un bilet aleator, salvat în browser.
10. **Unde stau datele:** în Netlify, la **Blobs → conturi**:
    - `user:<nume>` conține numele, amprentele și data creării;
    - `date:<nume>` conține progresul;
    - `email:<amprentă>` arată spre numele contului (doar la cei care și-au pus email);
    - `sesiune:<...>` sunt conexiunile active.

    Nu se salvează IP-uri, emailuri în clar sau alte date. Dacă un elev îți cere să-i ștergi contul și nu mai are parola, șterge din Blobs cheile `user:<nume>` și `date:<nume>`. Dacă în `user:<nume>` există câmpul `eh`, șterge și cheia `email:` urmată de valoarea lui `eh`.

## Câtă lume intră pe site (statistici anonime)

1. Deschide **`https://exersare-bac.netlify.app/statistici.html`** și scrie codul tău **`COD_ADMIN`** (cel din Netlify, minimum 12 caractere). Pagina nu apare pe Google și nu are niciun link spre ea de pe site.
2. Vezi pentru **azi**, **ultimele 7 zile** și **ultimele 30 de zile**:
   - **Vizite:** de câte ori a fost deschis site-ul (o dată pe sesiune; reîncărcarea paginii nu se numără);
   - **Vizitatori noi:** telefoane sau calculatoare care au intrat prima dată;
   - **Au rezolvat grile / au lucrat la un subiect:** câți chiar au folosit site-ul;
   - **Au apăsat „Deblochează corectarea”:** câți ar vrea corectarea cu AI. Asta îți arată dacă merită să pornești plățile.
3. **Ce se salvează:** în Netlify, la **Blobs → statistici**, câte o cheie pe zi (`zi:2026-12-05`) cu cinci numere. Atât. Nu se salvează IP-uri, cookie-uri, ora exactă, telefonul sau ce a scris cineva. Nici tu nu poți afla cine a intrat.
4. Cine are pornit „Do Not Track” (sau „Global Privacy Control”) în browser nu e numărat deloc. De aceea numerele reale sunt puțin mai mari.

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
  plataInCurand:false,                      // true = butonul arată „în curând” și doar numără cine îl apasă
  textPret:'5 corectări · 10 lei',
  linkDonatie:'',                           // opțional
  dataBac:'2027-06-14'                      // ziua probei scrise de română, pentru numărătoarea de sus
};
```

**În fiecare an, schimbă `dataBac`** cu ziua probei scrise de română (proba E.a) din calendarul nou al Bacului, în formatul `an-lună-zi`. După ziua probei, numărătoarea dispare singură până pui data nouă.

**Acum site-ul e pe „în curând”:** `linkPlata` e gol și `plataInCurand:true`. Butonul „Deblochează corectarea” se vede, dar în loc să ducă la plată spune că corectarea vine în curând. Fiecare apăsare se numără în statistici. Codul tău de admin merge în continuare la „Am deja un cod”.

Când ai PFA și Stripe e pe live, pune linkul **live** la `linkPlata` și schimbă în `plataInCurand:false`.

Apasă **Commit changes**. Netlify pune singur noua versiune online în ~1 minut.

## Pasul 7. Testează, apoi treci pe bani adevărați

1. Pe site, la **Subiecte ca la Bac**, apasă **Deblochează corectarea** și plătește cu cardul de test Stripe: `4242 4242 4242 4242`, orice dată din viitor, orice CVC.
2. Trebuie să te întoarcă pe site cu un cod și „Mai ai 5 corectări”. Scrie câteva răspunsuri și apasă **Corectează cu AI**.
3. Dacă merge, în Stripe ieși din Test mode, refaci produsul, Payment Link-ul și cheia restricționată în modul live, apoi înlocuiești `linkPlata` și `STRIPE_SECRET_KEY` cu cele live și pui `plataInCurand:false`.
4. **Nu lăsa linkul de test pe site-ul public:** oricine poate plăti cu cardul de test `4242` și primește corectări gratis, pe banii tăi de la Anthropic. Testează cu linkul de test, apoi revino la „în curând” până ai linkul live.

---

## Siguranță: ce faci dacă intră cineva peste tine

**Ce e protejat deja**
- Parolele, cheile de recuperare și emailurile elevilor nu sunt salvate, doar amprente din care nu se pot afla.
- IP-urile nu sunt salvate deloc.
- Cheile secrete stau doar în Netlify, nu în pagina pe care o vede lumea.
- Cheia Stripe poate doar să citească plățile, nu poate lua bani.
- La Anthropic, reîncărcarea automată e oprită, deci se poate cheltui cel mult creditul pus.
- **Limite de cereri (Netlify):**
  - `/api/intrare` primește cel mult 30 de cereri pe minut de pe aceeași rețea;
  - `/api/vizita` primește cel mult 60 de cereri pe minut de pe aceeași rețea.

  Peste atât, Netlify răspunde singur „prea multe cereri” (429), fără să pornească serverul. Așa nimeni nu poate încerca mii de parole, face mii de conturi, umfla statisticile sau consuma creditele. Limita o aplică Netlify. Codul site-ului tot nu vede IP-uri.
  - Planul gratuit permite doar 2 astfel de limite, de aceea sunt puse la cele două servere pe care le poate apela oricine. Corectarea cu AI cere oricum un cod plătit.
  - Când mai mulți elevi intră în cont deodată de pe același wifi (de exemplu la școală), unii pot vedea „Prea multe încercări de pe aceeași rețea”. După un minut merge din nou. Salvarea progresului nu are limită.

**Ce trebuie să faci tu:** pornește verificarea în doi pași (2FA) la email, GitHub, Netlify, Stripe și Anthropic, și pune peste tot parole diferite. Cel mai mare risc nu e site-ul, ci cineva care intră în conturile tale.

**Dacă se întâmplă totuși ceva:**
1. **Site-ul arată ciudat?** Netlify → **Deploys** → alegi o versiune mai veche, bună → **Publish deploy**. Revine în câteva secunde.
2. **Schimbă parolele**, întâi la email, apoi la GitHub, Netlify, Stripe, Anthropic.
3. **Schimbă cheile:**
   - Anthropic → șterge cheia veche și fă una nouă;
   - Stripe → fă o cheie restricționată nouă;
   - în Netlify pui cheile noi și un `COD_ADMIN` nou, apoi **Trigger deploy**.
4. **Pe GitHub, la „commits”,** caută schimbări pe care nu le-ai făcut tu.
5. **Dacă s-au furat date din conturi**, roagă elevii să-și schimbe parola. Legea datelor (GDPR) poate cere să anunți autoritatea (ANSPDCP) în 72 de ore. Întreabă un adult care se pricepe.

## Bani, legi și confidențialitate (citește cu un părinte)

- **Impozit:** banii primiți din vânzări sunt venit și trebuie declarați la ANAF (de obicei prin Declarația unică sau un PFA). Întreabă un contabil înainte să treci pe live. Nu e sfat juridic, e doar ca să știi de el.
- **Stripe** ia un mic comision la fiecare plată. Vezi prețurile pe site-ul lor.
- **Anonimat:** site-ul nu are cookie-uri și nu încarcă nimic de pe alte site-uri. Statisticile sunt doar numere pe zi (vezi „Câtă lume intră pe site”), deci tu nu vezi cine intră. Contul e opțional și nu cere nume adevărat. Emailul e opțional și se păstrează doar ca amprentă. În Blobs vezi doar numele ales de elev și progresul lui, niciodată parola sau emailul. Excepții, scrise și în subsolul site-ului:
  - progresul celor care își fac cont stă pe serverul Netlify, ca să-l aibă pe orice telefon;
  - răspunsurile trimise la corectare ajung la Anthropic, fără nume sau alte date;
  - plata trece prin Stripe (tu vezi în Stripe doar ce completează cel care plătește);
  - Netlify, ca orice găzduire, păstrează jurnale tehnice ale serverului pentru securitate. Codul site-ului nu salvează IP-uri.
- **Rambursări:** dacă cineva scrie că n-a primit codul, caută plata în Stripe. Codul e salvat în Netlify, la **Blobs → corectari**, sub `sesiune:<id plată>`. Poți și să dai banii înapoi din Stripe.

## Probleme frecvente

| Ce vezi | De ce |
|---|---|
| Panoul de AI nu apare | `linkPlata` e gol și `plataInCurand` e `false` în `CONFIG`. |
| Butonul de plată spune „în curând” | E pus intenționat: `plataInCurand:true`. Vezi pasul 6. |
| Statisticile spun „COD_ADMIN nu e setat” | Lipsește `COD_ADMIN` în Netlify sau are sub 12 caractere. |
| Statisticile arată 0 peste tot | Încă n-a intrat nimeni, sau `netlify/functions/vizita.mjs` lipsește din GitHub. |
| „Prea multe încercări de pe aceeași rețea” | Limita Netlify: peste 30 de intrări sau conturi noi pe minut de pe același wifi. După un minut merge. |
| „Site-ul s-a actualizat. Reîncarcă pagina” | Elevul avea site-ul deschis de dinainte de actualizare. Reîncarcă pagina și merge. |
| Butonul de cont dă eroare la intrare | Lipsește `netlify/functions/intrare.mjs` din GitHub. |
| „Corectarea nu e configurată pe server” | Lipsește `ANTHROPIC_API_KEY` sau n-ai refăcut deploy-ul după ce ai pus-o. |
| „Plata nu e configurată pe server” | Lipsește `STRIPE_SECRET_KEY`. |
| „Nu am găsit plata” | Cheia Stripe e de test, iar plata e live (sau invers). |
| „Corectarea nu a mers de data asta” | AI-ul n-a răspuns la timp sau ai rămas fără credit la Anthropic. Elevului nu i se scade nimic. |
| Pe butonul de cont apare un punct galben | Progresul tocmai se salvează. Dispare singur în câteva secunde. |
| Pe butonul de cont apare un punct roșu | Elevul n-are internet în acel moment. Progresul rămâne în telefon și se salvează singur când revine internetul. |
| Butonul de cont dă eroare peste tot | Site-ul nu e pe Netlify sau `netlify/functions/cont.mjs` lipsește din GitHub. |
| Numărătoarea până la Bac nu mai apare | A trecut ziua din `dataBac`. Pune data probei de anul acesta (pasul 6). |
| O temă de culori are lacăt | Se deblochează cu insigna scrisă sub ea. Elevul o câștigă exersând. |
| Un elev și-a pierdut și parola, și cheia | Contul nu poate fi recuperat. Poate face altul. Dacă vrea să dispară cel vechi, îl ștergi tu din Blobs (vezi „Cum funcționează conturile”). |

## Ce e nou în această versiune

- **Pregătit pentru Google:** titlu nou („Bac Română 2027: grile, subiecte și lecții gratuite”), codul de verificare pentru Search Console, harta site-ului, `robots.txt`, iconiță și imagine pentru linkurile trimise pe WhatsApp sau Instagram (vezi „Cum te găsește Google”).

- **Toate lecțiile pentru Subiectul I și al II-lea**, după modelul oficial pentru Bac 2027. Sunt acum 11 lecții. Cele noi:
  - **Versificația:** strofă, rimă, măsură, ritm, vers liber;
  - **Tema și titlul:** temă, motiv, idee poetică, semnificația titlului, incipit și final;
  - **Perspectiva narativă**, pe larg: obiectivă sau subiectivă, cum o recunoști și cum scrii răspunsul;
  - **Personajul:** caracterizare directă și indirectă, o trăsătură, relația dintre personaje, conflictul.

  Lecția de proză a rămas pentru descriere, dialog, timp și spațiu. Lecția de Subiectul I explică cerința 3 nouă („Precizează…, justificându-ți răspunsul cu o secvență semnificativă din text”).
- **Baremul pentru 2027**, după modelul oficial, și pe site și la corectarea cu AI. La cerințele 1–4, un punct e pentru răspunsul scris în propoziție completă și unul pentru exprimare. La argumentare se punctează separat folosirea fragmentului (3 puncte) și așezarea în pagină. Tabelul cu puncte (MAX) a rămas același.
- **51 de grile noi** (acum 146), pe temele noi: versificație, temă și titlu, personaj, proză, perspectivă narativă și cerințele din 2027. Lecțiile noi au și ele inel de progres.
- **4 subiecte noi** (acum 44), cu cerința 3 în forma din 2027. La Subiectul al II-lea au perspectivă narativă (de două ori), tema unei poezii și relația dintre personaje într-un fragment de teatru.
- **Sfaturi noi de la Peniță** despre punctele pentru propoziții complete și despre cerința 3 nouă.
- **Pe telefon, bară de jos ca într-o aplicație:** Învață, Grilă, Subiecte, Progres. Pătratul roșu stă fix pe secțiunea deschisă. Dacă jos apare insigna Netlify, bara urcă deasupra ei.
- **Numărătoarea până la Bac**, în partea de sus: câte zile mai sunt până la proba scrisă de română (data e în `CONFIG.dataBac`, vezi pasul 6).
- **Grila zilei:** o întrebare nouă în fiecare zi, aceeași pentru toți, sus la „Grilă”. După răspuns, cardul se întoarce și arată explicația.
- **Seria de zile:** la „Progresul meu”, câte zile la rând ai exersat și un calendar cu ultimele 4 săptămâni. Contează orice grilă sau răspuns scris în ziua respectivă.
- **Insigne** (7), de exemplu „Prima grilă”, „10 corecte”, „3 zile la rând”, „Ținta atinsă”, „Toate lecțiile”. Unele **deblochează teme de culori** pentru tot site-ul: Hârtie veche, Pădure, Apus. Clasica e mereu liberă.
- **Ștampila „ținta atinsă”** pe nota estimată, când ajungi la nota pe care ți-ai ales-o.
- **Cardul pentru Instagram:** o imagine pentru story cu nota estimată, ținta, seria și insignele. Se face în telefon, nu pleacă nicăieri și nu are numele elevului. Se salvează sau se trimite direct, acolo unde telefonul permite.
- **Mod zi/noapte:** comutatorul cu soare și lună de sus. De obicei urmează setarea telefonului.
- **Fundal cu cărți și foi** care se mișcă ușor când derulezi (efect de adâncime). Pe telefon merge mai rar, ca să nu consume bateria.
- **Peniță**, mascota de lângă scorul grilelor: îți dă câte un sfat de Bac (apasă pe ea pentru altul) și se bucură când răspunzi corect.
- **Confetti din litere** la răspunsul corect.
- **Animația de corectare** la subiecte: când ți-ai dat punctele la toate cele 7 cerințe, apar pe rând bifele, apoi totalul și nota.
- **Lecții cu inel de progres:** cercul de lângă fiecare lecție se umple cu grilele corecte din tema ei (10 corecte = lecție terminată).
- **Marker galben** care subliniază cuvintele-cheie din lecții.
- **Numărătorul de cuvinte** de sub răspunsuri era deja pe site și a rămas.

  Toate animațiile noi se opresc dacă telefonul are „Reducere mișcare”. Nimic nou nu încarcă lucruri de pe alte site-uri și nu trimite date nicăieri.
- **Ținta:** la „Progresul meu”, elevul alege nota pe care vrea s-o ia (de la 5 la 10). Vede:
  - câte puncte îi trebuie în medie, din 60, la Subiectele I și II (de exemplu 40 pentru 7 și 54 pentru 9);
  - cât mai are de urcat până la ținta lui sau „Ai atins ținta!”;
  - un semn pe bara notei și câte o linie pe fiecare cerință, acolo unde trebuie să ajungă.

  Ținta apare și la totalul de la fiecare subiect. Se salvează în browser și în cont. Dacă apeși iar pe aceeași notă, ținta se scoate.
- **Limite de cereri** la intrarea în cont și la numărătoare (vezi „Siguranță”).
- **Intrare cu email:** cine uită numele poate intra cu emailul, dacă l-a pus în cont. Emailul se păstrează doar ca amprentă (vezi „Cum funcționează conturile”).
- **Statistici anonime** pentru tine, pe `statistici.html` (vezi „Câtă lume intră pe site”).
- **Butonul de plată pe „în curând”** până ai PFA și Stripe live: numără câți ar vrea corectarea, fără să ia bani.
- **Conturi opționale** fără email, cu cheie de recuperare, „ține-mă minte” și progres sincronizat pe toate dispozitivele (vezi „Cum funcționează conturile”).
- **Animații la derulare:**
  - o bară subțire sus arată cât ai citit din pagină;
  - desenul de sus se mișcă mai încet decât textul (efect de adâncime);
  - „pas cu pas” și titlurile se subliniază singure cu o linie ondulată;
  - lecțiile intră din stânga și din dreapta, rândurile din tabele apar pe rând, iar barele de la „Progresul meu” se umplu când ajungi la ele;
  - cardurile au o lumină care urmărește mouse-ul;
  - butonul „sus” are un inel care se umple pe măsură ce derulezi.

  Și acestea se opresc dacă telefonul are „Reducere mișcare”.
- **44 de subiecte diferite.** Textele de la Subiectul I sunt jurnale, scrisori, interviuri, articole și amintiri. La Subiectul al II-lea sunt poezii, fragmente de teatru și de proză, cu cerințe variate. Toate textele sunt originale. Subiectul îl alegi din listă, cu săgețile sau „La întâmplare”. În listă, ✓ înseamnă corectat, iar ✎ înseamnă început.
- **„Progresul meu”:** nota estimată la română, media la fiecare cerință, unde poți câștiga cele mai multe puncte și o bară pentru fiecare dintre cele 44 de subiecte.
  - Calculul: punctele de la Subiectele I și II (din 60) se scalează la 90, apoi se adaugă 10 din oficiu. Se presupune că la eseu te descurci la fel.
  - Dacă un subiect are corectare cu AI, se folosește aceea; altfel se folosesc punctele puse de elev după barem.
  - Totul se calculează în browser; nimic nu pleacă de pe telefon.
- **Aspect text** (butonul „Aa” din colțul de sus): Clasic (ca în carte), Modern (litere drepte) și Ușor de citit (litere late, rânduri mai aerisite). Tot acolo se alege și mărimea textului. Se folosesc doar fonturile din telefon sau calculator, nimic descărcat de pe alte site-uri.
- **Animații:** stiloul care scrie pe foaie la deschidere, apariții line la derulare, cifre care cresc și o mișcare scurtă la răspuns greșit sau corect. Dacă telefonul are activată opțiunea „Reducere mișcare”, animațiile se opresc singure.
- **Printează subiectul:** subiectul iese pe hârtie ca o foaie de examen, sau îl salvezi ca PDF din fereastra de printare.

## Ce a fost testat

- Serverele întregi (`intrare`, `cont`, `vizita`), cu un Netlify de probă: 15 verificări, toate trec. Acoperă adresele și limitele, metodele refuzate, cererile prea mari și faptul că intrarea nu poate ocoli limita prin vechea adresă.
- Logica serverului: 109 verificări, toate trec. Acoperă:
  - emailul: nu apare în clar nicăieri, intrarea și „Am uitat parola” cu emailul, același email la două conturi refuzat, schimbarea și scoaterea emailului, eliberarea lui la ștergerea contului;
  - statisticile: se numără doar evenimentele cunoscute, se salvează doar numere pe zi, ziua e după ora României (și la schimbarea orei), codul de admin greșit sau lipsă e refuzat;
  - coduri, plată plătită/neplătită/repetată, coduri greșite, pachet terminat;
  - AI căzut, răspuns stricat de la AI, timeout;
  - cod de admin, limite de lungime;
  - cele 44 de subiecte: toate complete, cu teme și texte diferite; cele 4 noi au cerința 3 din 2027;
  - baremul din 2027 trimis AI-ului la corectare;
  - conturile:
    - nume greșite sau luate, parole scurte;
    - intrare cu parolă greșită și blocarea după 8 încercări;
    - recuperarea cu cheie (cheia veche nu mai merge după aceea);
    - schimbarea parolei, care scoate celelalte dispozitive din cont;
    - ieșirea, ștergerea și refacerea unui cont cu același nume;
    - progres prea mare sau stricat;
    - faptul că parola nu apare nicăieri în ce se salvează.
- Toate citatele din cerințele subiectelor noi (cele 35 de dinainte și cele 4 din această versiune) au fost verificate automat, ca să existe chiar în text. La fel, răspunsurile model de la cerința 5 au fost verificate să aibă 30–50 de cuvinte, numărate exact ca pe site.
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
  - modul luminos și întunecat, telefon;
  - noutățile din această versiune: grila zilei, confetti, Peniță, seria, insignele și temele, ștampila, cardul pentru Instagram, animația de corectare, inelele și markerul din lecții, comutatorul zi/noapte;
  - pe telefon (375 px lățime): bara de jos pe fiecare secțiune, deasupra insignei Netlify, și faptul că nicio pagină nu iese din ecran;
  - lecțiile noi (și tabelele lor pe telefon), butoanele „Exersează” care deschid grilele temei, cele 146 de grile (fiecare cu temă și răspuns valid), subiectele 41–44 cu baremul nou și răspunsurile model.
- Pagina nu face nicio cerere spre alte site-uri.
- Ce **nu** s-a putut testa de aici: Netlify, Stripe și Anthropic reali. Pentru asta e pasul 7.
