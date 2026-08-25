"use client";

// Assistente de criação: as perguntas em sequência que substituem "descreva sua
// ideia num campo em branco".
//
// ────────────────────────────────────────────────────────────────
// POR QUE PERGUNTAR EM VEZ DE PEDIR UM PROMPT
//
// Campo em branco transfere para o cliente um trabalho que é nosso: saber o que
// um site precisa ter. Quem digita "site para minha clínica" recebe o visual
// médio da internet, porque foi isso que o pedido especificou.
//
// Cada pergunta aqui existe porque a resposta muda o resultado de forma
// verificável — nome, categoria (o que a página precisa ter), estilo (a direção
// estética), referências (a sensação) e logo (a paleta). Nenhuma pergunta é
// decorativa, e só o NOME é obrigatório: exigir cinco respostas para gerar
// qualquer coisa faz o usuário desistir na terceira.
// ────────────────────────────────────────────────────────────────

import { useState } from "react";
import { CATEGORIAS, ESTILOS } from "@/lib/coder/briefPrompt";

const PASSOS = ["nome", "categoria", "estilo", "referencias", "logo"];
const TITULOS = {
  nome: "Como se chama?",
  categoria: "Que tipo de negócio é?",
  estilo: "Qual direção visual?",
  referencias: "Tem referências?",
  logo: "Tem um logo?",
};
const LIMITE_LOGO_KB = 400;

export default function AssistenteCriacao({ aberto, onFechar, onGerar, brief: briefInicial = null }) {
  const [passo, setPasso] = useState(0);
  const [brief, setBrief] = useState(() => briefInicial || {
    nome: "", categoria: "", estilo: "", referencias: "", observacoes: "", logoDataUri: null, logoNome: null,
  });
  const [erroLogo, setErroLogo] = useState(null);

  if (!aberto) return null;

  const atual = PASSOS[passo];
  const ultimo = passo === PASSOS.length - 1;
  const set = (campo, valor) => setBrief((b) => ({ ...b, [campo]: valor }));

  // Só o nome trava o avanço. O resto tem default razoável e pode ficar vazio.
  const podeAvancar = atual !== "nome" || !!brief.nome.trim();

  const lerLogo = (file) => {
    setErroLogo(null);
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      setErroLogo("Isso não é uma imagem.");
      return;
    }
    // O logo vai como data URI dentro do projeto. Arquivo grande estoura o
    // payload da geração e o limite de contexto do modelo — melhor barrar aqui
    // com o motivo do que falhar depois sem explicação.
    if (file.size > LIMITE_LOGO_KB * 1024) {
      setErroLogo(`Imagem de ${Math.round(file.size / 1024)}KB — o limite é ${LIMITE_LOGO_KB}KB. Use uma versão menor (PNG ou SVG).`);
      return;
    }
    const fr = new FileReader();
    fr.onload = () => setBrief((b) => ({ ...b, logoDataUri: String(fr.result), logoNome: file.name }));
    fr.onerror = () => setErroLogo("Não consegui ler o arquivo.");
    fr.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="flex w-full max-w-lg flex-col overflow-hidden rounded-xl border border-border bg-surface text-text-main shadow-elevated">
        {/* Cabeçalho com progresso */}
        <div className="shrink-0 border-b border-border bg-bg-alt/50 px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[20px] text-brand-500">auto_awesome</span>
              <h2 className="text-base font-bold">Novo site</h2>
            </div>
            <button
              type="button"
              onClick={onFechar}
              className="rounded-md p-1 text-text-muted hover:bg-surface-2 hover:text-text-main"
            >
              ✕
            </button>
          </div>
          <div className="mt-3 flex gap-1">
            {PASSOS.map((p, i) => (
              <div
                key={p}
                className={`h-1 flex-1 rounded-full ${i <= passo ? "bg-brand-500" : "bg-border"}`}
              />
            ))}
          </div>
          <p className="mt-2 text-[11px] text-text-muted">
            Passo {passo + 1} de {PASSOS.length} · {TITULOS[atual]}
          </p>
        </div>

        {/* Corpo da pergunta */}
        <div className="min-h-[220px] space-y-3 p-5">
          {atual === "nome" && (
            <>
              <label className="block text-sm font-semibold">Nome do negócio</label>
              <input
                autoFocus
                value={brief.nome}
                onChange={(e) => set("nome", e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && podeAvancar) setPasso(passo + 1); }}
                placeholder="Ex.: Clínica Sorriso Vivo"
                className="w-full rounded-lg border border-border bg-transparent p-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />
              <p className="text-[11px] text-text-muted">
                É o único campo obrigatório — o nome aparece no site e dá o tom do texto.
              </p>
            </>
          )}

          {atual === "categoria" && (
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIAS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => { set("categoria", c.id); setPasso(passo + 1); }}
                  title={c.contexto}
                  className={`rounded-lg border p-2.5 text-left text-xs transition-colors ${
                    brief.categoria === c.id
                      ? "border-brand-500 bg-brand-500/10 font-semibold text-brand-500"
                      : "border-border bg-surface-2 hover:border-brand-500/50"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}

          {atual === "estilo" && (
            <div className="grid grid-cols-2 gap-2">
              {ESTILOS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => { set("estilo", s.id); setPasso(passo + 1); }}
                  title={s.contrato}
                  className={`rounded-lg border p-2.5 text-left text-xs transition-colors ${
                    brief.estilo === s.id
                      ? "border-brand-500 bg-brand-500/10 font-semibold text-brand-500"
                      : "border-border bg-surface-2 hover:border-brand-500/50"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}

          {atual === "referencias" && (
            <>
              <label className="block text-sm font-semibold">Sites que você gosta</label>
              <input
                autoFocus
                value={brief.referencias}
                onChange={(e) => set("referencias", e.target.value)}
                placeholder="Ex.: stripe.com, o site do Sesc"
                className="w-full rounded-lg border border-border bg-transparent p-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />
              <label className="mt-3 block text-sm font-semibold">Algo específico que precisa ter?</label>
              <textarea
                value={brief.observacoes}
                onChange={(e) => set("observacoes", e.target.value)}
                rows={3}
                placeholder="Ex.: botão de WhatsApp fixo, tabela de preços, mapa da unidade"
                className="w-full resize-none rounded-lg border border-border bg-transparent p-2.5 text-sm focus:border-brand-500 focus:outline-none"
              />
              <p className="text-[11px] text-text-muted">
                As referências servem de direção de sensação — o site não sai como cópia delas.
              </p>
            </>
          )}

          {atual === "logo" && (
            <>
              <label className="block text-sm font-semibold">Logo (opcional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => lerLogo(e.target.files?.[0])}
                className="w-full rounded-lg border border-border bg-transparent p-2 text-xs"
              />
              {erroLogo && <p className="text-[11px] text-danger">{erroLogo}</p>}
              {brief.logoDataUri && (
                <div className="flex items-center gap-3 rounded-lg border border-border bg-surface-2 p-2.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={brief.logoDataUri} alt="Logo enviado" className="h-10 w-10 rounded object-contain" />
                  <span className="min-w-0 flex-1 truncate text-xs text-text-muted">{brief.logoNome}</span>
                  <button
                    type="button"
                    onClick={() => setBrief((b) => ({ ...b, logoDataUri: null, logoNome: null }))}
                    className="text-[11px] font-bold text-danger hover:underline"
                  >
                    remover
                  </button>
                </div>
              )}
              <p className="text-[11px] text-text-muted">
                Com logo, a paleta do site é construída a partir dele em vez de competir com ele.
              </p>
            </>
          )}
        </div>

        {/* Navegação */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-border p-4">
          <button
            type="button"
            onClick={() => setPasso(Math.max(0, passo - 1))}
            disabled={passo === 0}
            className="rounded-lg border border-border px-3 py-2 text-xs font-bold text-text-muted disabled:opacity-40 hover:text-text-main"
          >
            Voltar
          </button>

          <div className="flex items-center gap-2">
            {!ultimo && (
              // "Pular" existe para o caminho de poucos cliques: nome + gerar.
              <button
                type="button"
                onClick={() => setPasso(passo + 1)}
                disabled={!podeAvancar}
                className="text-xs font-semibold text-text-muted hover:text-text-main disabled:opacity-40"
              >
                pular
              </button>
            )}
            {ultimo ? (
              <button
                type="button"
                onClick={() => onGerar(brief)}
                disabled={!brief.nome.trim()}
                className="rounded-lg bg-brand-500 px-4 py-2 text-xs font-bold text-white hover:bg-brand-600 disabled:opacity-40"
              >
                Gerar site
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPasso(passo + 1)}
                disabled={!podeAvancar}
                className="rounded-lg bg-brand-500 px-4 py-2 text-xs font-bold text-white hover:bg-brand-600 disabled:opacity-40"
              >
                Continuar
              </button>
            )}
          </div>
        </div>

        {/* Atalho honesto: dá para gerar já com o nome, sem responder o resto. */}
        {passo === 0 && (
          <button
            type="button"
            onClick={() => onGerar(brief)}
            disabled={!brief.nome.trim()}
            className="border-t border-border py-2.5 text-[11px] font-semibold text-text-muted hover:bg-surface-2 hover:text-text-main disabled:opacity-40"
          >
            Gerar já com o nome — eu escolho o resto
          </button>
        )}
      </div>
    </div>
  );
}
