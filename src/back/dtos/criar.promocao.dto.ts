import { z } from "zod";
<<<<<<< Updated upstream
=======

>>>>>>> Stashed changes
export const PrecoSchema = z
  .number()
  .finite()
  .min(0)
  .max(9999999999.99)
  .refine(
    (value) => Math.abs(value * 100 - Math.round(value * 100)) < 0.0001,
<<<<<<< Updated upstream
    "Use até duas casas decimais.",
  );
=======
    "Use até duas casas decimais."
  );

>>>>>>> Stashed changes
export const UrlOfertaSchema = z
  .string()
  .url()
  .max(2048)
  .refine(
    (value) => ["https:", "http:"].includes(new URL(value).protocol),
<<<<<<< Updated upstream
    "URL HTTP/HTTPS obrigatória.",
  );
=======
    "URL HTTP/HTTPS obrigatória."
  );

>>>>>>> Stashed changes
export const CriarPromocaoSchema = z
  .object({
    chaveExterna: z.string().trim().min(1).max(150),
    titulo: z.string().trim().min(1).max(250),
    loja: z
      .object({
        nome: z.string().trim().min(1).max(100),
        tipo: z.enum(["loja", "agregador"]).default("loja"),
      })
      .strict(),
    fonte: z.enum(["steam", "ggdeals", "cheapshark", "gamerpower"]),
    moeda: z.enum(["BRL", "USD"]),
    precoPromocional: PrecoSchema,
    precoNormal: PrecoSchema.nullable(),
    url: UrlOfertaSchema,
  })
  .strict()
  .refine(
    (value) =>
      value.precoNormal === null || value.precoNormal >= value.precoPromocional,
<<<<<<< Updated upstream
    "Preço normal não pode ser menor que o promocional.",
  );
=======
    "Preço normal não pode ser menor que o promocional."
  );

>>>>>>> Stashed changes
export type CriarPromocaoDTO = z.infer<typeof CriarPromocaoSchema>;
