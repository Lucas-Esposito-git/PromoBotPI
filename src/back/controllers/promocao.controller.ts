import { buscarPromocoes } from "@/back/services/games.service";

export async function listarPromocoes(
  parametros: URLSearchParams = new URLSearchParams()
) {
  return buscarPromocoes(parametros);
}
