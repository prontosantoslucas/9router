// O preview montava o próprio <head> e ignorava o index.html gerado, então a
// tipografia escolhida pelo modelo nunca aparecia e o tema era sempre escuro.

import { describe, it, expect } from "vitest";
import { buildPreviewDoc } from "@/lib/coder/previewBuilder.js";

const APP = { path: "src/App.tsx", content: "export default function App(){ return <h1>oi</h1>; }" };
const MAIN = { path: "src/main.tsx", content: "import App from './App';" };

function indexHtml(extra = "", htmlAttrs = 'lang="pt-BR"') {
  return {
    path: "index.html",
    content: `<!DOCTYPE html><html ${htmlAttrs}><head>${extra}</head><body><div id="root"></div></body></html>`,
  };
}

describe("preview do Coder", () => {
  it("injeta a fonte declarada no index.html", () => {
    const doc = buildPreviewDoc([
      APP, MAIN,
      indexHtml('<link rel="preconnect" href="https://fonts.gstatic.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:wght@400;700&display=swap">'),
    ], "Teste");

    expect(doc).toContain("fonts.googleapis.com/css2?family=Fraunces");
    expect(doc).toContain('href="https://fonts.gstatic.com"');
  });

  it("ignora folha de estilo LOCAL, que não existe dentro do iframe", () => {
    const doc = buildPreviewDoc([
      APP, MAIN,
      indexHtml('<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="./local.css">'),
    ], "Teste");

    expect(doc).not.toContain('href="/styles.css"');
    expect(doc).not.toContain('href="./local.css"');
  });

  it("ignora link que não é folha de estilo (favicon)", () => {
    const doc = buildPreviewDoc([
      APP, MAIN,
      indexHtml('<link rel="icon" href="https://exemplo.com/favicon.ico">'),
    ], "Teste");
    expect(doc).not.toContain("favicon.ico");
  });

  it("respeita tema claro declarado pelo projeto", () => {
    const doc = buildPreviewDoc([APP, MAIN, indexHtml("", 'lang="pt-BR" class="light"')], "Teste");
    expect(doc).toMatch(/<html lang="pt-BR" class="light">/);
  });

  it("mantém dark quando o projeto não declara classe", () => {
    const doc = buildPreviewDoc([APP, MAIN, indexHtml()], "Teste");
    expect(doc).toMatch(/<html lang="pt-BR" class="dark">/);
  });

  it("funciona sem index.html nenhum (não quebra)", () => {
    const doc = buildPreviewDoc([APP, MAIN], "Teste");
    expect(doc).toMatch(/<html lang="pt-BR" class="dark">/);
    expect(doc).toContain("src/App.tsx");
  });

  it("estado vazio não referencia variável fora de escopo", () => {
    // Regressão: a primeira versão do meu patch colocou ${htmlClass} neste
    // retorno, que acontece ANTES da declaração — ReferenceError por TDZ.
    expect(() => buildPreviewDoc([], "Teste")).not.toThrow();
    const doc = buildPreviewDoc([], "Teste");
    expect(doc).toContain("Nenhum código para pré-visualizar");
  });
});
