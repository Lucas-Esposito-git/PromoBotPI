import "server-only";
import { z } from "zod";
import { savedOfferSchema } from "@/lib/saved-offers";
import { DatabaseError, supabaseRequest } from "../database/supabase";
import type { CriarPromocaoDTO } from "../dtos/criar.promocao.dto";
import type { AtualizarPromocaoDto } from "../dtos/atualizar-promocao.dto";
<<<<<<< Updated upstream
const PAGE_SIZE = 20;
function parseDatabaseResponse<T>(schema: z.ZodType<T>, payload: unknown): T {
  const parsed = schema.safeParse(payload);
  if (!parsed.success)
    throw new DatabaseError("O Supabase retornou um formato inesperado.", 502);
  return parsed.data;
}

const columns =
  "id,fonte,moeda,preco_normal,preco_promocional,url,criado_em,atualizado_em,jogo:jogos(id,chave_externa,titulo),loja:lojas(id,nome,tipo)";
export async function listarSalvas(page = 0) {
  const query = new URLSearchParams({
    select: columns,
    order: "atualizado_em.desc,id.desc",
    limit: String(PAGE_SIZE + 1),
    offset: String(page * PAGE_SIZE),
  });
  const data = parseDatabaseResponse(
    z.array(savedOfferSchema),
    await supabaseRequest(`ofertas?${query}`),
  );
  return {
    ofertas: data.slice(0, PAGE_SIZE),
    page,
    hasMore: data.length > PAGE_SIZE,
  };
}
export async function buscarSalva(id: string) {
  const query = new URLSearchParams({ select: columns, id: `eq.${id}` });
  const data = parseDatabaseResponse(
    z.array(savedOfferSchema),
    await supabaseRequest(`ofertas?${query}`),
  );
  if (!data[0]) throw new DatabaseError("Oferta não encontrada.", 404);
  return data[0];
}
export async function salvarOferta(dto: CriarPromocaoDTO) {
  const id = parseDatabaseResponse(
    z.string().uuid(),
    await supabaseRequest("rpc/promobot_salvar_oferta", {
      method: "POST",
      body: JSON.stringify({ p_dados: dto }),
    }),
  );
  return buscarSalva(id);
}
export async function atualizarOferta(id: string, dto: AtualizarPromocaoDto) {
  const values: Record<string, unknown> = {};
  if (dto.precoPromocional !== undefined)
    values.preco_promocional = dto.precoPromocional;
  if (dto.precoNormal !== undefined) values.preco_normal = dto.precoNormal;
  if (dto.url !== undefined) values.url = dto.url;
  const query = new URLSearchParams({ id: `eq.${id}`, select: columns });
  const rows = parseDatabaseResponse(
    z.array(savedOfferSchema),
    await supabaseRequest(`ofertas?${query}`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(values),
    }),
  );
  if (!rows[0]) throw new DatabaseError("Oferta não encontrada.", 404);
  return rows[0];
}
export async function excluirOferta(id: string) {
  const query = new URLSearchParams({ id: `eq.${id}`, select: "id" });
  const rows = parseDatabaseResponse(
    z.array(z.object({ id: z.string() })),
    await supabaseRequest(`ofertas?${query}`, {
      method: "DELETE",
      headers: { Prefer: "return=representation" },
    }),
  );
  if (!rows[0]) throw new DatabaseError("Oferta não encontrada.", 404);
=======

const colunasOferta =
  "id,fonte,moeda,preco_normal,preco_promocional,url,criado_em,atualizado_em,jogo:jogos(id,chave_externa,titulo),loja:lojas(id,nome,tipo)";

export const OfertaSalvaSchema = z.object({
  id: z.string().uuid(),
  fonte: z.string(),
  moeda: z.enum(["BRL", "USD"]),
  preco_normal: z.number().nullable(),
  preco_promocional: z.number(),
  url: z.string(),
  criado_em: z.string(),
  atualizado_em: z.string(),
  jogo: z.object({
    id: z.string().uuid(),
    chave_externa: z.string(),
    titulo: z.string(),
  }),
  loja: z.object({
    id: z.string().uuid(),
    nome: z.string(),
    tipo: z.enum(["loja", "agregador"]),
  }),
});

export type OfertaSalva = z.infer<typeof OfertaSalvaSchema>;

const ofertasPorPagina = 20;

const ListaOfertasSchema = z.array(OfertaSalvaSchema);

export async function listarSalvas(page = 0) {
  const query = new URLSearchParams({
    select: colunasOferta,
    order: "atualizado_em.desc,id.desc",
    limit: String(ofertasPorPagina + 1),
    offset: String(page * ofertasPorPagina),
  });
  const ofertas = ListaOfertasSchema.parse(
    await supabaseRequest(`ofertas?${query}`)
  );

  return {
    ofertas: ofertas.slice(0, ofertasPorPagina),
    page,
    hasMore: ofertas.length > ofertasPorPagina,
  };
}

export async function buscarSalva(id: string) {
  const query = new URLSearchParams({
    select: colunasOferta,
    id: `eq.${id}`,
  });
  const ofertas = ListaOfertasSchema.parse(
    await supabaseRequest(`ofertas?${query}`)
  );

  if (!ofertas[0]) {
    throw new DatabaseError("Oferta não encontrada.", 404);
  }

  return ofertas[0];
}

export async function salvarOferta(dto: CriarPromocaoDTO) {
  const id = z
    .string()
    .uuid()
    .parse(
      await supabaseRequest("rpc/promobot_salvar_oferta", {
        method: "POST",
        body: JSON.stringify({ p_dados: dto }),
      })
    );

  return buscarSalva(id);
}

export async function atualizarOferta(id: string, dto: AtualizarPromocaoDto) {
  const camposAtualizados: Record<string, unknown> = {};

  if (dto.precoPromocional !== undefined) {
    camposAtualizados.preco_promocional = dto.precoPromocional;
  }
  if (dto.precoNormal !== undefined) {
    camposAtualizados.preco_normal = dto.precoNormal;
  }
  if (dto.url !== undefined) {
    camposAtualizados.url = dto.url;
  }

  const query = new URLSearchParams({
    id: `eq.${id}`,
    select: colunasOferta,
  });
  const rows = ListaOfertasSchema.parse(
    await supabaseRequest(`ofertas?${query}`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(camposAtualizados),
    })
  );

  if (!rows[0]) {
    throw new DatabaseError("Oferta não encontrada.", 404);
  }

  return rows[0];
}

export async function excluirOferta(id: string) {
  const query = new URLSearchParams({
    id: `eq.${id}`,
    select: "id",
  });
  const rows = z.array(z.object({ id: z.string() })).parse(
    await supabaseRequest(`ofertas?${query}`, {
      method: "DELETE",
      headers: { Prefer: "return=representation" },
    })
  );

  if (!rows[0]) {
    throw new DatabaseError("Oferta não encontrada.", 404);
  }
>>>>>>> Stashed changes
}
