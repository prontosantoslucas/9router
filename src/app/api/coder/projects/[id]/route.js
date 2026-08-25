import { NextResponse } from "next/server";
import {
  getCoderProject,
  updateCoderProject,
  deleteCoderProject,
} from "@/lib/db/repos/coderProjectsRepo.js";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const projeto = await getCoderProject(id);
    if (!projeto) return NextResponse.json({ error: "projeto não encontrado" }, { status: 404 });
    return NextResponse.json({ project: projeto });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// PATCH serve tanto para RENOMEAR (só `name`) quanto para SALVAR (`files`).
// O repo aplica apenas os campos presentes, então renomear não apaga arquivos e
// salvar não apaga o brief.
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));

    if (body.name != null && !String(body.name).trim()) {
      return NextResponse.json({ error: "nome não pode ficar vazio" }, { status: 400 });
    }

    const projeto = await updateCoderProject(id, body);
    if (!projeto) return NextResponse.json({ error: "projeto não encontrado" }, { status: 404 });
    return NextResponse.json({ project: projeto });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const apagou = await deleteCoderProject(id);
    if (!apagou) return NextResponse.json({ error: "projeto não encontrado" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
