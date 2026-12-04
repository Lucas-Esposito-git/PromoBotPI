import {
  buscarSalva,
  atualizarOferta,
  excluirOferta,
} from "@/back/repositories/promocao.repository";
import { AtualizarPromocaoSchema } from "@/back/dtos/atualizar-promocao.dto";
import {
  requireAdmin,
  bodyJson,
  dbResponseError,
  IdSchema,
} from "@/back/services/promocao-db.service";
<<<<<<< Updated upstream
type Context = { params: Promise<{ id: string }> };
=======

type Context = { params: Promise<{ id: string }> };

>>>>>>> Stashed changes
export async function GET(_request: Request, context: Context) {
  try {
    return Response.json(
      await buscarSalva(IdSchema.parse((await context.params).id)),
<<<<<<< Updated upstream
      { headers: { "Cache-Control": "no-store" } },
=======
      { headers: { "Cache-Control": "no-store" } }
>>>>>>> Stashed changes
    );
  } catch (error) {
    return dbResponseError(error);
  }
}
<<<<<<< Updated upstream
=======

>>>>>>> Stashed changes
export async function PATCH(request: Request, context: Context) {
  try {
    requireAdmin(request);
    const id = IdSchema.parse((await context.params).id);
    const dto = AtualizarPromocaoSchema.parse(await bodyJson(request));
<<<<<<< Updated upstream
=======

>>>>>>> Stashed changes
    return Response.json(await atualizarOferta(id, dto));
  } catch (error) {
    return dbResponseError(error);
  }
}
<<<<<<< Updated upstream
=======

>>>>>>> Stashed changes
export async function DELETE(request: Request, context: Context) {
  try {
    requireAdmin(request);
    await excluirOferta(IdSchema.parse((await context.params).id));
<<<<<<< Updated upstream
=======

>>>>>>> Stashed changes
    return new Response(null, { status: 204 });
  } catch (error) {
    return dbResponseError(error);
  }
}
