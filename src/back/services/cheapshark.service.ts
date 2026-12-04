import "server-only";

const API_URL = "https://www.cheapshark.com/api/1.0";

export const CHEAPSHARK_PAGE_SIZE = 30;

export function cheapSharkDealQuery(title: string, page: number) {
  const query = new URLSearchParams({
    pageSize: String(CHEAPSHARK_PAGE_SIZE),
    pageNumber: String(page),
    onSale: "1",
    sortBy: "Deal Rating",
  });

  if (title.trim()) {
    query.set("title", title.trim());
  }

  return query;
}

export async function fetchCheapShark(
  resource: "deals" | "stores",
  query = new URLSearchParams(),
  revalidate?: number
): Promise<unknown> {
  const url = new URL(`${API_URL}/${resource}`);
  url.search = query.toString();
  const response = await fetch(url, {
    headers: { "User-Agent": "PromoBotPI/1.0" },
    signal: AbortSignal.timeout(15_000),
    next: { revalidate },
  });

  if (!response.ok) {
    throw new Error("A consulta à CheapShark falhou.");
  }

  return response.json();
}
