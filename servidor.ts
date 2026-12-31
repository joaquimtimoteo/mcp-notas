// Servidor MCP das notas. Esqueleto: completar com o guião.
import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import * as z from "zod";
import { gravarNotas, lerNotas } from "./armazem.ts";
import { criarNota, listarNotas, pesquisarNotas } from "./notas.ts";

const server = new McpServer({ name: "notas", version: "1.0.0" });

// Passo 1: ferramenta pesquisar_notas


// Passo 2: ferramenta criar_nota


// Passo 3: recurso notas://resumo


await server.connect(new StdioServerTransport());
// O stdout é do protocolo. Mensagens para pessoas vão sempre para o stderr.
console.error("Servidor de notas à espera de pedidos.");
