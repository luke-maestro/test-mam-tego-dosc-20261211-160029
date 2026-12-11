// Sprawdzenie na żywo kroku „strona”: GET adresu z NA_ZYWO_ADRES (wersja bez włączenia przed publikacją, produkcja po
// niej) z nagłówkiem obejścia ochrony, gdy autopilot go daje, i plik wyniku pod NA_ZYWO_WYNIK.
import { writeFileSync } from "node:fs";
import { spawn } from "node:child_process";

const adres = process.env.NA_ZYWO_ADRES;
// Z PORT (przed publikacją) startuje instancję testową strony na tym porcie; bez PORT sprawdza adres wersji.
let instancja = null;
if (process.env.PORT) {
  instancja = spawn(process.execPath, ["src/lokalnie.js"], { stdio: "ignore", env: { ...process.env, HOST: "127.0.0.1" } });
  for (let i = 0; i < 50; i++) {
    try { await fetch(new URL("/zdrowie", adres)); break; } catch { await new Promise((r) => setTimeout(r, 100)); }
  }
}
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
if (instancja) instancja.kill();
writeFileSync(process.env.NA_ZYWO_WYNIK, JSON.stringify({
  ...wynik, ustawienia: "docelowe", atrapy: [], uslugi: [], dowod,
  sprzatanie: { usuniete: [], wynik: "nic nie tworzy" },
}));
