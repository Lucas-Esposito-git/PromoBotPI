import type { CatalogSource } from "@/lib/games";

const providers = {
  steam: {
    name: "Steam",
    url: "https://store.steampowered.com/",
    description: "Promoções da loja Steam no Brasil, com preços em reais.",
  },
  br: {
    name: "GG.deals",
    url: "https://gg.deals/",
    description:
      "Menores preços regionais de lojas oficiais monitoradas. A fonte não informa se o preço brasileiro está em promoção.",
  },
  free: {
    name: "GamerPower",
    url: "https://www.gamerpower.com/",
    description:
      "Jogos para resgatar grátis. Confira prazo, plataforma e disponibilidade regional na página da oferta.",
  },
  usd: {
    name: "CheapShark",
    url: "https://www.cheapshark.com/",
    description: "Ofertas internacionais em USD, sem conversão para reais.",
  },
};

function ProviderLink({ source }: { source: keyof typeof providers }) {
  const { name, url } = providers[source];

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="underline"
    >
      {name}
    </a>
  );
}

export default function CatalogSourceDescription({
  source,
}: {
  source: CatalogSource;
}) {
  return (
    <p className="mx-auto max-w-[1280px] px-6 pt-6 text-sm text-slate-400">
      {source === "all" ? (
        <>
          Promoções da <ProviderLink source="steam" />, preços brasileiros via{" "}
          <ProviderLink source="br" /> e resgates grátis via{" "}
          <ProviderLink source="free" />. Descoberta adicional:{" "}
          <ProviderLink source="usd" />. Preços GG.deals podem não estar em
          promoção; o percentual aparece apenas quando a fonte fornece preço
          original.
        </>
      ) : (
        <>
          {providers[source].description}
          {" Fonte: "}
          <ProviderLink source={source} />.
          {source === "br" && (
            <>
              {" "}
              Descoberta de jogos: <ProviderLink source="usd" />.
            </>
          )}
        </>
      )}
      {" Filtros e ordenação se aplicam aos resultados carregados."}
    </p>
  );
}
