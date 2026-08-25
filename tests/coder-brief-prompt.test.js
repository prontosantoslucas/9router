// Contrato do prompt do assistente de criação.
//
// A regra anti-invenção nasceu de um teste real: com "escreva conteúdo real e
// específico", o modelo produziu número de CRO, lista de convênios credenciados
// e regras de carência TISS — tudo inventado, para uma clínica fictícia. Em
// demo é inofensivo; no site de um cliente é publicidade falsa.

import { describe, it, expect } from "vitest";
import { montarPromptDoBrief, CATEGORIAS, ESTILOS, PROIBICOES } from "@/lib/coder/briefPrompt.js";

describe("prompt do brief", () => {
  it("proíbe inventar dado regulado e manda usar marcador", () => {
    const p = montarPromptDoBrief({ nome: "Clínica X", categoria: "clinica", estilo: "editorial" });
    expect(p).toMatch(/N[ÃA]O invente dado verific[áa]vel ou regulado/i);
    expect(p).toMatch(/CRO/);
    expect(p).toMatch(/CNPJ/);
    expect(p).toMatch(/marcador expl[íi]cito/i);
  });

  it("proíbe as fontes genéricas e o gradiente roxo", () => {
    const p = montarPromptDoBrief({ nome: "X" });
    for (const proibida of ["Inter", "Roboto", "Arial", "Helvetica"]) {
      expect(p).toContain(proibida);
    }
    expect(p).toMatch(/gradiente roxo/i);
  });

  it("exige responsivo com critério verificável, não adjetivo", () => {
    const p = montarPromptDoBrief({ nome: "X" });
    expect(p).toContain("360px");
    expect(p).toMatch(/sem.*rolagem horizontal|rolagem horizontal/i);
    expect(p).toContain("44px");
  });

  it("todo estilo carrega contrato concreto, não só rótulo", () => {
    for (const e of ESTILOS) {
      const p = montarPromptDoBrief({ nome: "X", estilo: e.id });
      expect(p, `estilo ${e.id} sem contrato`).toContain(e.label);
      // Um contrato de verdade fala de tipografia e de cor.
      expect(p, `estilo ${e.id} sem tipografia`).toMatch(/Tipografia:/);
      expect(p, `estilo ${e.id} sem cor`).toMatch(/Cor:/);
    }
  });

  it("estilos diferentes produzem instruções diferentes", () => {
    const luxo = montarPromptDoBrief({ nome: "X", estilo: "luxo" });
    const brut = montarPromptDoBrief({ nome: "X", estilo: "brutalista" });
    expect(luxo).not.toBe(brut);
    expect(luxo).toMatch(/serifa cl[áa]ssica/i);
    expect(brut).toMatch(/condensada/i);
  });

  it("logo entra como módulo, não como arquivo em public/", () => {
    const p = montarPromptDoBrief({ nome: "X", logoDataUri: "data:image/png;base64,AAA" });
    expect(p).toContain("src/logo.ts");
    expect(p).toMatch(/N[ÃA]O crie outro arquivo de logo/i);
    // O VFS do preview não serve imagem: caminho em public/ daria 404.
    expect(p).not.toMatch(/public\/logo/);
  });

  it("sem logo não menciona logo nenhum", () => {
    const p = montarPromptDoBrief({ nome: "X" });
    expect(p).not.toContain("src/logo.ts");
  });

  it("cada categoria descreve quem visita, não só o rótulo", () => {
    for (const c of CATEGORIAS) {
      const p = montarPromptDoBrief({ nome: "X", categoria: c.id });
      expect(p, `categoria ${c.id}`).toContain(c.contexto);
    }
  });

  it("referências entram como direção, com proibição de clone", () => {
    const p = montarPromptDoBrief({ nome: "X", referencias: "stripe.com" });
    expect(p).toContain("stripe.com");
    expect(p).toMatch(/n[ãa]o pode parecer clone/i);
  });

  it("nome vazio não gera prompt sobre 'undefined'", () => {
    const p = montarPromptDoBrief({});
    expect(p).not.toMatch(/undefined|null/);
    expect(p).toContain("o negócio");
  });

  it("PROIBICOES é exportado e não está vazio", () => {
    expect(Array.isArray(PROIBICOES)).toBe(true);
    expect(PROIBICOES.length).toBeGreaterThanOrEqual(6);
  });
});
