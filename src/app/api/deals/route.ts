import { z } from "zod";
import { fetchCheapShark } from "@/back/services/cheapshark.service";

const dealsSchema = z.array(
  z.looseObject({
    dealID: z.string(),
    gameID: z.string(),
    title: z.string(),
    storeID: z.string(),
    salePrice: z.string(),
    normalPrice: z.string(),
  }),
);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  try {
    const deals = dealsSchema.parse(
      await fetchCheapShark("deals", searchParams),
    );
    return Response.json(deals);
  } catch {
    return Response.json(
      { error: "Não foi possível buscar promoções." },
      { status: 502 },
    );
  }
}
