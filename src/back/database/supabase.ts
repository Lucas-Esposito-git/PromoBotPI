import "server-only";

export class DatabaseError extends Error {
  constructor(
    message: string,
<<<<<<< Updated upstream
    public status: number,
=======
    public status: number
>>>>>>> Stashed changes
  ) {
    super(message);
  }
}
<<<<<<< Updated upstream
export async function supabaseRequest(
  path: string,
  options: RequestInit = {},
=======

export async function supabaseRequest(
  path: string,
  options: RequestInit = {}
>>>>>>> Stashed changes
): Promise<unknown> {
  const base = process.env.SUPABASE_URL?.trim();
  const key = (
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  )?.trim();
<<<<<<< Updated upstream
  if (!base || !key)
    throw new DatabaseError(
      "Configure SUPABASE_URL e SUPABASE_SECRET_KEY no servidor.",
      503,
    );
  let url: URL;
=======

  if (!base || !key) {
    throw new DatabaseError(
      "Configure SUPABASE_URL e SUPABASE_SECRET_KEY no servidor.",
      503
    );
  }

  let url: URL;

>>>>>>> Stashed changes
  try {
    url = new URL(base);
  } catch {
    throw new DatabaseError("SUPABASE_URL inválida.", 503);
  }
<<<<<<< Updated upstream
  if (
    url.protocol !== "https:" ||
    !url.hostname.endsWith(".supabase.co") ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !["", "/"].includes(url.pathname)
  ) {
    throw new DatabaseError(
      "Use a URL HTTPS do projeto Supabase (https://SEU-PROJETO.supabase.co).",
      503,
    );
  }
  const headers = new Headers(options.headers);
  headers.set("apikey", key);
  // A chave legada é um JWT. As chaves sb_secret usam somente o cabeçalho apikey.
  if (!key.startsWith("sb_secret_"))
    headers.set("Authorization", `Bearer ${key}`);
  headers.set("Content-Type", "application/json");
  let response: Response;
=======

  const isSupabaseProject =
    url.protocol === "https:" && url.hostname.endsWith(".supabase.co");
  const hasCredentials = url.username || url.password;
  const hasExtraUrlParts =
    url.search || url.hash || !["", "/"].includes(url.pathname);

  if (!isSupabaseProject || hasCredentials || hasExtraUrlParts) {
    throw new DatabaseError(
      "Use a URL HTTPS do projeto Supabase (https://SEU-PROJETO.supabase.co).",
      503
    );
  }

  const headers = new Headers(options.headers);
  headers.set("apikey", key);
  const usesLegacyJwt = !key.startsWith("sb_secret_");

  if (usesLegacyJwt) {
    headers.set("Authorization", `Bearer ${key}`);
  }

  headers.set("Content-Type", "application/json");
  let response: Response;

>>>>>>> Stashed changes
  try {
    response = await fetch(`${url.origin}/rest/v1/${path}`, {
      ...options,
      headers,
      cache: "no-store",
<<<<<<< Updated upstream
      redirect: "error",
=======
>>>>>>> Stashed changes
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    throw new DatabaseError("Não foi possível conectar ao Supabase.", 502);
  }
  if (!response.ok) {
    let code = "";
<<<<<<< Updated upstream
=======

>>>>>>> Stashed changes
    try {
      const body = await response.json();
      code = typeof body.code === "string" ? body.code : "";
    } catch {}
<<<<<<< Updated upstream
    if (["23514", "23502", "22P02", "22003"].includes(code))
      throw new DatabaseError(
        "Os dados violam uma regra do banco. Confira preços e campos obrigatórios.",
        400,
      );
    if (code === "23505") throw new DatabaseError("O registro já existe.", 409);
    if (["42P01", "42883", "PGRST202", "PGRST205"].includes(code))
      throw new DatabaseError(
        "Execute a migração SQL do PromoBot no Supabase.",
        503,
      );
    throw new DatabaseError(
      "A consulta ao Supabase falhou. Confira a configuração do servidor.",
      502,
    );
  }
  if (response.status === 204) return null;
=======
    if (["23514", "23502", "22P02", "22003"].includes(code)) {
      throw new DatabaseError(
        "Os dados violam uma regra do banco. Confira preços e campos obrigatórios.",
        400
      );
    }
    if (code === "23505") {
      throw new DatabaseError("O registro já existe.", 409);
    }
    if (["42P01", "42883", "PGRST202", "PGRST205"].includes(code)) {
      throw new DatabaseError(
        "Execute a migração SQL do PromoBot no Supabase.",
        503
      );
    }

    throw new DatabaseError(
      "A consulta ao Supabase falhou. Confira a configuração do servidor.",
      502
    );
  }
  if (response.status === 204) {
    return null;
  }

>>>>>>> Stashed changes
  return response.json();
}
