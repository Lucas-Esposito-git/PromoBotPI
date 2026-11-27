<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


## Convenções do PromoBot

- Mantenha páginas, layouts e rotas HTTP em `src/app`. Use `src/front` para UI e hooks, `src/lib` para contratos e lógica compartilhada, e `src/back` para integrações e persistência.
- Use TypeScript estrito e valide entradas HTTP e respostas externas antes de consumir seus campos. Escreva nomes no idioma já usado pelo módulo e comentários explicativos em português brasileiro.
- Mantenha credenciais no servidor. Use `server-only` em módulos com acesso a segredos e evite registrar erros que incluam URLs privadas ou cabeçalhos.
- Preserve rotas, formatos de resposta, estados da interface e preços na moeda de origem. Use cache, timeouts e paginação conforme a fonte.
- Antes de concluir, rode lint, geração de tipos do Next.js, TypeScript e build. Verifique os fluxos afetados com o mínimo de chamadas externas.
