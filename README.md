# Frugo Backoffice

Frontendová SPA aplikace pro správu skladu, objednávek a souvisejících procesů systému Frugo.

## Technologie

- React 19, TypeScript 6 a Vite 8
- React Router 7
- Bootstrap 5 a Bootstrap Icons
- REST API backendu Frugo

## Spuštění

Požadavky: Node.js a npm. Backend Frugo a PostgreSQL musí být spuštěné zvlášť.

1. Nainstalujte závislosti:

   ```powershell
   npm ci
   ```

2. V kořenové složce vytvořte `.env.local` s URL backendu:

   ```dotenv
   VITE_API_URL=http://localhost:8080
   ```

3. Spusťte vývojový server:

   ```powershell
   npm run dev
   ```

Vite obvykle zpřístupní aplikaci na `http://localhost:5173`.

## Funkce

- Produkty, skladové položky, lokace a palety
- Nákupní objednávky a příjem zboží
- Objednávky, vyskladnění, balení a nakládání zásilek
- Zákazníci, dodavatelé, zaměstnanci a číselníky
- Role, oprávnění, historie stavů a event log
- PDF dokumenty a skenování QR kódů

## Struktura

- `src/pages` – obrazovky aplikace
- `src/components` – sdílené a doménové komponenty
- `src/hooks` – logika načítání, formulářů a transakcí
- `src/api` – HTTP komunikace s backendem
- `src/types` – TypeScript typy pro data API
- `src/routes/routes.tsx` – chráněné obrazovky a jejich oprávnění

Stav obrazovek je spravován pomocí React hooks. Přihlašovací token a oprávnění se ukládají do `localStorage`.

## Kontrola projektu

```powershell

npm test
npm run test:e2e
npm run build
npm run lint
```

Frontendové unit testy používají Vitest a React Testing Library. End-to-end testy používají Playwright a pokrývají přihlášení, ochranu dashboardu a změnu hesla; před prvním během nainstalujte prohlížeč příkazem `npx playwright install chromium`. Testy spouštějí aplikaci na testovacím serveru a odpovědi API nahrazují testovacími daty, takže nevyžadují backend ani databázi. Profilování Lighthouse a výsledek optimalizace jsou shrnuté v technické dokumentaci.

## Dokumentace

- [Technická dokumentace (PDF)](docs/technicka-dokumentace.pdf)
- [Technická dokumentace – zdroj](docs/technicka-dokumentace.md)
- [Přehled projektu](PROJECT_OVERVIEW.md)
