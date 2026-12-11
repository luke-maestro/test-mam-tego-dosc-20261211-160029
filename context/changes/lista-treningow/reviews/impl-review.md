<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: lista-treningow

- **Plan**: context/changes/lista-treningow/plan.md
- **Scope**: Phase 1 of 1 (zakres `17af5d8^..HEAD`, razem z poprawką sprawdzenia na żywo, PC1)
- **Date**: 2026-12-11
- **Verdict**: APPROVED
- **Findings**: 0 critical, 1 warnings, 3 observations

## Sprawdzenie kryteriów

- Faza 1, `node --test --test-name-pattern="strona na / pokazuje listę treningów"` → bez przebiegu: bramka przed scaleniem (krok autopilota, przegląd nie zmienił kodu przed tą oceną; `--ran`: `RAN:` bo drzewo poza `context/` różni się od commita 08b17ef o poprawkę PC1).
- Faza 1, `node --test` → bez przebiegu: bramka przed scaleniem (tak samo).
- C1: test `test/strona.test.js:13-20` woła `worker.fetch` dla `/`, sprawdza status 200 i każdy trening z `TRENINGI` jako `data · rodzaj · minuty min`; polecenie `node --test` biegnie w bramce przed scaleniem.
- C2: spełnione. Linia `- strona: \`node narzedzia/na_zywo.js\`` jest w `CLAUDE.md:32`; `narzedzia/na_zywo.js:21-25` uznaje „przeszło” przy statusie 200 z tekstem „Dziennik treningów”, a wynik ma `sprzatanie: nic nie tworzy` (`narzedzia/na_zywo.js:36`); plików nie tworzy.
- Punkt (1) Sekrety w CI: gałąź nie dodaje ani nie zmienia plików w `.github/workflows/` ani w `context/changes/lista-treningow/chronione/.github/workflows/` (`git diff --stat`), więc nie ma czego oceniać; przechodzi.
- Punkt (2) Migracje bazy: gałąź nie dodaje migracji bazy (aplikacja nie ma bazy); przechodzi.
- Linie samonaprawy w `## Zatrzymania autopilota`: linia po porażce sprawdzenia na żywo ma trzy części (Fałszywe założenie, Co jeszcze je łamie, Poprawka); druga linia („dopisałem PC1…”) to samonaprawa bez porażki sprawdzenia przed nią i nie jest uwagą. Test poprawki: F1.

## Findings

### F1 — Poprawka samonaprawy ma test tylko dla serwera, nie dla startera, który padł

- **Severity**: ⚠️ WARNING
- **Location**: test/strona.test.js:26-39, narzedzia/na_zywo.js:8-15
- **Detail**: Poprawka ma dwie części: `src/lokalnie.js` i start instancji w `narzedzia/na_zywo.js`. Test „lokalny serwer odpowiada listą na /” pada bez pierwszej części (brak pliku), ale tylko dla `/` i `/zdrowie`, czyli przykładów z zatrzymania, i woła `serwer()` na porcie 0, więc nie sprawdza ani czytania `PORT` i `HOST` w `src/lokalnie.js:14-17`, ani startu instancji w starterze. Prawdziwa przyczyna porażki (starter bez instancji pod `127.0.0.1:PORT`) nie ma żadnego testu; brak przypadków: z `PORT` starter uruchamia instancję i daje „przeszło” na porcie innym niż domyślny 8787, bez `PORT` niczego nie startuje (nieosiągalny adres daje „nie przeszło”). Reguła samonaprawy: poprawka w programie ma test, który bez niej pada i sprawdza też inny przykład z rodziny.
- **Example**: `PORT=39123 NA_ZYWO_ADRES=http://127.0.0.1:39123 NA_ZYWO_WYNIK=<plik> node narzedzia/na_zywo.js` → oczekiwane (kryterium C2 po poprawce): wynik „przeszło”; bez startu instancji w starterze: „nie przeszło”, `brak odpowiedzi: fetch failed`. Dziś żaden test tego nie sprawdza.
- **Fix**: Dodać do `test/strona.test.js` test, który uruchamia `node narzedzia/na_zywo.js` z `PORT` na wolnym porcie innym niż 8787, `NA_ZYWO_ADRES` na ten port i tymczasowym `NA_ZYWO_WYNIK`, i oczekuje „przeszło”; drugi przypadek bez `PORT` z nieosiągalnym adresem oczekuje „nie przeszło”.
  - Intent: within
- **Decision**: AUTO-FIX (normalne używanie): poprawka samonaprawy zmieniła ścieżkę startu instancji w starterze, którą idzie kryterium C2 przy każdym sprawdzeniu na żywo, a ta ścieżka (czytanie `PORT`, start instancji, brak startu bez `PORT`) nie ma testu, który bez poprawki pada, więc reguła samonaprawy nie jest spełniona.

### F2 — Plan nadal mówi, że C2 nie wymaga zmian w kodzie

- **Severity**: 👁 OBSERVATION
- **Location**: context/changes/lista-treningow/plan.md:5, 19
- **Detail**: „Overview” i „Decyzje planu” twierdzą, że `narzedzia/na_zywo.js` już spełnia C2 bez zmian; po PC1 to nieprawda. PC1 jest dopisane zgodnie z regułą append-only i opisuje odejście, więc to tylko spójność opisu.
- **Fix**: Brak potrzeby; PC1 jest zapisem odejścia od planu.
- **Decision**: AUTO-SKIP (styl): to tylko opis w Overview i w Decyzjach planu, a odejście od planu jest już zapisane w PC1 zgodnie z regułą append-only.

### F3 — Starter sprawdzenia na żywo: ścieżka względna i sprzątanie po sygnale

- **Severity**: 👁 OBSERVATION
- **Location**: narzedzia/na_zywo.js:10, 30
- **Detail**: `spawn(..., ["src/lokalnie.js"])` działa tylko z korzenia projektu; `instancja.kill()` jest wywoływane tylko na zwykłej ścieżce, więc po zabiciu startera sygnałem dziecko zostaje i zajmuje port; gdy port jest już zajęty, dziecko kończy się `EADDRINUSE`, a pętla łączy się z obcym procesem.
- **Fix**: Wziąć ścieżkę z `import.meta.url` i dodać `process.on("exit"/"SIGTERM")` zabijające dziecko.
- **Decision**: AUTO-SKIP (przypadek szczególny): uruchomienie startera spoza korzenia projektu, zabicie go sygnałem i zajęty port to przypadki wymyślone, bo `CLAUDE.md` i C2 każą uruchamiać `node narzedzia/na_zywo.js` z korzenia, a w „Chroni przed” nie ma takiego ataku.

### F4 — Lokalny serwer: wyjątek w handlerze kończy proces

- **Severity**: 👁 OBSERVATION
- **Location**: src/lokalnie.js:7-11
- **Detail**: Handler `async` bez `try/catch`; `new URL(zadanie.url, base)` rzuca dla np. `//`, a odrzucona obietnica w handlerze kończy proces Node 22. `Object.fromEntries(wynik.headers)` gubi powtórzone nagłówki (obecny Worker takich nie ustawia). Serwer służy tylko do uruchomienia lokalnego i sprawdzenia na żywo.
- **Fix**: Owinąć handler w `try/catch` i odpowiadać 400 przy błędzie adresu.
- **Decision**: AUTO-SKIP (przypadek szczególny): żądanie z adresem takim jak `//`, które wywala lokalny serwer, nie zdarza się przy normalnym używaniu (serwer słucha na 127.0.0.1 i służy tylko do uruchomienia lokalnego i sprawdzenia na żywo), nie daje agentowi ani obcemu żadnych nowych uprawnień i nie jest atakiem z „Chroni przed”.
