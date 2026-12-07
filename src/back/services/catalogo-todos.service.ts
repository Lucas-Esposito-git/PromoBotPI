import {
  gameKey,
  preferGame,
  type CatalogCursor,
  type CatalogPage,
  type Game,
} from "@/lib/games";
import { CatalogError } from "./catalog-error";
import { consultarCatalogoBR } from "./catalogo-br.service";
import { consultarGratis } from "./gamerpower.service";
import { consultarSteam } from "./steam.service";
import { consultarOfertasAdministrativas } from "./catalogo-admin.service";

const sources = ["steam", "br", "free"] as const;

const providers = {
  steam: {
    name: "Steam",
    read: consultarSteam,
    pages: 2,
  },
  br: {
    name: "GG.deals",
    read: consultarCatalogoBR,
    pages: 1,
  },
  free: {
    name: "GamerPower",
    read: consultarGratis,
    pages: 1,
  },
};

const initialCursor: CatalogCursor = {
  steam: 0,
  br: 0,
  free: 0,
};

export async function consultarTodos(
  title: string,
  page: number,
  cursor = initialCursor
): Promise<CatalogPage> {
  const nextCursor = { ...cursor };
  const merged = new Map<string, Game>();
  const seen = new Set<string>();
  const warnings = new Set<string>();
  let omitted = 0;

  const savedGames: Game[] =
    page === 0
      ? (await consultarOfertasAdministrativas(title, "all", page).catch(() => ({
          games: [],
        }))).games
      : [];

  // Cada fonte avança de forma independente. A Steam consulta até duas páginas por clique.
  const batches = await Promise.all(
    sources.map(async (source) => {
      const start = cursor[source];

      if (start === null) {
        return [];
      }

      const provider = providers[source];
      const results = await Promise.allSettled(
        Array.from({ length: provider.pages }, (_, index) =>
          provider.read(title, start + index)
        )
      );

      return results.map((result, index) => ({
        page: start + index,
        result,
      }));
    })
  );

  const pools = batches.map((batch, index) => {
    const source = sources[index];
    const keys: string[] = [];
    let stopped = false;

    for (const { page: sourcePage, result } of batch) {
      if (result.status === "rejected") {
        if (!stopped) {
          nextCursor[source] = sourcePage;
        }

        stopped = true;
        const message =
          result.reason instanceof CatalogError
            ? result.reason.message
            : "consulta temporariamente indisponível.";
        warnings.add(`${providers[source].name}: ${message}`);
        continue;
      }

      // Uma página posterior pode contribuir com ofertas enquanto a anterior aguarda nova tentativa.
      for (const game of result.value.games) {
        if (game.currency !== "BRL") {
          continue;
        }

        const key = gameKey(game);
        merged.set(key, preferGame(merged.get(key), game));
        keys.push(key);
      }

      omitted += result.value.omitted;

      if (!stopped) {
        nextCursor[source] = result.value.hasMore ? sourcePage + 1 : null;
        stopped = !result.value.hasMore;
      }
    }

    return keys;
  });

  if (savedGames.length) {
    const savedKeys: string[] = [];

    for (const game of savedGames) {
      if (game.currency !== "BRL") {
        continue;
      }

      const key = gameKey(game);
      merged.set(key, preferGame(merged.get(key), game));
      savedKeys.push(key);
    }

    if (savedKeys.length) {
      pools.push(savedKeys);
    }
  }

  const games: Game[] = [];
  const longestPool = Math.max(...pools.map((pool) => pool.length));

  for (let index = 0; index < longestPool; index++) {
    for (const pool of pools) {
      const key = pool[index];

      if (!key || seen.has(key)) {
        continue;
      }

      const game = merged.get(key);

      if (!game) {
        continue;
      }

      seen.add(key);
      games.push(game);
    }
  }

  return {
    games,
    page,
    source: "all",
    omitted,
    nextCursor,
    hasMore: Object.values(nextCursor).some((value) => value !== null),
    warnings: [...warnings],
  };
}
