import { catalogCursorSchema, catalogSourceSchema } from "@/lib/catalog-api";
import type { CatalogCursor } from "@/lib/games";
import { CatalogError } from "@/back/services/catalog-error";
import { consultarCatalogoBR } from "@/back/services/catalogo-br.service";
import { consultarTodos } from "@/back/services/catalogo-todos.service";
import { consultarCatalogo } from "@/back/services/catalogo.service";
<<<<<<< Updated upstream
import { consultarGratis } from "@/back/services/gamerpower.service";
import { consultarSteam } from "@/back/services/steam.service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get("title") ?? "";
  const rawPage = searchParams.get("page") ?? "0";
  const source = catalogSourceSchema.safeParse(
    searchParams.get("source") ?? "all",
  );
  const page = Number(rawPage);

  if (
    title.length > 120 ||
    !/^\d+$/.test(rawPage) ||
    page > 1000 ||
    !source.success
  ) {
    return Response.json(
      { error: "Parâmetros de consulta inválidos." },
      { status: 400 },
    );
=======
import {
  CatalogError,
  consultarCatalogoBR,
} from "@/back/services/catalogo-br.service";

const cursorPageSchema = z.number().int().min(0).max(2000).nullable();

const cursorSchema = z
  .object({
    steam: cursorPageSchema,
    br: cursorPageSchema,
    free: cursorPageSchema,
  })
  .strict();

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const title = params.get("title") ?? "";
  const rawPage = params.get("page") ?? "0";
  const source = params.get("source") ?? "all";
  const page = Number(rawPage);
  const validPage = /^\d+$/.test(rawPage) && page <= 1000;
  const validSource = ["all", "steam", "br", "usd", "free"].includes(source);

  if (title.length > 120 || !validPage || !validSource) {
    return Response.json(
      { error: "Parâmetros de consulta inválidos." },
      { status: 400 }
    );
  }

  const rawCursor = params.get("cursor");

  if (source === "all" && page > 0 && rawCursor === null) {
    return Response.json(
      { error: "Use o cursor retornado para carregar a próxima página." },
      { status: 400 }
    );
  }

  let cursor;

  if (rawCursor !== null) {
    try {
      cursor = cursorSchema.parse(JSON.parse(rawCursor));
    } catch {
      return Response.json(
        { error: "Cursor de paginação inválido." },
        { status: 400 }
      );
    }
>>>>>>> Stashed changes
  }

  const rawCursor = searchParams.get("cursor");
  if (source.data === "all" && page > 0 && rawCursor === null) {
    return Response.json(
      { error: "Use o cursor retornado para carregar a próxima página." },
      { status: 400 },
    );
  }

  let cursor: CatalogCursor | undefined;
  if (rawCursor !== null) {
    try {
      cursor = catalogCursorSchema.parse(JSON.parse(rawCursor));
    } catch {
      return Response.json(
        { error: "Cursor de paginação inválido." },
        { status: 400 },
      );
    }
  }

  try {
<<<<<<< Updated upstream
    switch (source.data) {
      case "all":
        return Response.json(await consultarTodos(title, page, cursor));
      case "steam":
        return Response.json(await consultarSteam(title, page));
      case "free":
        return Response.json(await consultarGratis(title, page));
      case "br":
        return Response.json(await consultarCatalogoBR(title, page));
      case "usd":
        return Response.json({
          ...(await consultarCatalogo(title, page)),
          page,
          source: "usd",
          omitted: 0,
        });
    }
  } catch (error) {
    // Erros brutos de requisição podem incluir a URL com a chave do provedor.
    if (error instanceof CatalogError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    return Response.json(
      { error: "Não foi possível consultar o catálogo. Tente novamente." },
      { status: 502 },
=======
    if (source === "all") {
      return Response.json(await consultarTodos(title, page, cursor));
    }
    if (source === "steam") {
      return Response.json(await consultarSteam(title, page));
    }
    if (source === "free") {
      return Response.json(await consultarGratis(title, page));
    }
    if (source === "br") {
      return Response.json(await consultarCatalogoBR(title, page));
    }

    const data = await consultarCatalogo(title, page);

    return Response.json({
      ...data,
      page,
      source: "usd",
      omitted: 0,
    });
  } catch (error) {
    if (error instanceof CatalogError) {
      return Response.json({ error: error.message }, { status: error.status });
    }

    return Response.json(
      { error: "Não foi possível consultar o catálogo. Tente novamente." },
      { status: 502 }
>>>>>>> Stashed changes
    );
  }
}
