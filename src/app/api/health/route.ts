<<<<<<< Updated upstream
export function GET() {
  return Response.json({ status: "ok", projeto: "PromoBot PI" });
=======
import { verificarSaude } from "../../../back/services/health.service";

export async function GET() {
  return Response.json(verificarSaude());
>>>>>>> Stashed changes
}
