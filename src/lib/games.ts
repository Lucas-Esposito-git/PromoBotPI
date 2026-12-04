export type CatalogSource = "all" | "steam" | "br" | "usd" | "free";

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
<<<<<<< Updated upstream:src/lib/games.ts
=======

>>>>>>> Stashed changes:src/front/services/games.ts
export type CatalogCursor = {
  steam: number | null;
  br: number | null;
  free: number | null;
};
<<<<<<< Updated upstream:src/lib/games.ts
=======

>>>>>>> Stashed changes:src/front/services/games.ts
export interface CatalogPage {
  games: Game[];
  page: number;
  hasMore: boolean;
  source: CatalogSource;
  omitted: number;
  nextCursor?: CatalogCursor;
  warnings?: string[];
}
<<<<<<< Updated upstream:src/lib/games.ts
export const gameKey = (game: Game) =>
  `${game.source === "free" ? "free" : game.currency === "BRL" ? "app" : "cheap"}:${game.id}`;
// Steam e GG.deals compartilham o ID do jogo. No empate, mantenha a oferta direta da Steam.
export function preferGame(current: Game | undefined, incoming: Game): Game {
  if (!current) return incoming;
  if (incoming.promotionalPrice < current.promotionalPrice) return incoming;
  if (
    incoming.promotionalPrice === current.promotionalPrice &&
    incoming.source === "steam"
  )
    return incoming;
  return current;
}
export const discountPercent = (
  original: number | null,
  promotional: number,
) =>
  original !== null && original > 0
    ? Math.max(0, Math.round((1 - promotional / original) * 100))
    : 0;
const currencyFormat = {
  BRL: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }),
  USD: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD" }),
};

export const money = (value: number, currency: "BRL" | "USD" = "USD") =>
  currencyFormat[currency].format(value);
=======

export function gameKey(game: Game): string {
  if (game.source === "free") {
    return `free:${game.id}`;
  }

  const idNamespace = game.currency === "BRL" ? "app" : "cheap";

  return `${idNamespace}:${game.id}`;
}

export function isMonitoredBrazilianPrice(game: Game): boolean {
  return (
    game.source !== "free" &&
    game.originalPrice === null &&
    game.currency === "BRL"
  );
}

export function gameDiscountLabel(game: Game): string {
  if (game.source === "free") {
    return "Grátis";
  }
  if (game.originalPrice === null) {
    return "Brasil · R$";
  }

  return `-${discountPercent(game.originalPrice, game.promotionalPrice)}%`;
}

export function preferGame(current: Game | undefined, incoming: Game): Game {
  if (!current) {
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

export function discountPercent(
  originalPrice: number | null,
  promotionalPrice: number
): number {
  if (originalPrice === null || !(originalPrice > 0)) {
    return 0;
  }

  const discount = (1 - promotionalPrice / originalPrice) * 100;

  return Math.max(0, Math.round(discount));
}

export const money = (value: number, currency: "BRL" | "USD" = "USD") =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
  }).format(value);

export const usd = (value: number) => money(value, "USD");
>>>>>>> Stashed changes:src/front/services/games.ts
