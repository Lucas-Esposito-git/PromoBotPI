import { z } from "zod";
<<<<<<< Updated upstream
import type { Game } from "@/lib/games";
import { discountPercent } from "@/lib/games";
import {
  CHEAPSHARK_PAGE_SIZE,
  cheapSharkDealQuery,
  fetchCheapShark,
} from "./cheapshark.service";
const money = z
=======
import type { Game } from "@/front/services/games";
import { discountPercent } from "@/front/services/games";

const base = "https://www.cheapshark.com/api/1.0";

const priceSchema = z
>>>>>>> Stashed changes
  .string()
  .regex(/^\d+(?:\.\d+)?$/)
  .transform(Number)
  .refine(Number.isFinite);
<<<<<<< Updated upstream
=======

>>>>>>> Stashed changes
const dealSchema = z.object({
  gameID: z.string().regex(/^\d+$/),
  title: z.string(),
  dealID: z.string(),
  storeID: z.string(),
<<<<<<< Updated upstream
  salePrice: money,
  normalPrice: money,
  thumb: z.url({ protocol: /^https?$/ }),
  steamRatingPercent: z.string().optional(),
  steamRatingCount: z.string().optional(),
});
const storesSchema = z.array(
  z.object({ storeID: z.string(), storeName: z.string() }),
);
export async function consultarCatalogo(
  title: string,
  page = 0,
): Promise<{ games: Game[]; hasMore: boolean }> {
  const query = cheapSharkDealQuery(title, page);
  const [rawDeals, rawStores] = await Promise.all([
    fetchCheapShark("deals", query, 300),
    fetchCheapShark("stores", undefined, 3600),
  ]);
=======
  salePrice: priceSchema,
  normalPrice: priceSchema,
  thumb: z.string().url(),
  steamRatingPercent: z.string().optional(),
  steamRatingCount: z.string().optional(),
});

const storesSchema = z.array(
  z.object({
    storeID: z.string(),
    storeName: z.string(),
  })
);

async function fetchCheapShark(path: string): Promise<unknown> {
  const response = await fetch(`${base}/${path}`, {
    headers: { "User-Agent": "PromoBotPI/1.0" },
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`CheapShark: ${response.status}`);
  }

  return response.json();
}

export async function consultarCatalogo(
  title: string,
  page = 0
): Promise<{ games: Game[]; hasMore: boolean }> {
  const query = new URLSearchParams({
    pageSize: "30",
    pageNumber: String(page),
    onSale: "1",
    sortBy: "Deal Rating",
  });

  if (title.trim()) {
    query.set("title", title.trim());
  }

  const [rawDeals, rawStores] = await Promise.all([
    fetchCheapShark(`deals?${query}`),
    fetchCheapShark("stores"),
  ]);

>>>>>>> Stashed changes
  const deals = z.array(dealSchema).parse(rawDeals);
  const stores = new Map(
    storesSchema
      .parse(rawStores)
<<<<<<< Updated upstream
      .map((store) => [store.storeID, store.storeName]),
  );
  const grouped = new Map<number, Game>();
  for (const deal of deals) {
    const id = Number(deal.gameID);
    if (!Number.isSafeInteger(id)) continue;
    const store = stores.get(deal.storeID) ?? `Loja ${deal.storeID}`;
    // A CheapShark fornece dealID codificado na URL. Normalize antes de gerar o link.
    const url = `https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(decodeURIComponent(deal.dealID))}`;
    const offer = {
      store,
      price: deal.salePrice,
      originalPrice: deal.normalPrice,
      url,
    };
    let game = grouped.get(id);
    if (!game) {
      game = {
        id,
        title: deal.title,
        store,
        genre: "PC",
        image: deal.thumb,
        originalPrice: deal.normalPrice,
        promotionalPrice: deal.salePrice,
        description:
          "Oferta para PC encontrada na CheapShark. Confira região e condições na loja.",
        rating: null,
        tags: ["PC"],
        offers: [],
      };
      grouped.set(id, game);
    }
    const existing = game.offers.findIndex((item) => item.store === store);
    if (existing < 0) game.offers.push(offer);
    else if (offer.price < game.offers[existing].price)
      game.offers[existing] = offer;
=======
      .map((store) => [store.storeID, store.storeName])
  );

  const gamesById = new Map<number, Game>();

  for (const deal of deals) {
    const id = Number(deal.gameID);

    if (!Number.isSafeInteger(id)) {
      continue;
    }

    const store = stores.get(deal.storeID) ?? `Loja ${deal.storeID}`;
    const url = `https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(decodeURIComponent(deal.dealID))}`;
    const offer = {
      store,
      price: deal.salePrice,
      originalPrice: deal.normalPrice,
      url,
    };

    let game = gamesById.get(id);

    if (!game) {
      game = {
        id,
        title: deal.title,
        store,
        genre: "PC",
        image: deal.thumb,
        originalPrice: deal.normalPrice,
        promotionalPrice: deal.salePrice,
        description:
          "Oferta para PC encontrada na CheapShark. Confira região e condições na loja.",
        rating: null,
        tags: ["PC"],
        offers: [],
      };
      gamesById.set(id, game);
    }

    const storeOfferIndex = game.offers.findIndex(
      (item) => item.store === store
    );

    if (storeOfferIndex < 0) {
      game.offers.push(offer);
    } else if (offer.price < game.offers[storeOfferIndex].price) {
      game.offers[storeOfferIndex] = offer;
    }

>>>>>>> Stashed changes
    if (offer.price < game.promotionalPrice) {
      game.promotionalPrice = offer.price;
      game.originalPrice = offer.originalPrice;
      game.store = store;
    }
  }
<<<<<<< Updated upstream
  const games = [...grouped.values()];
  games
    .filter(
      (game) =>
        discountPercent(game.originalPrice, game.promotionalPrice) >= 70,
    )
    .sort(
      (a, b) =>
        discountPercent(b.originalPrice, b.promotionalPrice) -
        discountPercent(a.originalPrice, a.promotionalPrice),
    )
    .slice(0, 3)
    .forEach((game, index) => {
      game.featuredRank = index + 1;
    });
  return { games, hasMore: deals.length === CHEAPSHARK_PAGE_SIZE };
=======

  const games = [...gamesById.values()];
  const discountOf = (game: Game) =>
    discountPercent(game.originalPrice, game.promotionalPrice);
  const featuredGames = games
    .filter((game) => discountOf(game) >= 70)
    .sort((first, second) => discountOf(second) - discountOf(first))
    .slice(0, 3);

  featuredGames.forEach((game, index) => {
    game.featuredRank = index + 1;
  });

  return {
    games,
    hasMore: deals.length === 30,
  };
>>>>>>> Stashed changes
}
