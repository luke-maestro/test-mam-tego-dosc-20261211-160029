// Lokalne uruchomienie strony: ten sam Worker pod serwerem Node, na HOST (domyślnie 127.0.0.1) i PORT.
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import worker from "./index.js";

export function serwer() {
  return createServer(async (zadanie, odpowiedz) => {
    const wynik = await worker.fetch(new Request(new URL(zadanie.url, "http://lokalnie.invalid")));
    odpowiedz.writeHead(wynik.status, Object.fromEntries(wynik.headers));
    odpowiedz.end(Buffer.from(await wynik.arrayBuffer()));
  });
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 8787);
  const host = process.env.HOST || "127.0.0.1";
  serwer().listen(port, host, () => console.log(`strona: http://${host}:${port}/`));
}
