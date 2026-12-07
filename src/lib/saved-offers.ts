import { z } from "zod";

export const savedOfferSchema = z.object({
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
    imagem_url: z.string().nullable().optional(),
  }),
  loja: z.object({
    id: z.string().uuid(),
    nome: z.string(),
    tipo: z.enum(["loja", "agregador"]),
  }),
});

export type SavedOffer = z.infer<typeof savedOfferSchema>;

export const savedOffersPageSchema = z.object({
  ofertas: z.array(savedOfferSchema),
  page: z.number().int().nonnegative(),
  hasMore: z.boolean(),
});
