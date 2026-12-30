// Cliente MCP que arranca o servidor e verifica cada passo, sem LLM. Usa uma cópia das notas.
import { copyFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const copia = join(mkdtempSync(join(tmpdir(), "notas-")), "notas.json");
copyFileSync(join(import.meta.dirname, "notas.json"), copia);

const cliente = new Client({ name: "verificador", version: "1.0.0" });
await cliente.connect(
  new StdioClientTransport({
    command: process.execPath,
    args: [join(import.meta.dirname, "servidor.ts")],
    env: { ...(process.env as Record<string, string>), NOTAS_FICHEIRO: copia },
    stderr: "ignore",
  }),
);

let falhas = 0;
async function verificar(nome: string, teste: () => Promise<boolean>) {
  let ok = false;
  try { ok = await teste(); } catch { /* conta como falha */ }
  if (!ok) falhas++;
  console.log(`${ok ? "OK   " : "FALTA"} ${nome}`);
}
async function chamar(name: string, args: Record<string, unknown>) {
  const r = await cliente.callTool({ name, arguments: args });
  const texto = r.content.map((c) => (c.type === "text" ? c.text : "")).join("\n");
  return { texto, erro: r.isError === true };
}

await verificar("Passo 1: pesquisar_notas existe", async () =>
  (await cliente.listTools()).tools.some((t) => t.name === "pesquisar_notas"));
await verificar("Passo 1: «REUNIAO» encontra «Reunião»", async () => {
  const r = await chamar("pesquisar_notas", { termo: "REUNIAO" });
  return !r.erro && r.texto.includes("Reunião de arranque");
});
await verificar("Passo 1: a nota arquivada não aparece", async () => {
  const r = await chamar("pesquisar_notas", { termo: "" });
  return !r.erro && r.texto.includes("Lista de compras") && !r.texto.includes("Rascunho antigo");
});
await verificar("Passo 2: criar_nota guarda e a pesquisa encontra", async () => {
  const c = await chamar("criar_nota", { titulo: "Nota do verificador", conteudo: "Texto" });
  return !c.erro && (await chamar("pesquisar_notas", { termo: "verificador" })).texto.includes("Nota do verificador");
});
await verificar("Passo 2: título só com espaços é recusado com erro", async () => {
  const r = await chamar("criar_nota", { titulo: "   ", conteudo: "Texto" });
  return r.erro && r.texto.includes("título");
});
await verificar("Passo 3: notas://resumo mostra o total", async () => {
  const r = await cliente.readResource({ uri: "notas://resumo" });
  return r.contents.some((c) => "text" in c && c.text.includes("Total:"));
});

await cliente.close();
console.log(falhas ? `\nFaltam ${falhas} de 6.` : "\nTudo certo: 6 de 6.");
process.exitCode = falhas ? 1 : 0;
