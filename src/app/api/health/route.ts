import { listarSalvas } from "@/back/repositories/promocao.repository";

export async function GET() {
  try {
    await listarSalvas(0);

    return Response.json({
      status: "ok",
      projeto: "PromoBot PI",
      banco: "conectado",
    });
  } catch (error) {
    return Response.json(
      {
        status: "degradado",
        projeto: "PromoBot PI",
        banco: "indisponivel",
        configuracao:
          error instanceof Error ? error.message : "Falha ao consultar o banco.",
      },
      { status: 503 }
    );
  }
}
