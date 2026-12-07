export type CatalogSource =
  | "all"
  | "steam"
  | "br"
  | "usd"
  | "free";

export interface GameOffer {
  store: string;
  price: number;
  originalPrice: number | null;
  url: string;
}

export interface Game {
  id: number;
  title: string;
  store: string;
  genre: string;
  image: string;
  originalPrice: number | null;
  promotionalPrice: number;
  description: string;
  rating: number | null;
  tags: string[];
  offers: GameOffer[];
  featuredRank?: number;
  currency?: "USD" | "BRL";
  historicalLow?: number | null;
  source?: CatalogSource;
}

export type CatalogCursor = {
  steam: number | null;
  br: number | null;
  free: number | null;
};

export interface CatalogPage {
  games: Game[];
  page: number;
  hasMore: boolean;
  source: CatalogSource;
  omitted: number;
  nextCursor?: CatalogCursor;
  warnings?: string[];
}

export function gameKey(game: Game): string {
  if (game.source === "free") {
    return `free:${game.id}`;
  }

  const idNamespace = game.currency === "BRL" ? "app" : "cheap";

  return `${idNamespace}:${game.id}`;
}

export function preferGame(current: Game | undefined, incoming: Game): Game {
  if (!current || current.source === incoming.source) {
    return incoming;
  }
  if (incoming.promotionalPrice < current.promotionalPrice) {
    return incoming;
  }
  if (
    incoming.promotionalPrice === current.promotionalPrice &&
    incoming.source === "steam"
  ) {
    return incoming;
  }

  return current;
}

export function withOffers(game: Game, offers: GameOffer[]): Game {
  const sorted = [...offers].sort((a, b) => a.price - b.price);
  const cheapest = sorted[0];

  if (!cheapest) {
    return game;
  }

  return {
    ...game,
    offers: sorted,
    store: cheapest.store,
    originalPrice: cheapest.originalPrice,
    promotionalPrice: cheapest.price,
  };
}

export const discountPercent = (
  original: number | null,
  promotional: number
) =>
  original !== null && original > 0
    ? Math.max(0, Math.round((1 - promotional / original) * 100))
    : 0;

const currencyFormat = {
  BRL: new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }),
  USD: new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "USD",
  }),
};

export const money = (value: number, currency: "BRL" | "USD" = "USD") =>
  currencyFormat[currency].format(value);
