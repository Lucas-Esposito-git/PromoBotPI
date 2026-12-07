import "server-only";
import type { CatalogPage, CatalogSource, Game } from "@/lib/games";
import type { SavedOffer } from "@/lib/saved-offers";
import { listarSalvasCatalogo } from "../repositories/promocao.repository";

function stableGameId(uuid: string): number {
  let hash = 0;

  for (let index = 0; index < uuid.length; index++) {
    hash = (Math.imul(hash ^ uuid.charCodeAt(index), 16777619) >>> 0);
  }

  return hash || 1;
}

function sourceForSavedOffer(offer: SavedOffer): CatalogSource {
  switch (offer.fonte) {
    case "steam":
      return "steam";
    case "ggdeals":
      return "br";
    case "cheapshark":
      return "usd";
    case "gamerpower":
      return "free";
    case "admin":
      return "all";
  }

  return "all";
}

export function ofertaParaJogo(offer: SavedOffer): Game {
  const source = sourceForSavedOffer(offer);

  return {
    id: stableGameId(offer.jogo.id),
    title: offer.jogo.titulo,
    store: offer.loja.nome,
    genre: "Oferta administrativa",
    image: offer.jogo.imagem_url ?? "",
    originalPrice: offer.preco_normal,
    promotionalPrice: offer.preco_promocional,
    currency: offer.moeda,
    source,
    rating: null,
    tags: ["Administrativo", offer.loja.nome],
    description:
      "Oferta cadastrada pelo painel administrativo. Os dados são armazenados no banco do PromoBot.",
    offers: [
      {
        store: offer.loja.nome,
        price: offer.preco_promocional,
        originalPrice: offer.preco_normal,
        url: offer.url,
      },
    ],
  };
}

export async function consultarOfertasAdministrativas(
  title: string,
  source?: CatalogSource,
  page = 0
): Promise<CatalogPage> {
  const offers = await listarSalvasCatalogo(title);
  const games = offers
    .map(ofertaParaJogo)
    .filter((game) => {
      if (!source || source === "all") {
        return true;
      }
      if (source === "br") {
        return game.currency === "BRL";
      }
      if (source === "usd") {
        return game.currency === "USD";
      }

      return game.source === source;
    });

  return {
    games,
    page,
    source: source ?? "all",
    omitted: 0,
    hasMore: false,
  };
}
