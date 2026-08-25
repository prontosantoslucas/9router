"use client";

// Estado dos projetos do Coder contra a API (/api/coder/projects).
//
// Antes o modal "Projetos Coder" recebia
//   projects={[{ id: "p1", name: ..., filesCount: files.length }]}
//   activeProjectId="p1"  onSelectProject={() => {}}
// ou seja: um projeto falso fixo, e clicar não fazia nada. Nada era salvo, nada
// era listado, e renomear não existia. Este hook é a metade que faltava.

import { useState, useCallback, useEffect } from "react";

async function pedir(url, opcoes) {
  const res = await fetch(url, opcoes);
  const dados = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(dados.error || `o servidor respondeu ${res.status}`);
  return dados;
}

export function useProjetosCoder() {
  const [projetos, setProjetos] = useState([]);
  const [ativoId, setAtivoId] = useState(null);
  const [erro, setErro] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  const recarregar = useCallback(async () => {
    try {
      const d = await pedir("/api/coder/projects");
      setProjetos(d.projects || []);
      setErro(null);
      return d.projects || [];
    } catch (e) {
      setErro(e.message);
      return [];
    }
  }, []);

  // A busca inicial é feita na cadeia de promise, e não chamando `recarregar`
  // direto no corpo do efeito: além de satisfazer a regra do lint, a flag
  // `vivo` evita setState depois de o componente desmontar.
  useEffect(() => {
    let vivo = true;
    fetch("/api/coder/projects")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`o servidor respondeu ${r.status}`))))
      .then((d) => { if (vivo) { setProjetos(d.projects || []); setErro(null); } })
      .catch((e) => { if (vivo) setErro(e.message); });
    return () => { vivo = false; };
  }, []);

  const criar = useCallback(async ({ name, brief = {}, files = [], lastPrompt = null }) => {
    setOcupado(true);
    try {
      const d = await pedir("/api/coder/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, brief, files, lastPrompt }),
      });
      await recarregar();
      setAtivoId(d.project.id);
      setErro(null);
      return d.project;
    } catch (e) {
      setErro(e.message);
      return null;
    } finally {
      setOcupado(false);
    }
  }, [recarregar]);

  const abrir = useCallback(async (id) => {
    try {
      const d = await pedir(`/api/coder/projects/${id}`);
      setAtivoId(id);
      setErro(null);
      return d.project;
    } catch (e) {
      setErro(e.message);
      return null;
    }
  }, []);

  // Salvar e renomear são o MESMO PATCH, com campos diferentes. O repo aplica só
  // o que veio, então salvar não apaga o nome e renomear não apaga os arquivos.
  const salvar = useCallback(async (id, { files, brief, lastPrompt } = {}) => {
    if (!id) return null;
    try {
      const corpo = {};
      if (files != null) corpo.files = files;
      if (brief != null) corpo.brief = brief;
      if (lastPrompt !== undefined) corpo.lastPrompt = lastPrompt;
      const d = await pedir(`/api/coder/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpo),
      });
      await recarregar();
      setErro(null);
      return d.project;
    } catch (e) {
      setErro(e.message);
      return null;
    }
  }, [recarregar]);

  const renomear = useCallback(async (id, nome) => {
    if (!String(nome || "").trim()) {
      setErro("o nome não pode ficar vazio");
      return null;
    }
    try {
      const d = await pedir(`/api/coder/projects/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nome }),
      });
      await recarregar();
      setErro(null);
      return d.project;
    } catch (e) {
      setErro(e.message);
      return null;
    }
  }, [recarregar]);

  const apagar = useCallback(async (id) => {
    try {
      await pedir(`/api/coder/projects/${id}`, { method: "DELETE" });
      await recarregar();
      if (ativoId === id) setAtivoId(null);
      setErro(null);
      return true;
    } catch (e) {
      setErro(e.message);
      return false;
    }
  }, [recarregar, ativoId]);

  return { projetos, ativoId, setAtivoId, erro, ocupado, recarregar, criar, abrir, salvar, renomear, apagar };
}
