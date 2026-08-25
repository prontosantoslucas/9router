import { NextResponse } from "next/server";
import {
  listCoderProjects,
  createCoderProject,
} from "@/lib/db/repos/coderProjectsRepo.js";

export const dynamic = "force-dynamic";

// A listagem vem SEM os arquivos (só a contagem): projeto gerado tem dezenas de
// arquivos, e carregar todos a cada abertura do seletor seria payload grande
// para exibir uma lista de nomes.
export async function GET() {
  try {
    return NextResponse.json({ projects: await listCoderProjects() });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    if (!String(body.name || "").trim()) {
      return NextResponse.json({ error: "nome do projeto é obrigatório" }, { status: 400 });
    }
    const projeto = await createCoderProject({
      name: body.name,
      brief: body.brief || {},
      files: body.files || [],
      lastPrompt: body.lastPrompt || null,
    });
    return NextResponse.json({ project: projeto });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
