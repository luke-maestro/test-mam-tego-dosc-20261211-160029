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
