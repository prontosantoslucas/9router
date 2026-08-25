import { v4 as uuidv4 } from "uuid";
import { getAdapter } from "../driver.js";
import { parseJson, stringifyJson } from "../helpers/jsonCol.js";

/**
 * Projetos do Coder.
 *
 * ────────────────────────────────────────────────────────────────
 * POR QUE A CHAVE É O id, E NÃO O NOME
 *
 * O `checkpointStore` (localStorage) guarda o histórico em
 * `coder_checkpoints_<nomeDoProjeto>`. Isso torna renomear destrutivo: o
 * histórico antigo fica órfão sob a chave anterior e o projeto renomeado nasce
 * sem passado. Aqui o id é imutável e o nome é só um campo — renomear é UPDATE.
 *
 * A listagem NÃO carrega os arquivos. Um projeto gerado tem dezenas de arquivos
 * e trazer todos em cada abertura do seletor deixaria a lista pesada sem
 * necessidade; `getCoderProject` traz o conteúdo quando o projeto é aberto.
 * ────────────────────────────────────────────────────────────────
 */

function rowToProjeto(row, { comArquivos = true } = {}) {
  if (!row) return null;
  const p = {
    id: row.id,
    name: row.name,
    brief: parseJson(row.brief, {}),
    lastPrompt: row.lastPrompt || null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
  if (comArquivos) p.files = parseJson(row.files, []);
  else p.fileCount = parseJson(row.files, []).length;
  return p;
}

export async function listCoderProjects() {
  const db = await getAdapter();
  const rows = db.all(`SELECT * FROM coderProjects ORDER BY updatedAt DESC`);
  return rows.map((r) => rowToProjeto(r, { comArquivos: false }));
}

export async function getCoderProject(id) {
  const db = await getAdapter();
  return rowToProjeto(db.get(`SELECT * FROM coderProjects WHERE id = ?`, [id]));
}

export async function createCoderProject({ name, brief = {}, files = [], lastPrompt = null } = {}) {
  const nome = String(name || "").trim();
  if (!nome) throw new Error("nome do projeto é obrigatório");
  const db = await getAdapter();
  const now = new Date().toISOString();
  const id = uuidv4();
  db.run(
    `INSERT INTO coderProjects(id, name, brief, files, lastPrompt, createdAt, updatedAt) VALUES(?, ?, ?, ?, ?, ?, ?)`,
    [id, nome, stringifyJson(brief), stringifyJson(files), lastPrompt, now, now]
  );
  return getCoderProject(id);
}

/**
 * Atualização parcial. Só toca o que foi passado: salvar arquivos não apaga o
 * brief, e renomear não apaga os arquivos — que é o erro fácil de cometer com
 * um UPDATE que escreve todas as colunas de uma vez.
 */
export async function updateCoderProject(id, patch = {}) {
  const db = await getAdapter();
  let resultado = null;
  db.transaction(() => {
    const row = db.get(`SELECT * FROM coderProjects WHERE id = ?`, [id]);
    if (!row) return;

    const campos = [];
    const valores = [];
    if (patch.name != null) {
      const nome = String(patch.name).trim();
      if (!nome) throw new Error("nome não pode ficar vazio");
      campos.push("name = ?");
      valores.push(nome);
    }
    if (patch.brief != null) { campos.push("brief = ?"); valores.push(stringifyJson(patch.brief)); }
    if (patch.files != null) { campos.push("files = ?"); valores.push(stringifyJson(patch.files)); }
    if (patch.lastPrompt !== undefined) { campos.push("lastPrompt = ?"); valores.push(patch.lastPrompt); }

    // Sem campo nenhum, não mexe no updatedAt: um PATCH vazio não deve
    // reordenar a lista (que é ordenada por updatedAt).
    if (campos.length === 0) { resultado = rowToProjeto(row); return; }

    campos.push("updatedAt = ?");
    valores.push(new Date().toISOString());
    valores.push(id);
    db.run(`UPDATE coderProjects SET ${campos.join(", ")} WHERE id = ?`, valores);
    resultado = rowToProjeto(db.get(`SELECT * FROM coderProjects WHERE id = ?`, [id]));
  });
  return resultado;
}

export async function deleteCoderProject(id) {
  const db = await getAdapter();
  let apagou = false;
  db.transaction(() => {
    const row = db.get(`SELECT id FROM coderProjects WHERE id = ?`, [id]);
    if (!row) return;
    db.run(`DELETE FROM coderProjects WHERE id = ?`, [id]);
    apagou = true;
  });
  return apagou;
}
