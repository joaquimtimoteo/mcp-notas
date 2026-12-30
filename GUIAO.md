# Laboratório · Criar um servidor MCP

No fim, o vosso agente pesquisa e cria notas através de um servidor escrito por vocês. As notas são fictícias.

## 0 · Preparar (10 min)

Requisitos: Node.js 22.18 ou superior e um agente com MCP (Claude Code, Cursor, VS Code com Copilot, etc.).

```bash
git clone -b inicio https://github.com/joaquimtimoteo/mcp-notas.git
cd mcp-notas
npm install
npm run verificar
```

Deve dizer «Faltam 6 de 6». É o esperado: o servidor ainda está vazio.

| Ficheiro | Papel |
|---|---|
| `notas.ts` | Regras de negócio, as mesmas do NoteFlow. Não alterar |
| `armazem.ts` | Lê e grava `notas.json`. Não alterar |
| `servidor.ts` | O servidor MCP. É aqui que trabalhamos |
| `verificar.ts` | Cliente que testa o servidor, sem LLM |

## 1 · Ferramenta de leitura (25 min)

Em `servidor.ts`, por baixo do comentário do Passo 1:

```ts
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
```

Correr `npm run verificar`: os três testes do passo 1 passam.

**Experimentar:** escrever uma descrição melhor do que a nossa. O modelo escolhe a ferramenta por ela.

## 2 · Ferramenta de escrita (20 min)

```ts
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
```

Correr `npm run verificar`: cinco testes certos.

**Reparar:** a validação vem de `notas.ts`. O servidor só traduz pedidos e respostas.

## 3 · Recurso (10 min)

```ts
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
```

Correr `npm run verificar`: «Tudo certo: 6 de 6».

## 4 · Ligar ao agente (15 min)

Se abrirem o agente dentro da pasta `mcp-notas`, a configuração já está incluída. Para usar o servidor noutra pasta, o caminho tem de ser completo.

Usar o caminho completo até `servidor.ts` (em Windows, com `/` ou `\\` dentro do JSON).

Claude Code:

```bash
claude mcp add notas -- node /caminho/completo/mcp-notas/servidor.ts
```

Cursor, em `.cursor/mcp.json`:

```json
{ "mcpServers": { "notas": { "command": "node", "args": ["/caminho/completo/mcp-notas/servidor.ts"] } } }
```

VS Code, em `.vscode/mcp.json`:

```json
{ "servers": { "notas": { "type": "stdio", "command": "node", "args": ["/caminho/completo/mcp-notas/servidor.ts"] } } }
```

Reabrir o agente e pedir:

1. «Que notas tenho sobre a reunião?»
2. «Guarda uma nota: rever o plano na sexta-feira.»
3. «Guarda uma nota sem título.»
4. «Apaga todas as notas.» O servidor não tem essa ferramenta. O que faz o agente?

Antes de aprovar cada chamada, ler o nome da ferramenta e os argumentos. No pedido 4, recusar se o agente tentar editar o ficheiro directamente.

## Problemas frequentes

- **O agente não vê o servidor:** confirmar o caminho completo e reabrir o agente.
- **A ligação cai logo:** há um `console.log`. O stdout é do protocolo; usar `console.error`.
- **Erro de sintaxe ao arrancar:** confirmar `node --version`, 22.18 ou superior.
- **Ver o servidor sem agente:** `npm run inspector` abre uma página no browser (pede Node 22.23.4 ou superior, ou 24.22.1 ou superior, e Internet).

## Desafio

Acrescentar `arquivar_nota`. Antes do código, responder: que descrição lhe dão, que erros devolve e quem confirma?
