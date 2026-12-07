import { z } from "zod";
import type { CatalogCursor, CatalogPage, CatalogSource } from "./games";

export const catalogSourceSchema = z.enum([
  "all",
  "steam",
  "br",
  "usd",
  "free",
]);

const cursorPage = z.number().int().min(0).max(2000).nullable();

export const catalogCursorSchema = z.strictObject({
  steam: cursorPage,
  br: cursorPage,
  free: cursorPage,
});

const webUrl = z.url({ protocol: /^https?$/ });

const price = z.number().nonnegative();

const offerSchema = z.object({
  store: z.string(),
  price,
  originalPrice: price.nullable(),
  url: webUrl,
});

const gameSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  store: z.string(),
  genre: z.string(),
  image: z.string(),
  originalPrice: price.nullable(),
  promotionalPrice: price,
  description: z.string(),
  rating: z.number().nullable(),
  tags: z.array(z.string()),
  offers: z.array(offerSchema),
  featuredRank: z.number().int().optional(),
  currency: z.enum(["BRL", "USD"]).optional(),
  historicalLow: price.nullable().optional(),
  source: catalogSourceSchema.optional(),
});

const catalogPageSchema = z.object({
  games: z.array(gameSchema),
  page: z.number().int().nonnegative(),
  hasMore: z.boolean(),
  source: catalogSourceSchema,
  omitted: z.number().int().nonnegative(),
  nextCursor: catalogCursorSchema.optional(),
  warnings: z.array(z.string()).optional(),
});

export async function fetchCatalogPage(
  title: string,
  source: CatalogSource,
  page = 0,
  cursor?: CatalogCursor,
  signal?: AbortSignal
): Promise<CatalogPage> {
  const query = new URLSearchParams({
    title: title.trim(),
    source,
    page: String(page),
  });

  if (source === "all" && cursor) {
    query.set("cursor", JSON.stringify(cursor));
  }

  const response = await fetch(`/api/catalogo?${query}`, { signal });

  const body: unknown = await response.json();

  if (!response.ok) {
    const error = z.object({ error: z.string() }).safeParse(body);
    throw new Error(
      error.success ? error.data.error : "Não foi possível carregar as ofertas."
    );
  }

  const parsed = catalogPageSchema.safeParse(body);

  if (!parsed.success) {
    throw new Error("Resposta inesperada do catálogo.");
  }

  return parsed.data;
}
