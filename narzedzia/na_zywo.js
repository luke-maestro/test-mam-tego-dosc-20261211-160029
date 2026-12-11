// Sprawdzenie na żywo kroku „strona”: GET adresu z NA_ZYWO_ADRES (wersja bez włączenia przed publikacją, produkcja po
// niej) z nagłówkiem obejścia ochrony, gdy autopilot go daje, i plik wyniku pod NA_ZYWO_WYNIK.
import { writeFileSync } from "node:fs";

const adres = process.env.NA_ZYWO_ADRES;
const naglowki = {};
if (process.env.NA_ZYWO_OBEJSCIE_NAGLOWEK) naglowki[process.env.NA_ZYWO_OBEJSCIE_NAGLOWEK] = process.env.NA_ZYWO_OBEJSCIE;
if (process.env.NA_ZYWO_CIASTECZKO) naglowki.cookie = process.env.NA_ZYWO_CIASTECZKO;
let wynik;
let dowod = "strona: brak odpowiedzi";
try {
  const odpowiedz = await fetch(new URL("/", adres), { headers: naglowki });
  const tekst = await odpowiedz.text();
  dowod = `strona: HTTP ${odpowiedz.status}`;
  wynik = odpowiedz.status === 200 && tekst.includes("Dziennik treningów")
    ? { wynik: "przeszło", powod: "strona odpowiada 200 z listą treningów" }
    : { wynik: "nie przeszło", powod: `strona odpowiada HTTP ${odpowiedz.status}` };
} catch (blad) {
  wynik = { wynik: "nie przeszło", powod: `brak odpowiedzi: ${blad.message}` };
}
writeFileSync(process.env.NA_ZYWO_WYNIK, JSON.stringify({
  ...wynik, ustawienia: "docelowe", atrapy: [], uslugi: [], dowod,
  sprzatanie: { usuniete: [], wynik: "nic nie tworzy" },
}));
