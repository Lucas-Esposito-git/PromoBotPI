import { z } from "zod";
import type { CatalogPage, Game } from "@/lib/games";
import { CatalogError } from "./catalog-error";

const PAGE_SIZE = 24;

const link = z
  .string()
  .url()
  .refine((value) => {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      ["www.gamerpower.com", "gamerpower.com"].includes(url.hostname)
    );
  });

const schema = z.array(
  z.object({
    id: z.number().int().positive(),
    title: z.string(),
    image: z.url({ protocol: /^https?$/ }),
    description: z.string(),
    platforms: z.string(),
    status: z.string(),
    type: z.string(),
    end_date: z.string().optional(),
    gamerpower_url: link,
    open_giveaway_url: link,
  })
);

export async function consultarGratis(
  title: string,
  page: number
): Promise<CatalogPage> {
  const response = await fetch(
    "https://www.gamerpower.com/api/giveaways?type=game&platform=pc",
    {
      signal: AbortSignal.timeout(15000),
      next: { revalidate: 300 },
    }
  );

  if (response.status === 201) {
    return {
      games: [],
      page,
      source: "free",
      hasMore: false,
      omitted: 0,
    };
  }
  if (!response.ok) {
    throw new CatalogError(
      "Não foi possível consultar os jogos grátis na GamerPower.",
      response.status === 429 ? 429 : 502
    );
  }

  const data = schema.safeParse(await response.json());

  if (!data.success) {
    throw new CatalogError("A GamerPower retornou um formato inesperado.", 502);
  }

  const term = title.trim().toLocaleLowerCase("pt-BR");
  const now = Date.now();
  const active = data.data.filter(
    (item) => {
      // O prazo da API usa UTC e pode vir como "N/A".
      const expires = Date.parse((item.end_date ?? "").replace(" ", "T") + "Z");
      return (
        item.status.toLowerCase() === "active" &&
        item.type.toLowerCase() === "game" &&
        (!Number.isFinite(expires) || expires > now) &&
        (!term || item.title.toLocaleLowerCase("pt-BR").includes(term))
      );
    }
  );
  const start = page * PAGE_SIZE;
  const games: Game[] = active.slice(start, start + PAGE_SIZE).map((item) => ({
    id: item.id,
    title: item.title,
    store: item.platforms,
    genre: "PC",
    image: item.image,
    originalPrice: null,
    promotionalPrice: 0,
    currency: "BRL",
    source: "free",
    rating: null,
    description: item.description,
    tags: ["Grátis", ...item.platforms.split(",").map((value) => value.trim())],
    offers: [
      {
        store: item.platforms,
        price: 0,
        originalPrice: null,
        url: item.open_giveaway_url,
      },
    ],
  }));

  return {
    games,
    page,
    source: "free",
    hasMore: start + PAGE_SIZE < active.length,
    omitted: 0,
  };
}
