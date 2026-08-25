// Persistência dos projetos do Coder.
//
// O foco é o que o checkpointStore (localStorage) errava: histórico chaveado
// pelo NOME do projeto, o que torna renomear destrutivo. Aqui a chave é o id,
// e os testes provam que renomear preserva arquivos e brief.

import { describe, it, expect, beforeAll } from "vitest";
import {
  listCoderProjects,
  getCoderProject,
  createCoderProject,
  updateCoderProject,
  deleteCoderProject,
} from "@/lib/db/repos/coderProjectsRepo.js";

const ARQUIVOS = [
  { path: "src/App.tsx", content: "export default function App() { return <h1>oi</h1>; }" },
  { path: "index.html", content: "<div id=root></div>" },
];
const BRIEF = { nome: "Clínica Sorriso", categoria: "clinica", estilo: "editorial", referencias: "apple.com" };

describe("projetos do Coder", () => {
  let id;

  beforeAll(async () => {
    // Limpa resíduo de execuções anteriores (o banco é o mesmo do dev).
    for (const p of await listCoderProjects()) {
      if (p.name.startsWith("__teste_")) await deleteCoderProject(p.id);
    }
  });

  it("cria com brief e arquivos", async () => {
    const p = await createCoderProject({
      name: "__teste_original",
      brief: BRIEF,
      files: ARQUIVOS,
      lastPrompt: "faça um site",
    });
    expect(p.id).toBeTruthy();
    expect(p.name).toBe("__teste_original");
    expect(p.files).toHaveLength(2);
    expect(p.brief.estilo).toBe("editorial");
    id = p.id;
  });

  it("recusa nome vazio", async () => {
    await expect(createCoderProject({ name: "   " })).rejects.toThrow(/obrigat/i);
  });

  it("RENOMEAR preserva arquivos e brief", async () => {
    const p = await updateCoderProject(id, { name: "__teste_renomeado" });
    expect(p.name).toBe("__teste_renomeado");
    // O ponto do teste: com chave por nome, isto viria vazio.
    expect(p.files).toHaveLength(2);
    expect(p.files[0].path).toBe("src/App.tsx");
    expect(p.brief.nome).toBe("Clínica Sorriso");
  });

  it("SALVAR arquivos preserva o brief e o nome", async () => {
    const novos = [...ARQUIVOS, { path: "src/main.tsx", content: "createRoot(...)" }];
    const p = await updateCoderProject(id, { files: novos });
    expect(p.files).toHaveLength(3);
    expect(p.name).toBe("__teste_renomeado");
    expect(p.brief.categoria).toBe("clinica");
  });

  it("recusa renomear para vazio", async () => {
    await expect(updateCoderProject(id, { name: "  " })).rejects.toThrow(/vazio/i);
    // E não corrompeu nada.
    expect((await getCoderProject(id)).name).toBe("__teste_renomeado");
  });

  it("patch vazio não reordena a lista", async () => {
    const antes = (await getCoderProject(id)).updatedAt;
    const p = await updateCoderProject(id, {});
    expect(p.updatedAt).toBe(antes);
  });

  it("listagem não carrega os arquivos, só a contagem", async () => {
    const lista = await listCoderProjects();
    const meu = lista.find((x) => x.id === id);
    expect(meu).toBeTruthy();
    expect(meu.files).toBeUndefined();
    expect(meu.fileCount).toBe(3);
  });

  it("id inexistente devolve null em vez de lançar", async () => {
    expect(await getCoderProject("nao-existe-xyz")).toBeNull();
    expect(await updateCoderProject("nao-existe-xyz", { name: "x" })).toBeNull();
    expect(await deleteCoderProject("nao-existe-xyz")).toBe(false);
  });

  it("apaga", async () => {
    expect(await deleteCoderProject(id)).toBe(true);
    expect(await getCoderProject(id)).toBeNull();
  });
});
