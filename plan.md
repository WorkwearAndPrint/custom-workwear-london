# Workwear & Print Easy — Plán webu

## 1. Shrnutí projektu

Web pro prodej pracovního oblečení a custom potisku. Inspirace: **Custom Prints** (UX, konfigurátor produktu, vizualizace pozic).

**Klíčový rozdíl oproti klasickému e-shopu:** zákazník na webu **nekupuje a neposílá objednávku** do Clothes2Order API. Místo toho si sestaví produkt, **vidí přesně vypočtenou cenu** (produkt + množství + print/embroidery u každé pozice) a odešle **poptávku (quote request)**. Vy pak zákazníka kontaktujete, případně upřesníte detaily u podkladů a objednávku nakonec zadáte vy jako třetí strana na jeho adresu přes Clothes2Order.

---

## 2. Proč je to dobrý plán

| Výhoda | Proč |
|--------|------|
| Kontrola nad objednávkou | U potisku často potřebujete zkontrolovat kvalitu souborů, barvy, techniku tisku — automatická objednávka by vás limitovala |
| Flexibilní komunikace | Můžete nabídnout alternativy, upřesnit termín, řešit větší množství nebo firemní fakturaci |
| Clothes2Order jako backend | API využijete až ve fázi realizace, ne v okamžiku prvního kliknutí zákazníka |
| Nižší právní/technická zátěž | Nejste plnohodnotný e-shop s platbami a automatickým stornem — jste konfigurátor + poptávkový formulář |
| Důvěra u B2B zákazníků | Firmy často preferují „pošlete poptávku“ než okamžitou platbu u složitějšího potisku |

**Rizika / na co si dát pozor:**
- Kalkulátor musí být **transparentní a přesný** — zákazník vidí rozpis i jednotkové ceny (1× print, 1× embroidery). Jediná výjimka: pokud nahraný soubor nevyhovuje (kvalita, počet barev), cenu upřesníte až po kontrole — to musí být krátce napsané u celkové ceny.
- Odpověď na poptávku by měla být rychlá (ideálně do 24–48 h), jinak zákazník odejde jinam.
- Potřebujete interní proces: přijetí poptávky → kontrola souborů → (případná korekce ceny) → schválení zákazníkem → objednávka u C2O.

**Závěr:** Ano, je to rozumný a praktický model pro custom print / workwear.

---

## 2b. Mockup s logem — chceš to, nebo kašlat? (upřímně)

**Pro tvůj původní jednoduchý plán: mockup na webu NEpotřebuješ. Klidně na to kašli.**

### Co mockup dělá vs. co opravdu potřebuješ

| Funkce | Mockup (logo na tričku na webu) | Bez mockupu |
|--------|----------------------------------|-------------|
| Zákazník vidí cenu | ✅ (kalkulátor stačí) | ✅ |
| Zákazník vybere barvu, velikosti, pozice | ✅ formulář stačí | ✅ |
| Zákazník pošle logo | ✅ upload souboru (bez náhledu na tričku) | ✅ e-mail / upload v formuláři |
| Ty vidíš, co chce | Mockup na webu | **Logo v příloze e-mailu** — to stejně kontroluješ ty |
| Náročnost vývoje | 🔴 vysoká (canvas, 3D, pozice…) | 🟢 nízká |
| Vhodné pro start | Až když máš traffic a čas | **Ano — ideální pro začátek** |

**Mockup vypadá profi**, ale u modelu „pošlu poptávku → domluvíme se e-mailem → zaplatí na účet → objednáme u C2O“ je mockup **nice-to-have, ne must-have**. Custom Prints UK na customize stránce v podstatě jen vybere produkt, qty a nahraje obrázky — vizuální 3D editor nemusí být.

### Doporučení: co udělat místo mockupu

Na produktové stránce stačí:
1. Fotka produktu (statická, z C2O nebo vlastní)
2. Výběr barvy (swatche)
3. Tabulka velikostí × quantity
4. U každé pozice: **Print / Embroidery** + **upload souboru** (jen seznam souborů, žádný overlay na tričko)
5. Živý rozpis ceny
6. Kontakt + **Odeslat poptávku**

Vizuál mockupu můžeš zákazníkovi poslat **až v e-mailu odpovědi** (vy si ho uděláte v Canva / Photoshop / C2O preview) — to dělá většina malých print shopů.

### Tvůj původní jednoduchý model — pořád platí a je OK

```
Web (jen frontend)
  → zákazník vyplní konfiguraci + nahraje loga
  → odešle se e-mail vám (Resend + Next.js Server Action)
  → vy odpovíte e-mailem, případně pošlete mockup ručně
  → domluvíte se na ceně
  → pošlete číslo účtu
  → zákazník zaplatí převodem
  → vy objednáte u Clothes2Order ručně
```

**Bez:** backendu, databáze, autofetch, Stripe, adminu, mockup enginu.

To je **naprosto legitimní způsob**, jak začít. Plán v tomto dokumentu popisuje i **rozšířenou verzi** (Fáze 2–3), až budete chtít škálovat — nemusíte ji stavět hned.

### Kdy mockup na webu dává smysl (až později)

- Máte desítky poptávek měsíčně a chcete méně e-mailů „jak to bude vypadat?“
- Konkurence má online designer a zákazníci to očekávají
- Máte čas/budget na vývoj (nebo placený nástroj typu Custom Planet style)

Do té doby: **statická fotka produktu + upload loga = dost.**

---

## 3. Cílový flow (od návštěvy po objednávku)

```
Zákazník → Prohlíží katalog → Otevře produkt
    → Konfiguruje (barva, velikosti, pozice, print/embroidery, obrázky, vidí přesný rozpis ceny)
    → Odešle poptávku (Send Quote)
         ↓
Vy dostanete e-mail / notifikaci s kompletní specifikací
         ↓
Kontaktujete zákazníka (e-mail / telefon)
    → Upřesníte detaily, finální cenu, termín
    → Zákazník schválí
         ↓
Vy zadáte objednávku v Clothes2Order API na adresu zákazníka
         ↓
Sledování výroby / doručení (interně, případně info zákazníkovi)
```

---

## 4. Struktura webu (stránky)

### Veřejná část
- **Homepage** — kdo jste, co nabízíte, CTA na katalog
- **Katalog / kategorie** — produkty (trička, mikiny, pracovní oděvy…)
- **Produktová stránka** — hlavní konfigurátor + poptávkový formulář (viz sekce 5)
- **Jak to funguje** — krátký popis: konfigurace → poptávka → kontakt → realizace
- **Kontakt** — obecné dotazy
- **FAQ** — termíny, formáty souborů, minimální množství, reklamace

### Nepotřebujete (zatím)
- Košík, checkout, platební bránu
- Zákaznický účet / historie objednávek (volitelné do budoucna)
- Přímé napojení „Buy“ na Clothes2Order z frontendu

---

## 5. Produktová stránka = konfigurátor + skrytý formulář

Produktová stránka není jen galerie — je to **jeden velký interaktivní formulář**, rozdělený do logických kroků (může být na jedné stránce s scrollem nebo kroky 1–2–3).

### 5.1 Výběr produktu a variant
- Náhled produktu (fotky z C2O nebo vlastní)
- **Barva** — výběr z dostupných barev produktu
- **Velikosti a množství** — tabulka typu S / M / L / XL… s inputem quantity u každé velikosti
- Validace: alespoň jedna velikost s quantity > 0

### 5.2 Pozice — print nebo embroidery + soubory

U každé pozice zákazník konfiguruje zvlášť:

1. **Výběr pozice** — např. levá hruď, pravá hruď, záda, rukáv… (podle toho, co produkt podporuje)
2. **Výběr techniky u té pozice** — **Print** nebo **Embroidery** (výšivka)
   - Na jedné pozici typicky jedna technika (print *nebo* embroidery)
   - Pokud chce obojí na stejném místě, musí to být explicitně povolené v ceníku — jinak jedna pozice = jedna technika
3. **Upload obrázku / loga** k dané pozici (PNG, SVG, PDF… — definovat formáty a max. velikost)
4. **Náhled na mockupu** produktu (ideálně; statický placeholder stačí v MVP)

**Viditelné jednotkové ceny** (někde u konfigurátoru nebo v boxu ceny):
- *1× Print: X Kč / ks*
- *1× Embroidery: Y Kč / ks*

Ceny print a embroidery se mohou lišit podle pozice (např. záda dražší než hruď) — to se projeví v kalkulátoru, jakmile zákazník pozici a techniku vybere.

### 5.3 Cena — živý přesný kalkulátor

Cena se **přepočítává okamžitě** při každé změně: produkt, barva, quantity po velikostech, přidaná pozice, volba print/embroidery.

**Vzorec:**

```
Celkové množství = součet quantity všech vybraných velikostí

Cena oděvů     = Σ (cena produktu v dané velikosti × qty dané velikosti)
Cena dekorace  = Σ u každé pozice: (cena print NEBO embroidery na té pozici × celkové množství)
Celkem         = Cena oděvů + Cena dekorace [+ doprava, pokud ji zobrazíte]
```

**Rozpis pro zákazníka** (vždy viditelný, ne jen jedno číslo):

| Položka | Výpočet | Částka |
|---------|---------|--------|
| Produkt (např. 10× M) | 10 × 299 Kč | 2 990 Kč |
| Levá hruď — Print | 10 × 45 Kč | 450 Kč |
| Záda — Embroidery | 10 × 120 Kč | 1 200 Kč |
| **Celkem** | | **4 640 Kč** |

Pod rozpisem krátká poznámka:
> *Cena je vypočtená podle vašeho výběru. Po kontrole nahraných souborů vás budeme informovat, pokud by bylo potřeba cenu upravit (např. kvůli kvalitě podkladu).*

**Co zákazník přesně ví ještě před odesláním:**
- kolik stojí každý kus oděvu (podle velikosti)
- kolik stojí **jeden print** a **jeden embroidery** na vybrané pozici
- kolik kusů celkem objednává
- finální součet za celou konfiguraci

### 5.4 Kontaktní údaje a odeslání
- Tlačítko: **„Odeslat poptávku“** / **„Send Quote“** (ne Buy, ne Add to cart)
- Krátký text u tlačítka:
  > *Neprovádíte platbu ani objednávku. Odesíláte poptávku s vypočtenou cenou. Ozveme se vám pro potvrzení a další informace — typicky do 24 h.*

### 5.5 Co se stane po odeslání
- Potvrzení na obrazovce + e-mail zákazníkovi (kopie poptávky)
- E-mail vám s plnou specifikací + přílohami (nahrané soubory)
- Volitelně: interní číslo poptávky (QUOTE-2026-00042)

---

## 6. Jaké údaje sbírat od zákazníka — doporučení

### Povinně hned při poptávce
| Pole | Proč |
|------|------|
| **E-mail** | Bez něj vás nemůže kontaktovat; posíláte nabídku |
| **Telefon** | U urgentních nebo větších zakázek nutný; zvyšuje konverzi |
| **Jméno a příjmení** | Osobní kontakt, identifikace poptávky |
| **Firma** (volitelné) | U workwear často B2B — faktura, IČO později |

### Adresa — doporučení: **dvoustupňově**

**Při první poptávce (Send Quote):**
- **Město / PSČ / země** — stačí pro orientační odhad dopravy v nabídce
- **Plná doručovací adresa** — **nepovinná**, ale s vysvětlením:
  > *Pokud už víte, kam má zásilka jít, vyplňte adresu — urychlí to finální objednávku. Pokud ne, domluvíme se po schválení ceny.*

**Po schválení ceny (e-mailem / odkazem):**
- Plná adresa (ulice, číslo, město, PSČ)
- Případně fakturační údaje (IČO, DIČ) pro firmy

**Proč nevyžadovat plnou adresu hned:**
- U části zákazníků je bariéra — ještě neví, jestli objednají
- Adresa se může změnit do doby schválení
- U B2B často doručení na jinou adresu než sídlo firmy

**Proč mít alespoň PSČ/město:**
- Můžete v odpovědi uvést realističtější cenu včetně dopravy
- Clothes2Order / dopravce často potřebuje zónu už při kalkulaci

**Shrnutí odpovědi na tvou otázku:**  
E-mail a telefon **ano, povinně**. Jméno **ano**. Plnou adresu **ne jako povinnou hned** — spíš město/PSČ + možnost doplnit plnou adresu pro ty, co ji už znají. Finální adresu vždy ověříte před objednávkou u C2O.

---

## 7. Clothes2Order API — role v projektu

API **nepoužívat** pro odeslání objednávky z webu zákazníkem.

### K čemu API použít
1. **Katalog** — produkty, barvy, velikosti, sklad (sync do vaší DB nebo cache)
2. **Ceník** — základní ceny produktů pro kalkulátor na webu
3. **Interní objednávka** — až po schválení poptávky vy (admin) pošlete order přes API
4. **Status** — sledování výroby / expedice (volitelně zobrazení zákazníkovi ručně nebo přes jednoduchý tracking link)

### Co držet mimo API (vaše pravidla)
- **Ceník dekorace** — cena za 1× print a 1× embroidery podle pozice (vlastní tabulka, např. `left_chest_print: 45`, `back_embroidery: 120`)
- Pravidla minimálního množství
- Schvalovací workflow poptávek

### Ceník dekorace — datový model (náčrt)

Každá pozice má dva typy aplikace s vlastní cenou **za kus** (násobí se celkovým množstvím):

| Pozice | Print (Kč/ks) | Embroidery (Kč/ks) |
|--------|---------------|---------------------|
| Levá hruď | 45 | 80 |
| Pravá hruď | 45 | 80 |
| Záda (velká) | 65 | 120 |
| Rukáv | 40 | 70 |

Kalkulátor na webu čte tyto hodnoty + ceny produktů (z C2O nebo vlastní DB) a počítá v reálném čase.

### Autofetch URL od Clothes2Order — řešit ano, ale správně

C2O vám typicky dá **2 URL** na automatické stahování dat (často odděleně katalog/produkty a ceny, případně sklad). **Ano, měli byste je využít** — jsou to přesně ty feedy, ze kterých má web brát ceny oděvů a dostupnost. Bez nich byste produkty a ceny museli držet ručně a brzy by se rozjely s realitou u C2O.

**Jak to NEDĚLAT:**
- Nevolat tyto URL přímo z prohlížeče zákazníka (bezpečnost, pomalost, závislost na C2O při každém kliknutí)
- Neexponovat URL veřejně v kódu frontendu

**Jak to DĚLAT (doporučený model):**

```
C2O autofetch URL (1–2 feedy)
        ↓
Backend sync job (cron 1× denně, nebo častěji)
        ↓
Vaše databáze / cache (produkty, SKU, ceny, sklad)
        ↓
Web + kalkulátor čte jen z vaší DB
```

| Zdroj | Co z feedu | Kdo to spravuje |
|-------|------------|-----------------|
| C2O autofetch URL | Ceny oděvů (per SKU/velikost), produkty, barvy, sklad | Automatický sync |
| Váš vlastní ceník | Ceny print a embroidery (per pozice) | Vy ručně / admin |
| C2O API | Odeslání objednávky po schválení poptávky | Vy z adminu |

**Prakticky:**
1. **Zjistit, co která URL vrací** — otevřít v prohlížeči nebo přes `curl`, podívat se na formát (XML/JSON/CSV) a pole (SKU, price, stock, colour, size…).
2. **Napsat sync skript** — stáhne oba feedy, uloží/aktualizuje do DB, zaloguje chyby.
3. **Napojit kalkulátor** — cena oděvu = z vaší DB (poslední sync), ne live call na C2O.
4. **Cron** — typicky 1× za noc stačí (podobně jako WPClothes2Order plugin); u skladu můžete častěji, pokud prodáváte větší objemy.

**MVP varianta:** Na začátku můžete produkty zadat ručně a sync přidat hned v Fázi 1b — ale **URL si schovejte do `.env`** a sync naplánujte brzy, protože bez něj budete ceny od C2O muset ručně přepisovat.

**Co z autofetch URL typicky NEBUDE:** ceny vašeho printu a embroidery — ty zůstávají ve vašem ceníku. Feed řeší **blank oděvy**, ne vaši dekoraci.

---

## 8. Objednávkový flow — od poptávky po platbu a C2O

**Ano, takhle to jde a je to dobrý nápad.** Po odeslání quote z webu se na backendu vytvoří záznam **„nezaplacená objednávka“** (draft). Vy ji můžete upravit, zákazníkovi pošlete **platební odkaz**, po zaplacení se objednávka označí jako **zaplacená / ready** a vy ji pošlete do Clothes2Order.

### 8.1 Celý flow

```
Zákazník odešle quote z webu
        ↓
Backend vytvoří objednávku (stav: Nezaplacená / Draft)
        ↓
Vy v adminu zkontrolujete podklady, případně upravíte (qty, pozice, cena…)
        ↓
Odešlete zákazníkovi e-mail s platebním odkazem
        ↓
Zákazník zaplatí
        ↓
Webhook z platební brány → objednávka: Zaplacená ✅ (zelená, ready na C2O)
        ↓
Vy v adminu jedním klikem (nebo ručně) pošlete do Clothes2Order API
        ↓
Stav: Odesláno u C2O → Expedováno → Hotovo
```

### 8.2 Stavy objednávky (admin — barevné štítky)

| Stav | Barva | Význam | Kdo mění |
|------|-------|--------|----------|
| `draft` | 🟡 Žlutá | Nová nezaplacená objednávka z webu, lze editovat | Automaticky po quote |
| `awaiting_review` | 🟠 Oranžová | Čeká na vaši kontrolu podkladů | Vy ručně (volitelný krok) |
| `awaiting_payment` | 🔵 Modrá | Platební odkaz odeslán, čeká na platbu | Po kliknutí „Poslat odkaz k platbě“ |
| `paid` | 🟢 Zelená | Zaplaceno — ready na odeslání do C2O | Automaticky po webhooku z brány |
| `submitted_c2o` | 🟣 Fialová | Objednávka odeslána do Clothes2Order | Vy v adminu |
| `shipped` | ⚪ Šedá | Odesláno zákazníkovi | Ručně nebo sync z C2O |
| `cancelled` | 🔴 Červená | Zrušeno | Vy |

### 8.3 Co lze editovat v adminu (dokud není zaplaceno)

Dokud je objednávka ve stavu `draft` / `awaiting_review` / `awaiting_payment`:
- velikosti a množství
- barva produktu
- pozice, print/embroidery
- nahrané soubory (vyměnit logo)
- cena (ruční korekce + přepočet)
- doručovací adresa
- poznámka pro zákazníka

**Po zaplacení** už by se nemělo měnit množství/cena bez refundace nebo nové objednávky — admin může editaci zamknout.

**Pokud upravíte cenu po odeslání platebního odkazu:** starý odkaz zrušit, vygenerovat **nový** s aktualizovanou částkou.

### 8.4 Platba — jak technicky

Doporučený model: **Stripe Payment Link** nebo **Stripe Checkout** (pro CZ/EU funguje dobře; alternativa GoPay / Comgate).

```
Admin klikne „Poslat platební odkaz“
        ↓
Backend vytvoří Stripe Checkout Session (částka = celkem objednávky)
        ↓
Uloží payment_url + payment_id k objednávce
        ↓
E-mail zákazníkovi: „Vaše objednávka #123 — zaplatit zde: [odkaz]“
        ↓
Zákazník zaplatí na stránce Stripe
        ↓
Stripe webhook → POST /api/webhooks/stripe → stav objednávky = paid
```

**Co potřebujete:**
- Stripe účet (nebo jiná brána)
- DB tabulka `orders` s položkami, soubory, stavem, `payment_url`, `stripe_session_id`
- Admin panel (jednoduchý — stačí přihlášení jen pro vás)
- Webhook endpoint pro potvrzení platby (nespoléhat na to, že zákazník po platbě „někam přijde“)

**Stránka po platbě:** jednoduchá „Děkujeme, platba přijata, brzy vás budeme kontaktovat“ — ale **stav objednávky řídí webhook**, ne jen návrat z prohlížeče.

### 8.5 E-maily v tomto flow

| Kdy | Komu | Obsah |
|-----|------|-------|
| Po quote z webu | Vám | Nová objednávka #X, odkaz do adminu |
| Po quote z webu | Zákazníkovi | Potvrzení přijetí poptávky, brzy se ozveme |
| Po kontrole | Zákazníkovi | „Vše OK“ + platební odkaz (nebo dotaz na úpravu) |
| Po platbě | Zákazníkovi | Potvrzení platby + rekapitulace |
| Po platbě | Vám | Notifikace: objednávka #X zaplacena — ready na C2O |
| Po odeslání C2O | Zákazníkovi | Objednávka v výrobě / tracking (volitelně) |

### 8.6 Co to znamená pro architekturu

Tento flow **vyžaduje víc než čistý serverless MVP** — konkrétně:
- **Databázi** (Supabase / PostgreSQL) — objednávky, položky, soubory, stavy
- **Admin panel** — seznam objednávek, editace, tlačítko „poslat platební odkaz“, „odeslat do C2O“
- **Platební bránu** + webhook
- Pořád nemusíte velký vlastní server — Next.js + API routes + Supabase + Stripe na Vercelu stačí

**Fáze 1 (MVP)** může začít jen quote → e-mail. **Fáze 2** přidá DB + nezaplacené objednávky + platbu + zelený stav ready. **Fáze 3** napojí C2O API jedním klikem.

---

## 9. Technický náčrt (bez implementace)

### 9.1 Musí být backend? Ne úplně — ale čistě frontend nestačí na vše

| Funkce | Jen frontend? | Proč |
|--------|---------------|------|
| Katalog + konfigurátor UI | ✅ Ano | React/Next.js stránky |
| Kalkulátor ceny | ✅ Ano | Počítá v prohlížeči z dat, která má k dispozici |
| Ceny produktů z C2O autofetch | ❌ Ne | URL jsou tajné, CORS z prohlížeče to typicky zablokuje — musí stáhnout server/cron |
| Odeslání poptávky + e-mail | ✅ Ano | Resend + 1 Server Action (přílohy log, bez DB) |
| Upload log k pozicím | ⚠️ Částečně | Bez backendu jen přes form službu třetí strany — horší kontrola, limity velikosti/počtu |
| Automatický sync cen ze C2O | ❌ Ne | Potřebuje serverless funkci nebo cron skript |
| Admin + historie poptávek | ❌ Ne | Potřebuje DB + backend (nebo BaaS typu Supabase) |
| Nezaplacená objednávka + editace | ❌ Ne | Potřebuje DB + admin |
| Platební odkaz + webhook | ❌ Ne | Potřebuje backend + Stripe/GoPay |
| Objednávka do C2O API | ❌ Ne | API klíče nesmí být ve frontendu |

**Závěr:** Plnohodnotný backend (Node server 24/7) **nepotřebujete**. Ale **100 % jen frontend** taky ne — minimálně pár **serverless funkcí** (nebo BaaS), pokud chcete autofetch, spolehlivé maily s přílohami a později admin.

---

### 9.2 Tři realistické varianty

#### Varianta A — „Téměř jen frontend“ (nejlevnější MVP)

```
Static frontend (Next.js / Astro)
  + JSON soubory s produkty a cenami (ručně nebo skript spuštěný u vás na PC 1× týdně)
  + Resend Server Action pro odeslání poptávky (e-mail + přílohy log)
```

| + | − |
|---|---|
| Rychlý start, levný hosting (Vercel/Netlify free) | C2O ceny musíte ručně/syncovat lokálním skriptem do JSON |
| Žádný server k udržování | Upload log může být problematický (limity, více souborů) |
| Kalkulátor funguje normálně | Žádný admin, poptávky jen v e-mailu |

**Vhodné, pokud:** máte málo produktů, C2O feed syncnete občas ručně a na začátku vám stačí e-mail s poptávkou.

---

#### Varianta B — Doporučená: frontend + lehký backend (serverless)

```
Next.js frontend
  + 2–3 API routes / serverless funkce (Vercel, Cloudflare Workers)
  + JSON/DB cache produktů (sync z C2O autofetch 1× denně přes cron)
  + Resend/SendGrid pro e-maily s přílohami
  + úložiště souborů (R2/S3) nebo přílohy přímo v mailu
```

| + | − |
|---|---|
| Autofetch URL fungují automaticky | O něco víc práce než čistý static |
| Spolehlivé maily s logy | Pořád malá infrastruktura, ne „velký backend“ |
| C2O klíče a URL v `.env`, ne v kódu | |
| Snadno rozšíříte o admin (Fáze 2) | |

**Vhodné až po Fázi 0** — když ruční ceny v JSON přestanou stačit nebo chcete spolehlivější upload více souborů.

---

#### Varianta C — Frontend + DB + admin + platby (Fáze 2 — váš cílový model)

```
Next.js frontend
  + Supabase / PostgreSQL (objednávky, stavy, soubory)
  + Admin panel (editace, platební odkazy, zelený stav po platbě)
  + Stripe / GoPay (platební odkaz + webhook)
  + C2O API (odeslání po zaplacení)
```

Potřeba pro flow: quote → nezaplacená objednávka → editace → platba → ready → C2O. Pořád bez vlastního serveru 24/7 — Vercel + Supabase + Stripe.

---

### 9.3 Doporučení pro tento projekt

**Ne full backend server. Ano minimálně serverless.**

Konkrétně pro MVP:
1. **Frontend** — konfigurátor, kalkulátor, katalog (Next.js)
2. **1 serverless endpoint** — `POST /api/quote` (poptávka + upload souborů + e-mail vám i zákazníkovi)
3. **1 cron job** — sync C2O autofetch URL → uložit do JSON/DB (1× denně)
4. **Vlastní JSON/config** — ceny print a embroidery (vaše, nemění se z C2O)

To není „velký backend“ — jsou to 2 malé funkce na Vercelu/Cloudflare. Zákazník vidí normální web, vy nemusíte ručně přepisovat ceny od C2O.

---

### 9.4 Přehled vrstev

| Vrstva | Možnosti |
|--------|----------|
| Frontend | Next.js / Nuxt — SEO pro katalog, rychlá produktová stránka |
| Lehký backend | Vercel/Netlify API routes, Cloudflare Workers — quote + sync |
| Databáze | Fáze 1: JSON; Fáze 2: Supabase / PostgreSQL (objednávky nutné pro platby) |
| Úložiště souborů | R2 / S3 / Supabase Storage — loga u objednávky |
| Platby | Stripe Payment Link / Checkout + webhook |
| E-mail | Resend, SendGrid, nebo SMTP |
| Admin | Fáze 2 — objednávky, editace, platební odkaz, stav zelená po platbě |

**Fáze 1 (MVP):** katalog + konfigurátor + kalkulace + quote e-mail + cron sync C2O.

**Fáze 2 (cílový obchodní model):** DB objednávek, admin, nezaplacená → editace → platební odkaz → zaplaceno (zelená) → ready na C2O.

**Fáze 3:** jedním klikem odeslání do C2O API z adminu.

---

## 10. Fáze realizace

> **Doporučený start:** začněte **Fází 0**. Fáze 1–3 až když vám e-mailový model přestane stačit.

### Fáze 0 — Ultra jednoduchý start (tvůj původní nápad) ⭐ doporučeno teď

- [x] Statický web (Next.js) — katalog + produktová stránka
- [x] Konfigurátor **bez mockupu**: barva, velikosti×qty, pozice, print/embroidery, **upload loga**
- [x] Ceny produktů v **JSON** (`src/data/products.json`)
- [x] Ceny print/embroidery v **JSON** (`src/data/printing.json`)
- [x] Živý kalkulátor v prohlížeči
- [x] Odeslání přes **Resend** (Server Action `src/lib/actions/send-quote.ts`)
- [x] Text o nezávazné poptávce a platbě po domluvě
- [x] **Žádná** DB, Stripe, C2O API, mockup engine (jen Server Action pro mail)

**Stack:** Next.js + Tailwind + JSON data + Resend.

**Šablona:** [Epic-Design-Labs/nextjs-ecommerce-starter](https://github.com/Epic-Design-Labs/nextjs-ecommerce-starter) — forknuto a upraveno.

**Co děláte vy ručně:** odpověď na e-mail, mockup v Canva pokud chcete, číslo účtu, objednávka u C2O.

---

### Fáze 1 — MVP+ (web + lepší poptávky)
- [ ] Design / wireframe produktové stránky (Custom Prints styl)
- [ ] Katalog produktů (ručně nebo první sync z C2O)
- [ ] Konfigurátor: barva, velikosti, pozice, print/embroidery per pozice, upload, živý kalkulátor s rozpisem
- [ ] Ceník: jednotkové ceny print a embroidery (per pozice) + ceny produktů
- [ ] Formulář poptávky + e-maily
- [ ] Texty: jak to funguje, FAQ, GDPR souhlas se zpracováním údajů

### Fáze 2 — Objednávky, platby, admin
- [ ] DB objednávek (quote z webu → automaticky `draft` / nezaplacená)
- [ ] Admin: seznam objednávek, editace (qty, pozice, cena, soubory, adresa)
- [ ] Platební brána (Stripe) — generování odkazu, e-mail zákazníkovi
- [ ] Webhook po platbě → stav `paid` (zelená, ready na C2O)
- [ ] Sync produktů a cen z Clothes2Order (autofetch cron)
- [ ] Přesnější kalkulátor (doprava podle PSČ)

### Fáze 3 — Clothes2Order automatizace
- [ ] Tlačítko v adminu: odeslat zaplacenou objednávku do C2O API (mapování SKU, adresy)
- [ ] Stav `submitted_c2o` + notifikace zákazníkovi při expedici

---

## 11. Právní a UX drobnosti

- **GDPR:** souhlas se zpracováním údajů pro účely poptávky; zásady ochrany osobních údajů
- **Soubory:** informovat, že nahraná loga použijete jen pro nabídku a výrobu
- **Nezávaznost (Fáze 1):** u quote formuláře „poptávka není objednávka“
- **Platba (Fáze 2):** po zaplacení platebním odkazem platí obchodní podmínky; faktura pro firmy (IČO)
- **Stripe / GoPay:** GDPR, smlouva s platební bránou, vrácení peněz při zrušení
- **Cookies:** pokud analytics (GA4), cookie lišta
- **IČO / obchodní podmínky:** stránka s obchodními podmínkami pro B2B

---

## 12. Otevřené body k rozhodnutí (před vývojem)

1. **Jazyk webu** — pouze CZ, nebo CZ + EN?
2. **Minimální množství** — např. od 5 ks? Zobrazit v kalkulátoru?
3. **Ceník print vs. embroidery** — stejná cena na všech pozicích, nebo tabulka per pozice? (doporučeno: per pozice)
4. **Print + embroidery na jedné pozici** — povolit, nebo vždy jen jedna technika na pozici?
5. **Mockup náhled** — statický obrázek s overlay loga, nebo interaktivní (víc práce)?
6. **Doména a branding** — Workwear & Print Easy vs. jiný název
7. **Kdo odpovídá na poptávky** — SLA (např. do 24 h v pracovní dny)
8. **Platební brána** — Stripe (doporučeno) vs. GoPay / Comgate (CZ)
9. **Záloha vs. plná platba** — platí se 100 % předem, nebo záloha + doplatek?

---

## 13. Doporučená šablona (template) — nestavět od nuly

**Žádná jedna open-source šablona nepokryje 100 % vašeho projektu.** Custom Prints styl je spíš „quote konfigurátor + katalog“, ne plný design editor (Canva) ani klasický e-shop s košíkem. Nejlepší přístup: **vzít solidní Next.js commerce základ** a **doplnit vlastní produktovou stránku** (nebo vypůjčit části z apparel configuratoru).

---

### 13.1 Co z šablony potřebujeme vs. co doplníme sami

| Potřeba | Hotové v šabloně? | Poznámka |
|---------|-------------------|----------|
| Katalog, kategorie, produktové stránky | ✅ Ano | V commerce šablonách |
| Admin, DB, objednávky | ✅ Ano | Fáze 2 |
| Stripe + webhook (platba) | ✅ Ano | Upravit na platební odkaz místo checkout |
| Quote / nezaplacená objednávka | ⚠️ Částečně | Medusa B2B má; jinak doplnit |
| Konfigurátor: barva, velikosti×qty | ❌ Ne | Vlastní komponenta (jednoduchá) |
| Print / embroidery per pozice + upload | ❌ Ne | Vlastní — **ne** full Fabric/Canva editor |
| Živý kalkulátor ceny | ❌ Ne | Vlastní logika |
| C2O autofetch sync | ❌ Ne | Vlastní cron |

**Důležité:** Šablony typu „T-Shirt Designer“ (Fabric.js, 3D, IMG.LY) jsou **příliš složité** pro váš use case. Custom Prints = výběr pozice + upload loga + cena. Nepotřebujete kreslící editor.

---

### 13.2 🏆 Hlavní doporučení — hybrid

#### Základ (celý web + admin + platby): **MarcosCamara01/ecommerce-template**

- **Repo:** https://github.com/MarcosCamara01/ecommerce-template (~211 ⭐)
- **Stack:** Next.js 16, React 19, Tailwind, shadcn, **Supabase + Drizzle**, **Stripe**, **admin**, Nodemailer
- **Proč právě tato:**
  - Nejbližší vašemu cílovému stacku z plánu (Fáze 2–3)
  - Už má DB, admin produktů, Stripe checkout, objednávky, e-maily
  - Jedna codebase na Vercelu — žádný Medusa backend navíc
- **Co upravit:**
  - Checkout → **Send Quote** + vytvoření `draft` objednávky
  - Stripe Checkout → **Payment Link** z adminu (po schválení)
  - Produktová stránka → vlastní konfigurátor místo „Add to cart“
  - Přidat cron pro C2O autofetch

#### Pro Fázi 0 (jednoduchý start): **Epic-Design-Labs/nextjs-ecommerce-starter**

- **Repo:** https://github.com/Epic-Design-Labs/nextjs-ecommerce-starter
- Katalog z JSON, shadcn, Next.js — bez DB, bez Stripe
- Stačí upravit produktovou stránku na quote formulář + Resend Server Action
- **Mockup engine neřešit** — jen upload souboru u pozice

#### Mockup na webu (až Fáze 2+, volitelné): **afilahkle/3D-Clothing-Configurator**

- Jen pokud zákazníci opravdu chtějí live náhled — jinak mockup posílat v e-mailu ručně
- Repo: https://github.com/afilahkle/3D-Clothing-Configurator

---

### 13.3 Alternativa — pokud chcete quote flow „z krabice“

#### **medusajs/b2b-starter** (oficiální Medusa B2B)

- **Repo:** https://github.com/medusajs/b2b-starter
- **Má hotové:** quote management, editace objednávek, schvalování, B2B účty, Next.js 15 storefront
- **Proti:**
  - **Velký monorepo** — Medusa backend + storefront (víc práce na setup a údržbu)
  - **Žádný apparel konfigurátor** — stejně musíte stavět product builder (mají tutorial, ale není hotový)
  - Pro váš tým pravděpodobně overkill oproti Marcos template
- **Kdy zvolit:** pokud plánujete velký B2B e-shop s účty firem, limity, schvalováním zaměstnanců

---

### 13.4 Co nedoporučujeme jako hlavní základ

| Šablona | Proč ne jako základ |
|---------|---------------------|
| **IMG.LY T-Shirt Designer** | Placený CE.SDK, full design editor — overkill |
| **ThreadForge** | Mockup SaaS platforma, ne workwear shop s quote |
| **vihanrs/t-shirt-designer-webapp** | Full 2D+3D editor s kreslením — moc složité |
| **Your Next Store** | Stripe checkout e-shop, žádný quote/admin konfigurátor |
| **Epic-Design-Labs/nextjs-ecommerce-starter** | JSON data, bez DB — slabé pro Fázi 2 (platby, editace objednávek) |

---

### 13.5 Doporučený postup forknutí

```
1. Fork + clone MarcosCamara01/ecommerce-template
2. Spustit lokálně (Supabase + Stripe test keys)
3. Prostudovat strukturu: produktová stránka, admin, orders, Stripe webhook
4. Nahradit produktovou stránku vlastním „Quote Configurator“ komponentem:
   - barva, tabulka velikostí × qty
   - karty pozic (Print / Embroidery) + file upload
   - živý price breakdown
   - tlačítko Send Quote → uloží draft order + e-mail
5. ~~Mockup na webu~~ — přeskočit na start; mockup v e-mailu ručně
6. (Později) C2O sync cron + admin + platby
```

**Odhad úprav oproti čisté šabloně:** ~40 % hotovo (katalog, admin, Stripe, DB), ~60 % vlastní práce (konfigurátor, kalkulátor, quote flow, C2O sync).

---

### 13.6 Placené šablony (volitelně)

ThemeForest / Creative Tim mají Next.js + shadcn e-commerce šablony (často $29–79), ale **stejně nemají váš konfigurátor ani quote flow**. Za ty peníze dostanete hezčí UI — open-source Marcos template + vlastní design je pro vás lepší poměr cena/výkon.

---

## 14. Jednověté shrnutí

**Teď (Fáze 0):** jednoduchý web bez backendu — konfigurace, cena, upload loga **bez mockupu**, odeslání e-mailu, vy komunikujete po mailu, platba na účet, objednávka u C2O ručně.

**Později (Fáze 2–3):** DB, admin, platební odkazy, případně autofetch a mockup — až když to bude dávat smysl.
