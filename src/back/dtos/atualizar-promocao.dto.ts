import { z } from "zod";
import { PrecoSchema, UrlOfertaSchema } from "./criar.promocao.dto";
<<<<<<< Updated upstream
=======

>>>>>>> Stashed changes
export const AtualizarPromocaoSchema = z
  .object({
    precoPromocional: PrecoSchema.optional(),
    precoNormal: PrecoSchema.nullable().optional(),
    url: UrlOfertaSchema.optional(),
  })
  .strict()
  .refine(
    (value) => Object.keys(value).length > 0,
<<<<<<< Updated upstream
    "Informe ao menos um campo.",
=======
    "Informe ao menos um campo."
>>>>>>> Stashed changes
  )
  .refine(
    (value) =>
      value.precoNormal == null ||
      value.precoPromocional === undefined ||
      value.precoNormal >= value.precoPromocional,
<<<<<<< Updated upstream
    "Preços incompatíveis.",
  );
=======
    "Preços incompatíveis."
  );

>>>>>>> Stashed changes
export type AtualizarPromocaoDto = z.infer<typeof AtualizarPromocaoSchema>;
