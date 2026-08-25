"use client";

// Gerenciador de projetos do Coder.
//
// A versão anterior mostrava `{proj.filesCount || 6} arquivos • Editado
// recentemente`: o "6" era fallback fixo e o "recentemente" era texto cravado,
// sem relação com data nenhuma. Aqui a contagem e a data vêm do servidor, e
// quando não há dado o campo simplesmente não aparece.
//
// Renomear é inline e a chave do projeto é o id, não o nome — então renomear
// não perde arquivos nem histórico.

import { useState } from "react";
import PropTypes from "prop-types";

function quando(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const min = Math.floor((Date.now() - d.getTime()) / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `${min} min atrás`;
  if (min < 60 * 24) return `${Math.floor(min / 60)}h atrás`;
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

export default function ProjectsModal({
  isOpen, onClose, projects, activeProjectId,
  onSelectProject, onCreateProject, onRenameProject, onDeleteProject, erro,
}) {
  const [editandoId, setEditandoId] = useState(null);
  const [nomeEdit, setNomeEdit] = useState("");

  if (!isOpen) return null;

  const confirmarRenome = async (id) => {
    const nome = nomeEdit.trim();
    if (nome) await onRenameProject?.(id, nome);
    setEditandoId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-border bg-surface text-text-main shadow-elevated">
        <div className="flex items-center justify-between border-b border-border bg-bg-alt/50 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-brand-500">folder_copy</span>
            <h2 className="text-base font-bold text-text-main">Projetos Coder</h2>
          </div>
          <button onClick={onClose} className="rounded-md p-1 text-text-muted transition-colors hover:bg-surface-2 hover:text-text-main">
            ✕
          </button>
        </div>

        {erro && <p className="border-b border-danger/30 bg-danger/5 px-5 py-2 text-[11px] text-danger">{erro}</p>}

        <div className="custom-scrollbar max-h-80 space-y-2 overflow-y-auto p-5">
          {projects.length === 0 ? (
            <p className="py-6 text-center text-xs text-text-muted">
              Nenhum projeto salvo ainda. Gere um site e ele aparece aqui.
            </p>
          ) : (
            projects.map((proj) => {
              const isActive = proj.id === activeProjectId;
              const editando = editandoId === proj.id;
              const arquivos = proj.fileCount ?? proj.filesCount;
              const editado = quando(proj.updatedAt);

              return (
                <div
                  key={proj.id}
                  className={`flex items-center justify-between gap-2 rounded-lg border p-3.5 transition-all ${
                    isActive
                      ? "border-brand-500/40 bg-brand-500/10"
                      : "border-border bg-surface-2 hover:border-brand-500/50"
                  }`}
                >
                  {editando ? (
                    <input
                      autoFocus
                      value={nomeEdit}
                      onChange={(e) => setNomeEdit(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") confirmarRenome(proj.id);
                        if (e.key === "Escape") setEditandoId(null);
                      }}
                      onBlur={() => confirmarRenome(proj.id)}
                      className="min-w-0 flex-1 rounded border border-brand-500 bg-transparent px-2 py-1 text-sm focus:outline-none"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => { onSelectProject(proj.id); onClose(); }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <h3 className={`truncate text-sm font-semibold ${isActive ? "text-brand-500" : "text-text-main"}`}>
                        {proj.name}
                      </h3>
                      <p className="mt-0.5 font-mono text-xs text-text-muted">
                        {/* Sem dado, o campo não aparece — em vez de "6 arquivos". */}
                        {[
                          arquivos != null ? `${arquivos} arquivo${arquivos === 1 ? "" : "s"}` : null,
                          editado ? `editado ${editado}` : null,
                        ].filter(Boolean).join(" • ") || "sem detalhes"}
                      </p>
                    </button>
                  )}

                  <div className="flex shrink-0 items-center gap-1">
                    {isActive && !editando && (
                      <span className="rounded border border-brand-500/30 bg-brand-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-brand-500">
                        Ativo
                      </span>
                    )}
                    {!editando && onRenameProject && (
                      <button
                        type="button"
                        onClick={() => { setEditandoId(proj.id); setNomeEdit(proj.name); }}
                        title="Renomear"
                        className="flex size-7 items-center justify-center rounded-md text-text-muted hover:bg-surface-3 hover:text-text-main"
                      >
                        <span className="material-symbols-outlined text-[16px]">edit</span>
                      </button>
                    )}
                    {!editando && onDeleteProject && (
                      <button
                        type="button"
                        onClick={() => {
                          // Apagar projeto joga fora arquivos gerados: confirma.
                          if (confirm(`Apagar "${proj.name}"? Os arquivos gerados serão perdidos.`)) {
                            onDeleteProject(proj.id);
                          }
                        }}
                        title="Apagar"
                        className="flex size-7 items-center justify-center rounded-md text-text-muted hover:bg-red-500/10 hover:text-danger"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-bg px-5 py-4">
          <button
            onClick={() => { onCreateProject(); onClose(); }}
            className="flex items-center gap-1.5 rounded-lg bg-brand-500 px-4 py-2 text-xs font-semibold text-white shadow-soft transition-colors hover:bg-brand-600"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            <span>Novo Projeto</span>
          </button>
          <button
            onClick={onClose}
            className="rounded-lg bg-surface-2 px-4 py-2 text-xs font-medium text-text-muted transition-colors hover:bg-surface-3"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}

ProjectsModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  projects: PropTypes.array.isRequired,
  // Deixou de ser obrigatório: sem projeto selecionado, não há id ativo.
  activeProjectId: PropTypes.string,
  onSelectProject: PropTypes.func.isRequired,
  onCreateProject: PropTypes.func.isRequired,
  onRenameProject: PropTypes.func,
  onDeleteProject: PropTypes.func,
  erro: PropTypes.string,
};
