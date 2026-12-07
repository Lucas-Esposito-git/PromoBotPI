"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Game } from "@/lib/games";
import { money } from "@/lib/games";
import { z } from "zod";
import { fetchCatalogPage } from "@/lib/catalog-api";
import {
  savedOfferSchema,
  savedOffersPageSchema,
  type SavedOffer,
} from "@/lib/saved-offers";

const button =
  "rounded bg-purple-600 px-4 py-2 text-sm text-white disabled:opacity-40";

const input =
  "rounded border border-slate-600 bg-slate-900 px-3 py-2 text-white";

async function api(path: string, options?: RequestInit): Promise<unknown> {
  const response = await fetch(path, options);

  if (response.status === 204) {
    return null;
  }

  const data: unknown = await response.json();

  if (!response.ok) {
    const error = z.object({ error: z.string() }).safeParse(data);
    throw new Error(error.success ? error.data.error : "A operação falhou.");
  }

  return data;
}

async function listOffers(page: number, signal?: AbortSignal) {
  return savedOffersPageSchema.parse(
    await api(`/api/promocoes?page=${page}`, { signal })
  );
}

export default function AdminPromocoes() {
  const [token, setToken] = useState("");
  const [directName, setDirectName] = useState("");
  const [directPrice, setDirectPrice] = useState("");
  const [directUrl, setDirectUrl] = useState("");
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [term, setTerm] = useState("");
  const [games, setGames] = useState<Game[]>([]);
  const [saved, setSaved] = useState<SavedOffer[]>([]);
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const initialRequest = useRef<AbortController | null>(null);
  const canEdit = !busy && token.length >= 32;

  async function refresh(current: number) {
    initialRequest.current?.abort();
    const data = await listOffers(current);
    setSaved(data.ofertas);
    setHasMore(data.hasMore);
    setPage(current);
  }

  useEffect(() => {
    const controller = new AbortController();
    initialRequest.current = controller;
    listOffers(0, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setSaved(data.ofertas);
          setHasMore(data.hasMore);
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setError(error instanceof Error ? error.message : "Erro inesperado.");
        }
      });

    return () => controller.abort();
  }, []);

  async function run(action: () => Promise<void>) {
    if (busy) {
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado.");
    } finally {
      setBusy(false);
    }
  }

  const headers = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });

  async function save(game: Game) {
    const offer = game.offers[0];

    if (!offer) {
      throw new Error("Oferta sem link.");
    }

    const record = savedOfferSchema.parse(
      await api("/api/promocoes", {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          chaveExterna: `steam:${game.id}`,
          titulo: game.title,
          loja: {
            nome: "Steam",
            tipo: "loja",
          },
          fonte: "steam",
          moeda: "BRL",
          precoPromocional: offer.price,
          precoNormal: offer.originalPrice,
          url: offer.url,
        }),
      })
    );
    await refresh(0);
    setMessage(`Oferta salva no banco. ID: ${record.id}`);
  }

  function selectCover(file: File | undefined) {
    if (!file) {
      setCoverImage(null);
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("A capa deve ser JPG, PNG ou WebP.");
      return;
    }

    if (file.size > 1_000_000) {
      setError("A capa deve ter no máximo 1 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCoverImage(typeof reader.result === "string" ? reader.result : null);
      setError("");
    };
    reader.onerror = () => setError("Não foi possível carregar a foto.");
    reader.readAsDataURL(file);
  }

  function registerDirectGame(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    void run(async () => {
      if (!directName.trim()) {
        throw new Error("Informe o nome do jogo.");
      }
      if (!directUrl.trim()) {
        throw new Error("Informe o link da loja.");
      }
      if (!directPrice.trim()) {
        throw new Error("Informe o preço.");
      }

      const preco = Number(directPrice.replace(",", "."));

      if (!Number.isFinite(preco) || preco < 0) {
        throw new Error("Preço inválido.");
      }

      const externalKey = `admin:${crypto.randomUUID()}`;
      const record = savedOfferSchema.parse(
        await api("/api/promocoes", {
          method: "POST",
          headers: headers(),
          body: JSON.stringify({
            chaveExterna: externalKey,
            titulo: directName.trim(),
            loja: {
              nome: "Loja do jogo",
              tipo: "loja",
            },
            fonte: "admin",
            moeda: "BRL",
            precoPromocional: preco,
            precoNormal: null,
            url: directUrl.trim(),
            imagemUrl: coverImage,
          }),
        })
      );

      await refresh(0);
      setDirectName("");
      setDirectPrice("");
      setDirectUrl("");
      setCoverImage(null);
      event.currentTarget.reset();
      setMessage(`Jogo cadastrado e publicado no catálogo. ID: ${record.id}`);
    });
  }

  function searchSteam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const { games } = await fetchCatalogPage(term, "steam");
      setGames(games);

      if (!games.length) {
        setMessage("Nenhuma promoção encontrada para esse título.");
      }
    });
  }

  async function updatePrice(offer: SavedOffer) {
    const raw = prices[offer.id] ?? String(offer.preco_promocional);

    if (!raw.trim()) {
      throw new Error("Informe o novo preço.");
    }

    await api(`/api/promocoes/${offer.id}`, {
      method: "PATCH",
      headers: headers(),
      body: JSON.stringify({ precoPromocional: Number(raw) }),
    });
    await refresh(page);
    setMessage(
      "Preço atualizado no banco. Alteração manual não modifica a oferta na Steam."
    );
  }

  function deleteOffer(offer: SavedOffer) {
    if (!window.confirm("Excluir esta oferta salva?")) {
      return;
    }

    void run(async () => {
      await api(`/api/promocoes/${offer.id}`, {
        method: "DELETE",
        headers: headers(),
      });
      await refresh(page);
      setMessage("Oferta excluída. O jogo e a loja permanecem cadastrados.");
    });
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100">
      <div className="mx-auto max-w-5xl space-y-8">
        <Link href="/" className="text-purple-300 underline">
          Voltar ao catálogo
        </Link>
        <h1 className="text-3xl font-bold">Ofertas salvas · Administração</h1>
        <p className="text-sm text-slate-300">
          Selecione uma promoção real da Steam para gravar no PostgreSQL. As
          ofertas salvas aparecem automaticamente no catálogo, mesmo sem foto.
        </p>
        <label className="block">
          Token administrativo
          <input
            type="password"
            autoComplete="off"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className={`${input} mt-2 block w-full`}
            placeholder="Valor de PROMOBOT_ADMIN_TOKEN"
          />
        </label>
        <p className="text-xs text-slate-400">
          O token fica somente na memória desta página. Não é a chave do
          Supabase e não deve aparecer na gravação.
        </p>
        {error && (
          <p
            role="alert"
            className="rounded border border-red-600 p-3 text-red-300"
          >
            {error}
          </p>
        )}
        {message && (
          <p
            role="status"
            className="rounded border border-green-600 p-3 text-green-300"
          >
            {message}
          </p>
        )}
        <section className="space-y-4 rounded-xl border border-purple-700/60 p-5">
          <h2 className="text-xl font-semibold">Cadastrar jogo manualmente</h2>
          <p className="text-sm text-slate-400">
            Informe nome, preço, link da loja e, opcionalmente, uma capa JPG,
            PNG ou WebP de até 1 MB.
          </p>
          <form onSubmit={registerDirectGame} className="grid gap-4 md:grid-cols-2">
            <label>
              Nome do jogo
              <input
                value={directName}
                onChange={(event) => setDirectName(event.target.value)}
                maxLength={250}
                className={`${input} mt-2 block w-full`}
                placeholder="Ex.: Elden Ring"
              />
            </label>
            <label>
              Preço
              <input
                value={directPrice}
                onChange={(event) => setDirectPrice(event.target.value)}
                type="text"
                inputMode="decimal"
                className={`${input} mt-2 block w-full`}
                placeholder="Ex.: 199,90"
              />
            </label>
            <label className="md:col-span-2">
              Link da loja
              <input
                value={directUrl}
                onChange={(event) => setDirectUrl(event.target.value)}
                type="url"
                maxLength={2048}
                className={`${input} mt-2 block w-full`}
                placeholder="https://..."
              />
            </label>
            <label className="md:col-span-2">
              Foto de capa
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => selectCover(event.target.files?.[0])}
                className={`${input} mt-2 block w-full`}
              />
            </label>
            {coverImage && (
              <div className="md:col-span-2">
                <img
                  src={coverImage}
                  alt="Prévia da capa"
                  className="h-48 w-full rounded-lg object-cover"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={!canEdit}
              className={`${button} md:col-span-2`}
            >
              Cadastrar no catálogo
            </button>
          </form>
        </section>
        <section className="space-y-4 rounded-xl border border-slate-700 p-5">
          <h2 className="text-xl font-semibold">1. Buscar uma promoção real</h2>
          <form onSubmit={searchSteam} className="flex flex-wrap gap-3">
            <input
              aria-label="Nome do jogo"
              maxLength={120}
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              className={`${input} min-w-0 flex-1`}
              placeholder="Nome do jogo (ou vazio para ofertas atuais)"
            />
            <button disabled={busy} className={button}>
              Buscar na Steam
            </button>
          </form>
          <div className="space-y-2">
            {games.map((game) => (
              <div
                key={game.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded bg-slate-900 p-3"
              >
                <span>
                  {game.title} · {money(game.promotionalPrice, "BRL")}
                </span>
                <button
                  disabled={!canEdit}
                  onClick={() => void run(() => save(game))}
                  className={button}
                >
                  Salvar no banco
                </button>
              </div>
            ))}
          </div>
        </section>
        <section className="space-y-4 rounded-xl border border-slate-700 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">2. Registros persistidos</h2>
            <button
              disabled={busy}
              onClick={() => void run(() => refresh(page))}
              className={button}
            >
              Consultar banco
            </button>
          </div>
          {!saved.length && (
            <p className="text-slate-400">Nenhuma oferta salva nesta página.</p>
          )}
          {saved.map((offer) => (
            <article
              key={offer.id}
              className="space-y-3 rounded bg-slate-900 p-4"
            >
              <h3 className="font-bold">
                {offer.jogo.titulo} · {offer.loja.nome}
              </h3>
              <p className="text-sm">
                {money(offer.preco_promocional, offer.moeda)} · {offer.fonte}
              </p>
              <p className="break-all text-xs text-slate-400">
                ID: {offer.id} · Atualizado:{" "}
                {new Date(offer.atualizado_em).toLocaleString("pt-BR")}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <label className="text-sm">
                  Novo preço
                  <input
                    aria-label={`Novo preço de ${offer.jogo.titulo}`}
                    type="number"
                    min="0"
                    step="0.01"
                    className={`${input} ml-2 w-32`}
                    value={prices[offer.id] ?? String(offer.preco_promocional)}
                    onChange={(e) =>
                      setPrices((previous) => ({
                        ...previous,
                        [offer.id]: e.target.value,
                      }))
                    }
                  />
                </label>
                <button
                  disabled={!canEdit}
                  className={button}
                  onClick={() => void run(() => updatePrice(offer))}
                >
                  Atualizar preço salvo
                </button>
                <button
                  disabled={!canEdit}
                  className="rounded bg-red-800 px-4 py-2 text-sm disabled:opacity-40"
                  onClick={() => deleteOffer(offer)}
                >
                  Excluir oferta
                </button>
              </div>
            </article>
          ))}
          <div className="flex items-center gap-3">
            <button
              className={button}
              disabled={busy || page === 0}
              onClick={() => void run(() => refresh(page - 1))}
            >
              Anterior
            </button>
            <span>Página {page + 1}</span>
            <button
              className={button}
              disabled={busy || !hasMore}
              onClick={() => void run(() => refresh(page + 1))}
            >
              Próxima
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
