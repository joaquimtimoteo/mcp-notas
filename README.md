# mcp-notas

Servidor MCP em TypeScript que dá a um agente acesso a notas. Feito para a formação de IA para desenvolvedores. As notas são fictícias.

| Oferece | Nome | O que faz |
|---|---|---|
| Ferramenta | `pesquisar_notas` | Procura no título e no conteúdo, sem distinguir maiúsculas nem acentos |
| Ferramenta | `criar_nota` | Cria uma nota; recusa título vazio ou com mais de 120 caracteres |
| Recurso | `notas://resumo` | Total e títulos das notas |

## Usar

Requisitos: Node.js 22.18 ou superior.

```bash
git clone https://github.com/joaquimtimoteo/mcp-notas.git
cd mcp-notas
npm install
npm run verificar
```

Deve terminar com «Tudo certo: 6 de 6».

Depois, abrir esta pasta no agente. As configurações do Claude Code (`.mcp.json`), do Cursor (`.cursor/mcp.json`) e do VS Code (`.vscode/mcp.json`) já estão incluídas; o agente pede autorização antes de arrancar o servidor.

Para o usar a partir de outra pasta, com o Claude Code:

```bash
claude mcp add notas -- node /caminho/completo/mcp-notas/servidor.ts
```

As notas novas ficam em `notas.json`. Para voltar às iniciais: `git checkout notas.json`.

## Fazer o laboratório

O ramo `inicio` tem o servidor por preencher. O ramo `main` tem a solução.

```bash
git switch inicio
npm run verificar   # Faltam 6 de 6
```

Seguir o [GUIAO.md](GUIAO.md).

## Ficheiros

| Ficheiro | Papel |
|---|---|
| `servidor.ts` | Servidor MCP |
| `notas.ts` | Regras de negócio, sem dependência do MCP |
| `armazem.ts` | Lê e grava `notas.json` |
| `verificar.ts` | Cliente MCP que testa o servidor, sem modelo |

## Segurança

O servidor corre com as permissões de quem o arranca e não tem ferramenta para apagar notas. Não guardar aqui dados pessoais, fiscais ou de clientes.
