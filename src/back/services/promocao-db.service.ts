import "server-only";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { DatabaseError } from "../database/supabase";

const MAX_BODY_BYTES = 1_500_000;

export const IdSchema = z.uuid();

export function requireAdmin(request: Request) {
  const token = process.env.PROMOBOT_ADMIN_TOKEN;

  if (!token || token.length < 32) {
    throw new DatabaseError(
      "Configure PROMOBOT_ADMIN_TOKEN com ao menos 32 caracteres no servidor.",
      503
    );
  }

  const authorization = request.headers.get("Authorization");
  const suppliedToken = authorization?.match(/^Bearer (.+)$/i)?.[1] ?? "";
  const expected = Buffer.from(token);
  const actual = Buffer.from(suppliedToken);

  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    throw new DatabaseError("Token administrativo inválido.", 401);
  }
}

export async function bodyJson(request: Request): Promise<unknown> {
  const tooLarge = () =>
    new DatabaseError("Corpo da requisição muito grande.", 413);

  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
    throw tooLarge();
  }

  const reader = request.body?.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";

  try {
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        size += value.byteLength;

        if (size > MAX_BODY_BYTES) {
          void reader.cancel().catch(() => undefined);
          throw tooLarge();
        }

        text += decoder.decode(value, { stream: true });
      }

      text += decoder.decode();
    }

    return JSON.parse(text);
  } catch (error) {
    if (error instanceof DatabaseError) {
      throw error;
    }

    throw new DatabaseError("JSON inválido.", 400);
  } finally {
    reader?.releaseLock();
  }
}

export function dbResponseError(error: unknown): Response {
  if (error instanceof z.ZodError) {
    const detalhes = error.issues.map((issue) => ({
      campo: issue.path.join("."),
      mensagem: issue.message,
    }));

    return Response.json(
      {
        error: "Dados inválidos.",
        detalhes,
      },
      { status: 400 }
    );
  }
  if (error instanceof DatabaseError) {
    return Response.json({ error: error.message }, { status: error.status });
  }

  return Response.json(
    { error: "Não foi possível concluir a operação." },
    { status: 500 }
  );
}
