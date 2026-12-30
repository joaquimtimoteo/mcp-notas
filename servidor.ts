// Servidor MCP das notas: solução de referência.
import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod";
import { gravarNotas, lerNotas } from "./armazem.ts";
import { criarNota, listarNotas, pesquisarNotas } from "./notas.ts";

const server = new McpServer({ name: "notas", version: "1.0.0" });

// Passo 1: ferramenta pesquisar_notas
server.registerTool(
  "pesquisar_notas",
  {
    description:
      "Procura notas pelo título ou conteúdo. Com o termo vazio, devolve todas. Não inclui arquivadas.",
    inputSchema: z.object({
      termo: z.string().describe("Texto a procurar; ignora maiúsculas e acentos"),
    }),
    annotations: { readOnlyHint: true },
  },
  async ({ termo }) => {
    const notas = pesquisarNotas(lerNotas(), termo);
    const texto = notas.length
      ? notas.map((n) => `[${n.id}] ${n.title}: ${n.content}`).join("\n")
      : "Nenhuma nota corresponde à pesquisa.";
    return { content: [{ type: "text", text: texto }] };
  },
);

// Passo 2: ferramenta criar_nota
server.registerTool(
  "criar_nota",
  {
    description: "Cria uma nota nova. Usar só quando o utilizador pedir para guardar algo.",
    inputSchema: z.object({
      titulo: z.string().describe("Título da nota, até 120 caracteres"),
      conteudo: z.string().describe("Texto da nota"),
    }),
    annotations: { readOnlyHint: false, destructiveHint: false },
  },
  async ({ titulo, conteudo }) => {
    const r = criarNota(
      { title: titulo, content: conteudo },
      crypto.randomUUID(),
      new Date().toISOString(),
    );
    if (!r.ok) return { content: [{ type: "text", text: r.erro }], isError: true };
    gravarNotas([...lerNotas(), r.nota]);
    return { content: [{ type: "text", text: `Nota criada: [${r.nota.id}] ${r.nota.title}` }] };
  },
);

// Passo 3: recurso notas://resumo
server.registerResource(
  "resumo",
  "notas://resumo",
  { title: "Resumo das notas", description: "Total e títulos das notas", mimeType: "text/plain" },
  async (uri) => {
    const notas = listarNotas(lerNotas());
    const texto = [`Total: ${notas.length}`, ...notas.map((n) => `- ${n.title}`)].join("\n");
    return { contents: [{ uri: uri.href, text: texto }] };
  },
);

await server.connect(new StdioServerTransport());
// O stdout é do protocolo. Mensagens para pessoas vão sempre para o stderr.
console.error("Servidor de notas à espera de pedidos.");
