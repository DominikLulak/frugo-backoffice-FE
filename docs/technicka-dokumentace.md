# Technická dokumentace – Frugo Backoffice

## 1. Účel a použité technologie

Frugo Backoffice je jednostránková webová aplikace určená zaměstnancům pro obsluhu skladových a administrativních procesů. Frontend je vytvořen v Reactu 19 a TypeScriptu 6, sestavuje jej Vite 8 a mezi obrazovkami naviguje React Router 7. Základní vzhled využívá Bootstrap 5 a Bootstrap Icons.

Aplikace komunikuje přes REST API s backendem Frugo. Backend a databáze jsou samostatné projekty a při lokálním spuštění se spouštějí zvlášť.

## 2. Architektura a obrazovky

Kořenová komponenta `App.tsx` nastavuje router a přihlašovací a dashboard oblast. Seznam obrazovek je soustředěn v `src/routes/routes.tsx`; každá obrazovka je samostatná komponenta stránky. Aplikace obsahuje desítky chráněných tras v doménách skladových zásob, palet, produktů, objednávek, zásilek, nákupních objednávek, zákazníků, zaměstnanců, skladů, číselníků a správy oprávnění.

Kód je rozdělen podle odpovědnosti:

- `pages` skládají celé obrazovky,
- `components` obsahují opakovaně použitelné a doménové části uživatelského rozhraní,
- `hooks` oddělují načítání dat, stav formulářů, validaci a průběh skladových transakcí,
- `api` obsahuje volání backendu a společný HTTP klient,
- `types` popisují datové struktury přenášené mezi frontendem a backendem.

Transakční obrazovky vyskladnění, balení a nakládání zásilek skládají menší komponenty; jejich provozní logika je oddělena do vlastních hooks.

## 3. Stav, data a zabezpečení

Lokální stav jednotlivých funkcí spravují React hooks, zejména `useState` a vlastní doménové hooks. Aplikace získává provozní data z REST API; společný klient přidává JWT jako Bearer token a zpracovává odpovědi JSON i soubory typu blob. Základní URL API se nastavuje přes `VITE_API_URL`.

Po přihlášení frontend ukládá JWT, uživatelské jméno, roli a seznam oprávnění do `localStorage`. Routy používají komponentu `ProtectedRoute` a zobrazují obrazovku jen při dostupném oprávnění. Jde o řízení přístupu v uživatelském rozhraní; rozhodující autorizaci musí a také provádí backend.

Formuláře používají vlastní validační hooks, které kontrolují požadované hodnoty a doménová omezení před odesláním. Backend dále ověřuje požadavky a oprávnění. Validace se liší podle formuláře a je vhodné ji před odevzdáním projít jako celek.

## 4. Spuštění, testování a stav připravenosti

Po instalaci závislostí se frontend spustí příkazy `npm ci` a `npm run dev`. V kořenové složce musí být `.env.local` s hodnotou `VITE_API_URL`, například `http://localhost:8080`. Před použitím musí běžet backend a PostgreSQL.

Projekt poskytuje příkazy `npm test`, `npm run test:e2e`, `npm run build` a `npm run lint`. Unit testy používají Vitest a React Testing Library; 10 testů ve 3 souborech pokrývá kontrolu oprávnění, ochranu tras a změnu hesla. End-to-end testy v Playwright ověřují úspěšné i neúspěšné přihlášení, přesměrování nepřihlášeného uživatele a změnu hesla v přihlášené relaci. Odpovědi API se v testu nahrazují, takže testy nevyžadují backend ani databázi.

Profilování Lighthouse proběhlo nad produkčním sestavením na vstupní přihlašovací stránce. Výsledné skóre výkonu je 100; FCP a LCP byly 1,1 s, TBT 0 ms a CLS 0. Po rozdělení dashboardových obrazovek do samostatně načítaných chunků klesl přenesený objem při načtení vstupní stránky z 297 KiB na 148 KiB a odhad nepoužitého JavaScriptu z 193 KiB na 64 KiB. Hlavní JS chunk se při sestavení zmenšil z přibližně 951 kB na 324 kB před kompresí. Výsledky platí pro tuto trasu a konkrétní lokální běh; dashboardové transakční stránky je vhodné při dalším ověřování změřit také.

### Použité nástroje

- Vite pro vývojový server a sestavení aplikace
- TypeScript pro typovou kontrolu
- ESLint pro statickou kontrolu zdrojového kódu
- React Developer Tools a Lighthouse/Chrome DevTools jsou vhodné nástroje pro následné ověření komponent a výkonu
