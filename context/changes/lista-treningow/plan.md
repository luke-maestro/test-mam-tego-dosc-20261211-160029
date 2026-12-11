# Plan: lista-treningow

## Overview

Dodajemy test, który woła `worker.fetch` dla `/` i sprawdza status 200 oraz każdy trening z `TRENINGI` w odpowiedzi. Kod strony i sprawdzenie na żywo „strona” (`narzedzia/na_zywo.js`, linia `- strona:` w `CLAUDE.md`) już istnieją i spełniają C2 bez zmian.

**Co usuwa albo zastępuje.** Nic, bo test jest nowy; istniejący test `strona()` zostaje.

## Części

- Test strony — `test/strona.test.js`

Zmienia układ: nie

## Decyzje planu

- Test trafia do istniejącego `test/strona.test.js`, bo tam już leży test strony; nie tworzymy nowego pliku.
- Oczekiwane wiersze budujemy z `TRENINGI`, żeby test obejmował każdy trening ze stałej.
- C2 nie wymaga zmian w kodzie: `narzedzia/na_zywo.js` i linia `- strona:` już spełniają kryterium.

## What We're NOT Doing

- Dopisywania treningów (S-02) ani zapisu w bazie.
- Zmian w `src/`, `narzedzia/`, polach `## Wdrożenie` i `.github/workflows/*`.
- Testów w przeglądarce.

## Phase 1: Test odpowiedzi Workera na `/`

**Criteria**: C1, C2

### Changes Required:

#### 1. Test odpowiedzi `/`

**File**: `test/strona.test.js`
**Intent**: Test woła `worker.fetch` dla `/`; sprawdza status 200 i że treść zawiera każdy trening z `TRENINGI` jako `data · rodzaj · minuty min`.

### Success Criteria:

#### Automated Verification:

- [ ] `node --test --test-name-pattern="strona na / pokazuje listę treningów"`
- [ ] `node --test`

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

- **PC1 (Phase 1)**: Samonaprawa po porażce sprawdzenia na żywo: lokalny serwer strony i start instancji w starterze.
  - **Why**: sprawdzenie przed publikacją idzie na 127.0.0.1:PORT, a starter nie uruchamiał strony, więc nikt nie nasłuchiwał („fetch failed”).
  - **Criteria**: C1, C2
  - **Files**: `src/lokalnie.js`, `narzedzia/na_zywo.js`, `CLAUDE.md`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Test odpowiedzi Workera na `/`

#### Automated

- [x] 1.1 Test Workera dla `/` sprawdza status 200 i listę treningów — 08b17ef
- [x] 1.2 Pełny zestaw testów przechodzi — 08b17ef
