<<<<<<< Updated upstream
import { useEffect, useRef, useState } from "react";
import { fetchCatalogPage } from "@/lib/catalog-api";
=======
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
>>>>>>> Stashed changes
import {
  gameKey,
  preferGame,
  type CatalogCursor,
<<<<<<< Updated upstream
  type CatalogSource,
  type Game,
} from "@/lib/games";

const SEARCH_DELAY_MS = 800;
const emptyResult = {
  games: [] as Game[],
  omitted: 0,
  warnings: [] as string[],
  hasMore: false,
};

function mergeGames(previous: Game[], incoming: Game[], source: CatalogSource) {
  const games = new Map(previous.map((game) => [gameKey(game), game]));
  for (const game of incoming) {
    const key = gameKey(game);
    const existing = games.get(key);
    if (source === "all") {
      games.set(key, preferGame(existing, game));
    } else if (source === "usd" && existing) {
      const offers = new Map(
        existing.offers.map((offer) => [offer.store, offer]),
      );
      for (const offer of game.offers) {
        const current = offers.get(offer.store);
        if (!current || offer.price < current.price)
          offers.set(offer.store, offer);
      }
      const sorted = [...offers.values()].sort((a, b) => a.price - b.price);
      const cheapest = sorted[0];
      if (cheapest)
        games.set(key, {
          ...existing,
          offers: sorted,
          store: cheapest.store,
          originalPrice: cheapest.originalPrice,
          promotionalPrice: cheapest.price,
        });
    } else {
      games.set(key, game);
    }
  }
  return [...games.values()];
}

export function useGames(search: string, source: CatalogSource) {
  const [attempt, setAttempt] = useState(0);
  const query = JSON.stringify([search, source, attempt]);
  const [request, setRequest] = useState({ query, revision: 0 });
  if (request.query !== query) {
    setRequest({ query, revision: request.revision + 1 });
  }
  const queryKey = String(request.revision);
  const [result, setResult] = useState({ ...emptyResult, queryKey: "" });
  const [failure, setFailure] = useState<{
    queryKey: string;
    message: string;
  } | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const session = useRef<{
    controller: AbortController;
    nextPage: number;
    cursor?: CatalogCursor;
    busy: boolean;
    read: () => Promise<void>;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const current: NonNullable<typeof session.current> = {
      controller,
      nextPage: 0,
      busy: true,
      async read() {
        const page = current.nextPage;
        try {
          const catalog = await fetchCatalogPage(
            search,
            source,
            page,
            current.cursor,
            controller.signal,
          );
          if (controller.signal.aborted) return;
          setResult((previous) => ({
            queryKey,
            games: mergeGames(
              page === 0 ? [] : previous.games,
              catalog.games,
              source,
            ),
            omitted: (page === 0 ? 0 : previous.omitted) + catalog.omitted,
            warnings: catalog.warnings ?? [],
            hasMore: catalog.hasMore,
          }));
          current.nextPage = page + 1;
          current.cursor = catalog.nextCursor;
        } catch (error) {
          if (!controller.signal.aborted) {
            setFailure({
              queryKey,
              message:
                error instanceof Error
                  ? error.message
                  : "Erro ao carregar ofertas.",
            });
          }
        } finally {
          if (!controller.signal.aborted) {
            current.busy = false;
            setLoadingMore(false);
          }
        }
      },
    };
    session.current = current;
    const timer = setTimeout(() => {
      void current.read();
    }, SEARCH_DELAY_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [queryKey, search, source]);

  const active = result.queryKey === queryKey;
  const error = failure?.queryKey === queryKey ? failure.message : null;
  const visible = active ? result : emptyResult;

  function loadMore() {
    const current = session.current;
    if (!current || current.busy || !visible.hasMore) return;
    current.busy = true;
    setFailure(null);
    setLoadingMore(true);
    void current.read();
  }

  function retry() {
    if (active) loadMore();
    else setAttempt((value) => value + 1);
  }

  return {
    games: visible.games,
    hasMore: visible.hasMore,
    omitted: visible.omitted,
    warnings: visible.warnings,
    loading: !active && !error,
    loadingMore: active && loadingMore,
    error,
=======
  type CatalogPage,
  type CatalogSource,
  type Game,
} from "../services/games";

function mergeStoreOffers(current: Game, incoming: Game): Game {
  const cheapestByStore = new Map(
    current.offers.map((offer) => [offer.store, offer])
  );

  for (const offer of incoming.offers) {
    const currentOffer = cheapestByStore.get(offer.store);

    if (!currentOffer || offer.price < currentOffer.price) {
      cheapestByStore.set(offer.store, offer);
    }
  }

  const offers = [...cheapestByStore.values()].sort(
    (first, second) => first.price - second.price
  );
  const cheapestOffer = offers[0];

  return {
    ...current,
    offers,
    store: cheapestOffer.store,
    originalPrice: cheapestOffer.originalPrice,
    promotionalPrice: cheapestOffer.price,
  };
}

function mergeCatalogGames(
  previous: Game[],
  incoming: Game[],
  source: CatalogSource
): Game[] {
  const gamesByKey = new Map(previous.map((game) => [gameKey(game), game]));

  for (const game of incoming) {
    const key = gameKey(game);
    const current = gamesByKey.get(key);

    if (source === "all") {
      gamesByKey.set(key, preferGame(current, game));
    } else if (source === "usd" && current) {
      gamesByKey.set(key, mergeStoreOffers(current, game));
    } else {
      gamesByKey.set(key, game);
    }
  }

  return [...gamesByKey.values()];
}

export function useGames(search = "", source: CatalogSource = "all") {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [omitted, setOmitted] = useState(0);
  const [retryCount, setRetryCount] = useState(0);

  const controllerRef = useRef<AbortController | null>(null);
  const nextPageRef = useRef(0);
  const cursorRef = useRef<CatalogCursor | undefined>(undefined);
  const [warnings, setWarnings] = useState<string[]>([]);
  const requestInProgressRef = useRef(false);

  const requestPage = useCallback(
    async (page: number, controller: AbortController) => {
      setError(null);

      try {
        const query = new URLSearchParams({
          title: search.trim(),
          source,
          page: String(page),
        });

        if (source === "all" && cursorRef.current) {
          query.set("cursor", JSON.stringify(cursorRef.current));
        }

        const response = await fetch(`/api/catalogo?${query}`, {
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            typeof data.error === "string"
              ? data.error
              : "Não foi possível carregar as ofertas."
          );
        }
        if (!Array.isArray(data.games) || typeof data.hasMore !== "boolean") {
          throw new Error("Resposta inesperada do catálogo.");
        }
        if (controller.signal.aborted) {
          return;
        }

        const catalog = data as CatalogPage;

        setGames((previous) =>
          mergeCatalogGames(page === 0 ? [] : previous, catalog.games, source)
        );
        setOmitted((value) =>
          page === 0 ? catalog.omitted : value + catalog.omitted
        );
        setWarnings(catalog.warnings ?? []);

        cursorRef.current = catalog.nextCursor;
        setHasMore(catalog.hasMore);
        nextPageRef.current = page + 1;
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(
            error instanceof Error ? error.message : "Erro ao carregar ofertas."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          requestInProgressRef.current = false;
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [search, source]
  );

  useEffect(() => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    requestInProgressRef.current = true;
    nextPageRef.current = 0;
    cursorRef.current = undefined;

    setWarnings([]);
    setGames([]);
    setHasMore(false);
    setOmitted(0);
    setError(null);
    setLoading(true);
    setLoadingMore(false);

    const timer = setTimeout(() => {
      void requestPage(0, controller);
    }, 800);

    return () => {
      clearTimeout(timer);
      controller.abort();
      controllerRef.current?.abort();
    };
  }, [requestPage, retryCount]);

  const loadMore = () => {
    if (requestInProgressRef.current || !hasMore) {
      return;
    }

    requestInProgressRef.current = true;
    setLoadingMore(true);
    const controller = new AbortController();
    controllerRef.current = controller;
    void requestPage(nextPageRef.current, controller);
  };

  const retry = () => {
    if (nextPageRef.current === 0) {
      setRetryCount((value) => value + 1);
    } else {
      loadMore();
    }
  };

  return {
    games,
    loading,
    loadingMore,
    error,
    hasMore,
    omitted,
    warnings,
>>>>>>> Stashed changes
    loadMore,
    retry,
  };
}
