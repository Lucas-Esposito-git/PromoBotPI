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
<<<<<<< Updated upstream
import { consultarSteam } from "./steam.service";

const sources = ["steam", "br", "free"] as const;
const providers = {
  steam: { name: "Steam", read: consultarSteam, pages: 2 },
  br: { name: "GG.deals", read: consultarCatalogoBR, pages: 1 },
  free: { name: "GamerPower", read: consultarGratis, pages: 1 },
};
const initialCursor: CatalogCursor = { steam: 0, br: 0, free: 0 };
=======
import {
  gameKey,
  preferGame,
  type CatalogCursor,
  type CatalogPage,
  type Game,
} from "@/front/services/games";

const initialCursor: CatalogCursor = {
  steam: 0,
  br: 0,
  free: 0,
};

const catalogStreams = ["steam", "br", "free"] as const;
>>>>>>> Stashed changes

export async function consultarTodos(
  title: string,
  page: number,
<<<<<<< Updated upstream
  cursor = initialCursor,
): Promise<CatalogPage> {
  const nextCursor = { ...cursor };
  const merged = new Map<string, Game>();
  const seen = new Set<string>();
  const warnings = new Set<string>();
  let omitted = 0;

  // Cada fonte avança de forma independente. A Steam consulta até duas páginas por clique.
  const batches = await Promise.all(
    sources.map(async (source) => {
      const start = cursor[source];
      if (start === null) return [];
      const provider = providers[source];
      const results = await Promise.allSettled(
        Array.from({ length: provider.pages }, (_, index) =>
          provider.read(title, start + index),
        ),
      );
      return results.map((result, index) => ({ page: start + index, result }));
    }),
  );

  const pools = batches.map((batch, index) => {
    const source = sources[index];
    const keys: string[] = [];
    let stopped = false;
    for (const { page: sourcePage, result } of batch) {
      if (result.status === "rejected") {
        if (!stopped) nextCursor[source] = sourcePage;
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
        if (game.currency !== "BRL") continue;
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

  const games: Game[] = [];
  const longestPool = Math.max(...pools.map((pool) => pool.length));
  for (let index = 0; index < longestPool; index++) {
    for (const pool of pools) {
      const key = pool[index];
      if (!key || seen.has(key)) continue;
      const game = merged.get(key);
      if (!game) continue;
      seen.add(key);
      games.push(game);
=======
  cursor: CatalogCursor = initialCursor
): Promise<CatalogPage> {
  const jobs: {
    name: string;
    source: keyof CatalogCursor;
    page: number;
    run: () => Promise<CatalogPage>;
  }[] = [];

  if (cursor.steam !== null) {
    const current = cursor.steam;
    jobs.push({
      name: "Steam",
      source: "steam",
      page: current,
      run: () => consultarSteam(title, current),
    });
    jobs.push({
      name: "Steam",
      source: "steam",
      page: current + 1,
      run: () => consultarSteam(title, current + 1),
    });
  }
  if (cursor.br !== null) {
    const current = cursor.br;
    jobs.push({
      name: "GG.deals",
      source: "br",
      page: current,
      run: () => consultarCatalogoBR(title, current),
    });
  }
  if (cursor.free !== null) {
    const current = cursor.free;
    jobs.push({
      name: "GamerPower",
      source: "free",
      page: current,
      run: () => consultarGratis(title, current),
    });
  }

  const results = await Promise.allSettled(jobs.map((job) => job.run()));
  const completedJobs = jobs.map((job, index) => ({
    job,
    result: results[index],
  }));
  const merged = new Map<string, Game>();
  const pools: Record<keyof CatalogCursor, string[]> = {
    steam: [],
    br: [],
    free: [],
  };
  const nextCursor: CatalogCursor = { ...cursor };
  const warnings: string[] = [];
  let omitted = 0;

  for (const source of catalogStreams) {
    const entries = completedJobs.filter(({ job }) => job.source === source);
    let cursorBlocked = false;

    for (const { job, result } of entries) {
      if (result.status === "rejected") {
        if (!cursorBlocked) {
          nextCursor[source] = job.page;
        }

        cursorBlocked = true;
        warnings.push(
          `${job.name}: ${result.reason instanceof CatalogError ? result.reason.message : "consulta temporariamente indisponível."}`
        );
        continue;
      }
      for (const game of result.value.games) {
        if (game.currency !== "BRL") {
          continue;
        }

        const key = gameKey(game);
        merged.set(key, preferGame(merged.get(key), game));
        pools[source].push(key);
      }

      omitted += result.value.omitted;

      if (!cursorBlocked) {
        nextCursor[source] = result.value.hasMore ? job.page + 1 : null;

        if (!result.value.hasMore) {
          cursorBlocked = true;
        }
      }
    }
  }

  const interleavedGames = new Map<string, Game>();
  const longestPool = Math.max(
    ...Object.values(pools).map((pool) => pool.length)
  );

  for (let index = 0; index < longestPool; index++) {
    for (const source of catalogStreams) {
      const key = pools[source][index];

      if (key && !interleavedGames.has(key)) {
        interleavedGames.set(key, merged.get(key)!);
      }
>>>>>>> Stashed changes
    }
  }

  return {
<<<<<<< Updated upstream
    games,
=======
    games: [...interleavedGames.values()],
>>>>>>> Stashed changes
    page,
    source: "all",
    omitted,
    nextCursor,
    hasMore: Object.values(nextCursor).some((value) => value !== null),
<<<<<<< Updated upstream
    warnings: [...warnings],
=======
    warnings: [...new Set(warnings)],
>>>>>>> Stashed changes
  };
}
