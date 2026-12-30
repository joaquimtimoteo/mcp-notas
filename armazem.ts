// Guarda as notas num ficheiro JSON. Notas fictícias.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Nota } from "./notas.ts";

const FICHEIRO = process.env.NOTAS_FICHEIRO ?? join(import.meta.dirname, "notas.json");

export function lerNotas(): Nota[] {
  return existsSync(FICHEIRO) ? JSON.parse(readFileSync(FICHEIRO, "utf8")) : [];
}

export function gravarNotas(notas: Nota[]): void {
  writeFileSync(FICHEIRO, JSON.stringify(notas, null, 2) + "\n");
}
