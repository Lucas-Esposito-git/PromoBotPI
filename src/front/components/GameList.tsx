"use client";

import { useCallback, useState } from "react";
import CatalogSourceDescription from "./CatalogSourceDescription";
import GameCard from "./GameCard";
import GameModal from "./GameModal";
<<<<<<< Updated upstream

=======
>>>>>>> Stashed changes
import {
  discountPercent,
  gameKey,
  type Game,
  type CatalogSource,
<<<<<<< Updated upstream
} from "@/lib/games";
import { anton } from "../fonts";

type SortOption =
  "mixed" | "discount" | "lowest-price" | "highest-price" | "name";
=======
} from "../services/games";
import { anton } from "../fonts";

type SortOption =
  | "mixed"
  | "discount"
  | "lowest-price"
  | "highest-price"
  | "name";
>>>>>>> Stashed changes

type Props = {
  games: Game[];
  loading: boolean;
  error: string | null;
  retry: () => void;
  source: CatalogSource;
  hasMore: boolean;
  loadingMore: boolean;
  omitted: number;
  warnings: string[];
  loadMore: () => void;
};

const buttonBase =
  "rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-purple-400";

const inactive =
  "border-[#2a3142] bg-[#222837] text-[#a2afc5] hover:bg-[#30374a] hover:text-white";

<<<<<<< Updated upstream
=======
const sourceInfo = {
  steam: {
    description: "Promoções da loja Steam no Brasil, com preços em reais.",
    url: "https://store.steampowered.com/",
    name: "Steam",
  },
  free: {
    description:
      "Jogos para resgatar grátis. Confira prazo, plataforma e disponibilidade regional na página da oferta.",
    url: "https://www.gamerpower.com/",
    name: "GamerPower",
  },
  br: {
    description:
      "Menores preços regionais de lojas oficiais monitoradas. A fonte não informa se o preço brasileiro está em promoção.",
    url: "https://gg.deals/",
    name: "GG.deals",
  },
  usd: {
    description: "Ofertas internacionais em USD, sem conversão para reais.",
    url: "https://www.cheapshark.com/",
    name: "CheapShark",
  },
};

const featuredCopy = {
  all: {
    heading: "MELHORES OFERTAS DO CATÁLOGO",
    badge: "Várias fontes · R$",
  },
  steam: {
    heading: "PROMOÇÕES DA STEAM",
    badge: "Preços em R$",
  },
  free: {
    heading: "JOGOS GRÁTIS",
    badge: "Resgate por tempo limitado",
  },
  br: {
    heading: "PREÇOS NO BRASIL",
    badge: "Lojas oficiais · R$",
  },
  usd: {
    heading: "MELHORES OFERTAS",
    badge: "70%+ off",
  },
};

function initialSort(source: CatalogSource): SortOption {
  if (source === "all") {
    return "mixed";
  }
  if (source === "br" || source === "free") {
    return "lowest-price";
  }

  return "discount";
}

const discountOf = (game: Game) =>
  discountPercent(game.originalPrice, game.promotionalPrice);

>>>>>>> Stashed changes
export default function GameList({
  games,
  loading,
  error,
  retry,
  source,
  hasMore,
  loadingMore,
  omitted,
  warnings,
  loadMore,
}: Props) {
  const [selectedStore, setSelectedStore] = useState("Todas");
  const [selectedGenre, setSelectedGenre] = useState("Todos");
  const [minDiscount, setMinDiscount] = useState(0);
<<<<<<< Updated upstream
  const [sortBy, setSortBy] = useState<SortOption>(
    source === "all"
      ? "mixed"
      : ["br", "free"].includes(source)
        ? "lowest-price"
        : "discount",
  );
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  const closeGame = useCallback(() => setSelectedGame(null), []);

  const stores = [
    "Todas",
    ...new Set(
      games.flatMap((game) => game.offers.map((offer) => offer.store)),
    ),
  ];
  const genres = ["Todos", ...new Set(games.map((game) => game.genre))];

  const featured = ["br", "free"].includes(source)
    ? games.slice(0, 3)
    : games
        .filter(
          (game) =>
            game.originalPrice !== null &&
            game.originalPrice > game.promotionalPrice,
        )
        .sort(
          (a, b) =>
            discountPercent(b.originalPrice, b.promotionalPrice) -
            discountPercent(a.originalPrice, a.promotionalPrice),
        )
        .slice(0, 3);
=======
  const [sortBy, setSortBy] = useState<SortOption>(() => initialSort(source));
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);

  const showStoreAndDiscountFilters = source !== "br" && source !== "free";
  const stores = [
    "Todas",
    ...new Set(
      games.flatMap((game) => game.offers.map((offer) => offer.store))
    ),
  ];
  const genres = ["Todos", ...new Set(games.map((game) => game.genre))];

  const featured = showStoreAndDiscountFilters
    ? games
        .filter(
          (game) =>
            game.originalPrice !== null &&
            game.originalPrice > game.promotionalPrice
        )
        .sort((first, second) => discountOf(second) - discountOf(first))
        .slice(0, 3)
    : games.slice(0, 3);
>>>>>>> Stashed changes

  const filteredGames = games
    .filter((game) => {
      const matchesStore =
        selectedStore === "Todas" ||
        game.offers.some((offer) => offer.store === selectedStore);
      const matchesGenre =
        selectedGenre === "Todos" || game.genre === selectedGenre;
<<<<<<< Updated upstream
      const matchesDiscount =
        discountPercent(game.originalPrice, game.promotionalPrice) >=
        minDiscount;
      return matchesStore && matchesGenre && matchesDiscount;
    })
    .sort((a, b) => {
      if (sortBy === "mixed") return 0;
      if (sortBy === "lowest-price")
        return a.promotionalPrice - b.promotionalPrice;
      if (sortBy === "highest-price")
        return b.promotionalPrice - a.promotionalPrice;
      if (sortBy === "name") return a.title.localeCompare(b.title);
      return (
        discountPercent(b.originalPrice, b.promotionalPrice) -
        discountPercent(a.originalPrice, a.promotionalPrice)
      );
=======
      const matchesDiscount = discountOf(game) >= minDiscount;

      return matchesStore && matchesGenre && matchesDiscount;
    })
    .sort((a, b) => {
      if (sortBy === "mixed") {
        return 0;
      }
      if (sortBy === "lowest-price") {
        return a.promotionalPrice - b.promotionalPrice;
      }
      if (sortBy === "highest-price") {
        return b.promotionalPrice - a.promotionalPrice;
      }
      if (sortBy === "name") {
        return a.title.localeCompare(b.title);
      }

      return discountOf(b) - discountOf(a);
>>>>>>> Stashed changes
    });

  return (
    <>
      {warnings.length > 0 && (
        <div
          role="status"
          className="mx-auto max-w-[1280px] px-6 pt-6 text-sm text-amber-300"
        >
          {warnings.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}
      {error && (
        <div role="alert" className="mx-auto max-w-[1280px] p-6 text-center">
          <p>{error}</p>
          <button
            type="button"
            onClick={retry}
            className="mt-3 rounded bg-purple-600 px-4 py-2"
          >
            Tentar novamente
          </button>
        </div>
      )}
<<<<<<< Updated upstream
      <CatalogSourceDescription source={source} />
=======
      {source === "all" ? (
        <p className="mx-auto max-w-[1280px] px-6 pt-6 text-sm text-slate-400">
          Promoções da{" "}
          <a
            className="underline"
            href="https://store.steampowered.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Steam
          </a>
          , preços brasileiros via{" "}
          <a
            className="underline"
            href="https://gg.deals/"
            target="_blank"
            rel="noopener noreferrer"
          >
            GG.deals
          </a>{" "}
          e resgates grátis via{" "}
          <a
            className="underline"
            href="https://www.gamerpower.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            GamerPower
          </a>
          . Descoberta adicional:{" "}
          <a
            className="underline"
            href="https://www.cheapshark.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            CheapShark
          </a>
          . Preços GG.deals podem não estar em promoção; o percentual aparece
          apenas quando a fonte fornece preço original. Filtros e ordenação se
          aplicam aos resultados carregados.
        </p>
      ) : (
        <p className="mx-auto max-w-[1280px] px-6 pt-6 text-sm text-slate-400">
          {sourceInfo[source].description}
          {" Fonte: "}
          <a
            href={sourceInfo[source].url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {sourceInfo[source].name}
          </a>
          .
          {source === "br" && (
            <>
              {" "}
              Descoberta de jogos:{" "}
              <a
                href="https://www.cheapshark.com/"
                className="underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                CheapShark
              </a>
              .
            </>
          )}
          {" Filtros e ordenação se aplicam aos resultados carregados."}
        </p>
      )}
>>>>>>> Stashed changes
      <section className="mx-auto max-w-[1280px] px-4 pt-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <span className="h-6 w-1 rounded bg-[#ec2388]" />
          <h2 className={`${anton.className} text-[23px] text-white`}>
<<<<<<< Updated upstream
            {source === "all"
              ? "MELHORES OFERTAS DO CATÁLOGO"
              : source === "br"
                ? "PREÇOS NO BRASIL"
                : source === "free"
                  ? "JOGOS GRÁTIS"
                  : source === "steam"
                    ? "PROMOÇÕES DA STEAM"
                    : "MELHORES OFERTAS"}
          </h2>
          <span className="rounded border border-pink-500/25 bg-pink-500/10 px-2.5 py-1 text-sm font-bold text-[#ec2388]">
            {source === "all"
              ? "Várias fontes · R$"
              : source === "br"
                ? "Lojas oficiais · R$"
                : source === "free"
                  ? "Resgate por tempo limitado"
                  : source === "steam"
                    ? "Preços em R$"
                    : "70%+ off"}
=======
            {featuredCopy[source].heading}
          </h2>
          <span className="rounded border border-pink-500/25 bg-pink-500/10 px-2.5 py-1 text-sm font-bold text-[#ec2388]">
            {featuredCopy[source].badge}
>>>>>>> Stashed changes
          </span>
        </div>
        {loading ? (
          <p className="py-8 text-center text-[#8b95aa]">
            Carregando ofertas...
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((game) => (
              <GameCard
                key={gameKey(game)}
                game={game}
                onSelect={setSelectedGame}
                featured
              />
            ))}
          </div>
        )}
      </section>

      <section
        id="catalogo"
        className="mx-auto max-w-[1280px] px-4 pt-14 sm:px-6"
      >
        <div className="mb-7 flex flex-wrap items-center gap-3">
          <span className="h-6 w-1 rounded bg-[#3b82f6]" />
          <h2 className={`${anton.className} text-[23px] text-white`}>
            CATÁLOGO
          </h2>
          <span className="text-sm text-[#647086]">
            {filteredGames.length} jogos encontrados
          </span>
        </div>

        <div className="rounded-xl border border-[#293040] bg-[#191d25] p-4">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex-1 space-y-2.5">
              <div className="flex flex-wrap gap-1.5">
<<<<<<< Updated upstream
                {(["br", "free"].includes(source) ? [] : stores).map(
                  (store) => (
                    <button
                      key={store}
                      type="button"
                      onClick={() => setSelectedStore(store)}
                      aria-pressed={selectedStore === store}
                      className={`${buttonBase} ${
                        selectedStore === store
                          ? "border-[#923ef0] bg-[#923ef0] text-white"
                          : inactive
                      }`}
                    >
                      {store === "Todas" ? "Todas as Lojas" : store}
                    </button>
                  ),
                )}
=======
                {(showStoreAndDiscountFilters ? stores : []).map((store) => (
                  <button
                    key={store}
                    type="button"
                    onClick={() => setSelectedStore(store)}
                    aria-pressed={selectedStore === store}
                    className={`${buttonBase} ${
                      selectedStore === store
                        ? "border-[#923ef0] bg-[#923ef0] text-white"
                        : inactive
                    }`}
                  >
                    {store === "Todas" ? "Todas as Lojas" : store}
                  </button>
                ))}
>>>>>>> Stashed changes
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {genres.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => setSelectedGenre(genre)}
                    aria-pressed={selectedGenre === genre}
                    className={`${buttonBase} ${
                      selectedGenre === genre
                        ? "border-[#35d2a3] bg-[#35d2a3] text-[#0e1d1a]"
                        : inactive
                    }`}
                  >
                    {genre === "Todos" ? "Todos os Gêneros" : genre}
                  </button>
                ))}
                <span className="mx-1 hidden h-5 w-px bg-[#303647] lg:inline-block" />
<<<<<<< Updated upstream
                {(["br", "free"].includes(source)
                  ? []
                  : [0, 25, 50, 70, 80]
                ).map((discount) => (
                  <button
                    key={discount}
                    type="button"
                    onClick={() => setMinDiscount(discount)}
                    aria-pressed={minDiscount === discount}
                    className={`${buttonBase} ${
                      minDiscount === discount
                        ? "border-[#e9238d] bg-[#e9238d] text-white"
                        : inactive
                    }`}
                  >
                    {discount === 0 ? "Qualquer desconto" : `${discount}%+`}
                  </button>
                ))}
=======
                {(showStoreAndDiscountFilters ? [0, 25, 50, 70, 80] : []).map(
                  (discount) => (
                    <button
                      key={discount}
                      type="button"
                      onClick={() => setMinDiscount(discount)}
                      aria-pressed={minDiscount === discount}
                      className={`${buttonBase} ${
                        minDiscount === discount
                          ? "border-[#e9238d] bg-[#e9238d] text-white"
                          : inactive
                      }`}
                    >
                      {discount === 0 ? "Qualquer desconto" : `${discount}%+`}
                    </button>
                  )
                )}
>>>>>>> Stashed changes
              </div>
            </div>
            <div className="w-full shrink-0 xl:w-[145px]">
              <label htmlFor="game-sort" className="sr-only">
                Ordenar jogos
              </label>
              <select
                id="game-sort"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as SortOption)
                }
<<<<<<< Updated upstream
                className="h-[68px] w-full rounded-lg border border-[#293040] bg-[#222837] px-3 text-xs text-[#a4b0c6] outline-none focus:border-purple-500"
=======
                className="h-[68px] w-full rounded-lg border border-[#293040] bg-[#222837] px-3 text-xs text-[#a4b0c6] outline-none focus:border-purple-500 xl:h-[68px]"
>>>>>>> Stashed changes
              >
                {source === "all" && (
                  <option value="mixed">Fontes variadas</option>
                )}
                {["all", "usd", "steam"].includes(source) && (
                  <option value="discount">Maior desconto</option>
                )}
                <option value="lowest-price">Menor preço</option>
                <option value="highest-price">Maior preço</option>
                <option value="name">Nome A-Z</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <p className="py-12 text-center text-[#98a2b5]">
            Carregando jogos...
          </p>
        ) : error ? null : filteredGames.length === 0 ? (
          <p className="py-12 text-center text-[#98a2b5]">
            Nenhum jogo encontrado com esses filtros.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredGames.map((game) => (
              <GameCard
                key={gameKey(game)}
                game={game}
                onSelect={setSelectedGame}
              />
            ))}
          </div>
        )}
      </section>

      <div className="mx-auto max-w-[1280px] px-6 py-8 text-center">
        {source === "br" && omitted > 0 && (
          <p className="mb-4 text-sm text-slate-400">
            Alguns resultados foram omitidos por não terem identificação Steam
            ou preço BRL em lojas oficiais. Você pode carregar a próxima página.
          </p>
        )}
        {hasMore && (
          <button
            type="button"
            disabled={loading || loadingMore}
            onClick={loadMore}
            className="rounded-lg bg-purple-600 px-6 py-3 text-white disabled:opacity-50"
          >
            {loadingMore ? "Carregando..." : "Carregar mais jogos"}
          </button>
        )}
        {!loading && !hasMore && !error && (
          <p className="text-sm text-slate-400">
            Fim dos resultados desta busca.
          </p>
        )}
      </div>
      <GameModal game={selectedGame} onClose={closeGame} />
    </>
  );
}
