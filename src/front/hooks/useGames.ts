import { useEffect, useRef, useState } from "react";
import { fetchCatalogPage } from "@/lib/catalog-api";
import {
  gameKey,
  preferGame,
  withOffers,
  type CatalogCursor,
  type CatalogSource,
  type Game,
} from "@/lib/games";

const SEARCH_DELAY_MS = 800;

const emptyResult = {
  games: [] as Game[],
  omitted: 0,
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
        existing.offers.map((offer) => [offer.store, offer])
      );

      for (const offer of game.offers) {
        offers.set(offer.store, offer);
      }

      games.set(key, withOffers(existing, [...offers.values()]));
    } else {
      games.set(key, game);
    }
  }

  return [...games.values()];
}

export function useGames(search: string, source: CatalogSource) {
  const [attempt, setAttempt] = useState(0);
  const query = JSON.stringify([search, source, attempt]);
  const [request, setRequest] = useState({
    query,
    revision: 0,
  });

  if (request.query !== query) {
    setRequest({
      query,
      revision: request.revision + 1,
    });
  }

  const queryKey = String(request.revision);
  const [result, setResult] = useState({
    ...emptyResult,
    queryKey: "",
  });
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
            controller.signal
          );

          if (controller.signal.aborted) {
            return;
          }

          setResult((previous) => ({
            queryKey,
            games: mergeGames(
              page === 0 ? [] : previous.games,
              catalog.games,
              source
            ),
            omitted: (page === 0 ? 0 : previous.omitted) + catalog.omitted,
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

    if (!current || current.busy || !visible.hasMore) {
      return;
    }

    current.busy = true;
    setFailure(null);
    setLoadingMore(true);
    void current.read();
  }

  function retry() {
    if (active) {
      loadMore();
    } else {
      setAttempt((value) => value + 1);
    }
  }

  return {
    games: visible.games,
    hasMore: visible.hasMore,
    omitted: visible.omitted,
    loading: !active && !error,
    loadingMore: active && loadingMore,
    error,
    loadMore,
    retry,
  };
}
