import "server-only";
import { z } from "zod";
import { savedOfferSchema } from "@/lib/saved-offers";
import { DatabaseError, supabaseRequest } from "../database/supabase";
import type { CriarPromocaoDTO } from "../dtos/criar.promocao.dto";
import type { AtualizarPromocaoDto } from "../dtos/atualizar-promocao.dto";

const PAGE_SIZE = 20;

function parseDatabaseResponse<T>(schema: z.ZodType<T>, payload: unknown): T {
  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    throw new DatabaseError("O Supabase retornou um formato inesperado.", 502);
  }

  return parsed.data;
}

const columns =
  "id,fonte,moeda,preco_normal,preco_promocional,url,criado_em,atualizado_em,jogo:jogos(id,chave_externa,titulo,imagem_url),loja:lojas(id,nome,tipo)";

export async function listarSalvas(page = 0) {
  const query = new URLSearchParams({
    select: columns,
    order: "atualizado_em.desc,id.desc",
    limit: String(PAGE_SIZE + 1),
    offset: String(page * PAGE_SIZE),
  });
  const data = parseDatabaseResponse(
    z.array(savedOfferSchema),
    await supabaseRequest(`ofertas?${query}`)
  );

  return {
    ofertas: data.slice(0, PAGE_SIZE),
    page,
    hasMore: data.length > PAGE_SIZE,
  };
}

export async function listarSalvasCatalogo(title = "") {
  const query = new URLSearchParams({
    select: columns,
    order: "atualizado_em.desc,id.desc",
    limit: "500",
  });
  const data = parseDatabaseResponse(
    z.array(savedOfferSchema),
    await supabaseRequest(`ofertas?${query}`)
  );
  const normalizedTitle = title.trim().toLocaleLowerCase("pt-BR");

  return normalizedTitle
    ? data.filter((offer) =>
        offer.jogo.titulo.toLocaleLowerCase("pt-BR").includes(normalizedTitle)
      )
    : data;
}

export async function buscarSalva(id: string) {
  const query = new URLSearchParams({
    select: columns,
    id: `eq.${id}`,
  });
  const data = parseDatabaseResponse(
    z.array(savedOfferSchema),
    await supabaseRequest(`ofertas?${query}`)
  );

  if (!data[0]) {
    throw new DatabaseError("Oferta não encontrada.", 404);
  }

  return data[0];
}

export async function salvarOferta(dto: CriarPromocaoDTO) {
  const id = parseDatabaseResponse(
    z.string().uuid(),
    await supabaseRequest("rpc/promobot_salvar_oferta", {
      method: "POST",
      body: JSON.stringify({ p_dados: dto }),
    })
  );

  const saved = await buscarSalva(id);

  if (dto.imagemUrl !== undefined) {
    await supabaseRequest(`jogos?id=eq.${saved.jogo.id}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ imagem_url: dto.imagemUrl }),
    });
  }

  return buscarSalva(id);
}

export async function atualizarOferta(id: string, dto: AtualizarPromocaoDto) {
  const values: Record<string, unknown> = {};

  if (dto.precoPromocional !== undefined) {
    values.preco_promocional = dto.precoPromocional;
  }
  if (dto.precoNormal !== undefined) {
    values.preco_normal = dto.precoNormal;
  }
  if (dto.url !== undefined) {
    values.url = dto.url;
  }

  const query = new URLSearchParams({
    id: `eq.${id}`,
    select: columns,
  });
  const rows = parseDatabaseResponse(
    z.array(savedOfferSchema),
    await supabaseRequest(`ofertas?${query}`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(values),
    })
  );

  if (!rows[0]) {
    throw new DatabaseError("Oferta não encontrada.", 404);
  }

  const updatedGameId = rows[0].jogo.id;

  if (dto.imagemUrl !== undefined) {
    await supabaseRequest(`jogos?id=eq.${updatedGameId}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ imagem_url: dto.imagemUrl }),
    });
  }

  return rows[0];
}

export async function excluirOferta(id: string) {
  const query = new URLSearchParams({
    id: `eq.${id}`,
    select: "id",
  });
  const rows = parseDatabaseResponse(
    z.array(z.object({ id: z.string() })),
    await supabaseRequest(`ofertas?${query}`, {
      method: "DELETE",
      headers: { Prefer: "return=representation" },
    })
  );

  if (!rows[0]) {
    throw new DatabaseError("Oferta não encontrada.", 404);
  }
}
