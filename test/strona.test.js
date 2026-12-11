import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { strona, TRENINGI } from "../src/index.js";

test("strona pokazuje każdy trening", () => {
  const html = strona(TRENINGI);
  assert.match(html, /2026-12-08 · bieg · 32 min/);
  assert.match(html, /2026-12-10 · rower · 55 min/);
});

test("strona na / pokazuje listę treningów", async () => {
  const odpowiedz = await worker.fetch(new Request("https://przyklad.invalid/"));
  assert.equal(odpowiedz.status, 200);
  const tekst = await odpowiedz.text();
  for (const t of TRENINGI) {
    assert.ok(tekst.includes(`${t.data} · ${t.rodzaj} · ${t.minuty} min`));
  }
});

test("punkt zdrowia odpowiada ok", async () => {
  const odpowiedz = await worker.fetch(new Request("https://przyklad.invalid/zdrowie"));
  assert.equal(odpowiedz.status, 200);
  assert.equal(await odpowiedz.text(), "ok");
});

test("lokalny serwer odpowiada listą na /", async () => {
  const { serwer } = await import("../src/lokalnie.js");
  const s = serwer();
  await new Promise((r) => s.listen(0, "127.0.0.1", r));
  try {
    const odpowiedz = await fetch(`http://127.0.0.1:${s.address().port}/`);
    assert.equal(odpowiedz.status, 200);
    assert.match(await odpowiedz.text(), /2026-12-10 · rower · 55 min/);
    const zdrowie = await fetch(`http://127.0.0.1:${s.address().port}/zdrowie`);
    assert.equal(await zdrowie.text(), "ok");
  } finally {
    s.close();
  }
});

// Starter sprawdzenia na żywo: z PORT sam startuje instancję strony (port inny niż domyślny 8787), bez PORT niczego nie startuje.
async function wolnyPort() {
  const { createServer } = await import("node:net");
  const s = createServer();
  await new Promise((r) => s.listen(0, "127.0.0.1", r));
  const { port } = s.address();
  await new Promise((r) => s.close(r));
  return port;
}

async function uruchomStarter(env) {
  const { execFile } = await import("node:child_process");
  const { mkdtempSync, readFileSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const folder = mkdtempSync(join(tmpdir(), "na-zywo-"));
  const plik = join(folder, "wynik.json");
  const baza = { ...process.env, NA_ZYWO_WYNIK: plik };
  delete baza.PORT;
  try {
    await new Promise((resolve, reject) => {
      execFile(process.execPath, ["narzedzia/na_zywo.js"], { cwd: new URL("..", import.meta.url), env: { ...baza, ...env } },
        (blad) => (blad ? reject(blad) : resolve()));
    });
    return JSON.parse(readFileSync(plik, "utf8"));
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

test("starter z PORT startuje instancję na tym porcie i uznaje stronę za przeszło", async () => {
  const port = await wolnyPort();
  const wynik = await uruchomStarter({ PORT: String(port), NA_ZYWO_ADRES: `http://127.0.0.1:${port}` });
  assert.notEqual(port, 8787);
  assert.equal(wynik.wynik, "przeszło");
});

test("starter bez PORT niczego nie startuje i bez strony pod adresem daje nie przeszło", async () => {
  const port = await wolnyPort();
  const wynik = await uruchomStarter({ NA_ZYWO_ADRES: `http://127.0.0.1:${port}` });
  assert.equal(wynik.wynik, "nie przeszło");
});
