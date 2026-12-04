import { z } from "zod";
<<<<<<< Updated upstream
import type { CatalogPage, Game } from "@/lib/games";
import { CatalogError } from "./catalog-error";
const PAGE_SIZE = 24;
const link = z
=======
import type { CatalogPage, Game } from "@/front/services/games";
import { CatalogError } from "./catalogo-br.service";

const giveawayLinkSchema = z
>>>>>>> Stashed changes
  .string()
  .url()
  .refine((value) => {
    const url = new URL(value);
<<<<<<< Updated upstream
=======

>>>>>>> Stashed changes
    return (
      url.protocol === "https:" &&
      ["www.gamerpower.com", "gamerpower.com"].includes(url.hostname)
    );
  });
<<<<<<< Updated upstream
const schema = z.array(
  z.object({
    id: z.number().int().positive(),
    title: z.string(),
    image: z.url({ protocol: /^https?$/ }),
=======

const giveawaysSchema = z.array(
  z.object({
    id: z.number().int().positive(),
    title: z.string(),
    image: z.string().url(),
>>>>>>> Stashed changes
    description: z.string(),
    platforms: z.string(),
    status: z.string(),
    type: z.string(),
<<<<<<< Updated upstream
    gamerpower_url: link,
    open_giveaway_url: link,
  }),
);
export async function consultarGratis(
  title: string,
  page: number,
=======
    gamerpower_url: giveawayLinkSchema,
    open_giveaway_url: giveawayLinkSchema,
  })
);

export async function consultarGratis(
  title: string,
  page: number
>>>>>>> Stashed changes
): Promise<CatalogPage> {
  const response = await fetch(
    "https://www.gamerpower.com/api/giveaways?type=game&platform=pc",
    {
      signal: AbortSignal.timeout(15000),
      next: { revalidate: 300 },
<<<<<<< Updated upstream
    },
  );
  if (response.status === 201)
    return { games: [], page, source: "free", hasMore: false, omitted: 0 };
  if (!response.ok)
    throw new CatalogError(
      "Não foi possível consultar os jogos grátis na GamerPower.",
      response.status === 429 ? 429 : 502,
    );
  const data = schema.safeParse(await response.json());
  if (!data.success)
    throw new CatalogError("A GamerPower retornou um formato inesperado.", 502);
  const term = title.trim().toLocaleLowerCase("pt-BR");
  const active = data.data.filter(
    (item) =>
      item.status.toLowerCase() === "active" &&
      item.type.toLowerCase() === "game" &&
      (!term || item.title.toLocaleLowerCase("pt-BR").includes(term)),
  );
  const start = page * PAGE_SIZE;
  const games: Game[] = active.slice(start, start + PAGE_SIZE).map((item) => ({
=======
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

  const data = giveawaysSchema.safeParse(await response.json());

  if (!data.success) {
    throw new CatalogError("A GamerPower retornou um formato inesperado.", 502);
  }

  const term = title.trim().toLocaleLowerCase("pt-BR");
  const active = data.data.filter((item) => {
    const isActiveGame =
      item.status.toLowerCase() === "active" &&
      item.type.toLowerCase() === "game";

    return (
      isActiveGame &&
      (!term || item.title.toLocaleLowerCase("pt-BR").includes(term))
    );
  });
  const pageSize = 24;
  const start = page * pageSize;
  const end = start + pageSize;
  const games: Game[] = active.slice(start, end).map((item) => ({
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
=======

>>>>>>> Stashed changes
  return {
    games,
    page,
    source: "free",
<<<<<<< Updated upstream
    hasMore: start + PAGE_SIZE < active.length,
=======
    hasMore: end < active.length,
>>>>>>> Stashed changes
    omitted: 0,
  };
}
