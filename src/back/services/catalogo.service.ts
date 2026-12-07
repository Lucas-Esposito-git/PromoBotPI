import { z } from "zod";
import type { Game } from "@/lib/games";
import { discountPercent, withOffers } from "@/lib/games";
import {
  CHEAPSHARK_PAGE_SIZE,
  cheapSharkDealQuery,
  fetchCheapShark,
} from "./cheapshark.service";

const money = z
  .string()
  .regex(/^\d+(?:\.\d+)?$/)
  .transform(Number)
  .refine(Number.isFinite);

const dealSchema = z.object({
  gameID: z.string().regex(/^\d+$/),
  title: z.string(),
  dealID: z.string(),
  storeID: z.string(),
  salePrice: money,
  normalPrice: money,
  thumb: z.url({ protocol: /^https?$/ }),
  steamRatingPercent: z.string().optional(),
  steamRatingCount: z.string().optional(),
});

const storesSchema = z.array(
  z.object({
    storeID: z.string(),
    storeName: z.string(),
  })
);

export async function consultarCatalogo(
  title: string,
  page = 0
): Promise<{ games: Game[]; hasMore: boolean }> {
  const query = cheapSharkDealQuery(title, page);
  const [rawDeals, rawStores] = await Promise.all([
    fetchCheapShark("deals", query, 300),
    fetchCheapShark("stores", undefined, 3600),
  ]);
  const deals = z.array(dealSchema).parse(rawDeals);
  const stores = new Map(
    storesSchema
      .parse(rawStores)
      .map((store) => [store.storeID, store.storeName])
  );
  const grouped = new Map<number, Game>();

  for (const deal of deals) {
    const id = Number(deal.gameID);

    if (!Number.isSafeInteger(id) || deal.salePrice >= deal.normalPrice || !deal.dealID) {
      continue;
    }

    const store = stores.get(deal.storeID) ?? `Loja ${deal.storeID}`;
    // A CheapShark fornece dealID codificado na URL. Normalize antes de gerar o link.
    let dealID: string;
    try {
      dealID = decodeURIComponent(deal.dealID);
    } catch {
      continue;
    }
    const url = new URL("https://www.cheapshark.com/redirect");
    url.searchParams.set("dealID", dealID);
    const offer = {
      store,
      price: deal.salePrice,
      originalPrice: deal.normalPrice,
      url: url.href,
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

    if (existing < 0) {
      game.offers.push(offer);
    } else if (offer.price < game.offers[existing].price) {
      game.offers[existing] = offer;
    }
  }

  const games = [...grouped.values()].map((game) => withOffers(game, game.offers));
  games
    .filter(
      (game) => discountPercent(game.originalPrice, game.promotionalPrice) >= 70
    )
    .sort(
      (a, b) =>
        discountPercent(b.originalPrice, b.promotionalPrice) -
        discountPercent(a.originalPrice, a.promotionalPrice)
    )
    .slice(0, 3)
    .forEach((game, index) => {
      game.featuredRank = index + 1;
    });

  return {
    games,
    hasMore: deals.length === CHEAPSHARK_PAGE_SIZE,
  };
}
