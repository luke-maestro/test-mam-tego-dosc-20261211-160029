---
project: "Dziennik treningów"
version: 1
status: accepted
created: 2026-12-11
updated: 2026-12-11
---

# PRD: Dziennik treningów

Ania zapisuje treningi w notatkach i nie widzi, ile trenowała w tygodniu. Strona pokazuje listę jej treningów.

### Scenariusz pierwszej wersji

Factory sprawdza te kroki sama przed scaleniem kawałka; każdy krok ma odpowiedź tak albo nie.

1. Otwórz stronę `/`. Czy widać listę treningów z datą, rodzajem i liczbą minut?
   Na żywo: ścieżka strona; test bez przeglądarki sprawdza listę w odpowiedzi strony; stan końcowy: „strona odpowiada 200 z listą treningów”; sprzątanie: „nic nie tworzy”.
2. Dopisz trening z datą, rodzajem i liczbą minut. Czy nowy trening jest na liście na stronie `/`?
   Na żywo: ścieżka wpis; test bez przeglądarki sprawdza dopisanie i listę; stan końcowy: „trening testowy jest na liście”; sprzątanie: „usuwa trening testowy”.

## Wymagania

- US-01: Ania widzi listę swoich treningów z datą, rodzajem i liczbą minut.
- US-02: Ania dopisuje trening z datą, rodzajem i liczbą minut.
- FR-001: strona `/` pokazuje listę treningów; punkt `/zdrowie` odpowiada `ok`.
