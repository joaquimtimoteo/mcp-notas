// Regras de negócio das notas: as mesmas da aplicação NoteFlow. Não sabem que o MCP existe.

export type Nota = {
  id: string;
  title: string;
  content: string;
  isFavorite: boolean;
  isArchived: boolean;
  categoryId: string | null;
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
};

export type DadosNota = { title: string; content: string };

export type ResultadoCriar =
  | { ok: true; nota: Nota }
  | { ok: false; erro: string };

export const TITULO_MAX = 120;

/** RF-01, RF-02: valida os dados e devolve a nota nova, ou a razão da recusa. */
export function criarNota(
  dados: DadosNota,
  id: string,
  agora: string,
): ResultadoCriar {
  const title = dados.title.trim();
  if (title === "") return { ok: false, erro: "O título é obrigatório." };
  if (title.length > TITULO_MAX) {
    return { ok: false, erro: `O título não pode passar de ${TITULO_MAX} caracteres.` };
  }
  return {
    ok: true,
    nota: {
      id,
      title,
      content: dados.content.trim(),
      isFavorite: false,
      isArchived: false,
      categoryId: null,
      createdAt: agora,
      updatedAt: agora,
    },
  };
}

/** RF-03: notas não arquivadas, da actualização mais recente para a mais antiga. */
export function listarNotas(notas: readonly Nota[]): Nota[] {
  return notas
    .filter((n) => !n.isArchived)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
}

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** RF-04: procura no título e no conteúdo, sem distinguir maiúsculas nem acentos. */
export function pesquisarNotas(notas: readonly Nota[], termo: string): Nota[] {
  const alvo = normalizar(termo);
  const visiveis = listarNotas(notas);
  if (alvo === "") return visiveis;
  return visiveis.filter(
    (n) => normalizar(n.title).includes(alvo) || normalizar(n.content).includes(alvo),
  );
}
