# PromoBot PI

Projeto Integrador do SENAI FATESG para pesquisar e comparar ofertas de jogos digitais para PC. A página inicial agrega promoções, preços brasileiros e resgates grátis. A área administrativa salva ofertas da Steam em um banco PostgreSQL independente do catálogo ao vivo.

## Tecnologias

Next.js 16 com App Router e Turbopack, React 19, TypeScript, Tailwind CSS 4, Zod, ESLint e Supabase (PostgreSQL via PostgREST).

## Estrutura

| Caminho | Responsabilidade |
| --- | --- |
| `src/app` | Páginas, layout, estilos globais e rotas HTTP |
| `src/front` | Componentes, tela do catálogo, fontes e hooks |
| `src/lib` | Contratos e regras compartilhados e cliente do catálogo |
| `src/back/services` | Integrações externas, agregação e validação HTTP administrativa |
| `src/back/database`, `repositories`, `dtos` | Conexão, persistência e validação de ofertas |
| `public` | Recursos estáticos |

## Desenvolvimento local

Use Node.js 22 ou superior e npm. Na raiz do projeto, instale as dependências com `npm ci` e copie `.env.example` para `.env.local`. Substitua os valores fictícios pelas variáveis que sua instalação usa.

| Variável | Finalidade |
| --- | --- |
| `GG_DEALS_API_KEY` | Preços em BRL da GG.deals |
| `SUPABASE_URL` | URL HTTPS do projeto Supabase |
| `SUPABASE_SECRET_KEY` | Chave secreta de servidor do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Alternativa legada a `SUPABASE_SECRET_KEY` |
| `PROMOBOT_ADMIN_TOKEN` | Token Bearer das mutações, com pelo menos 32 caracteres |

As variáveis são privadas do servidor. Use um token administrativo independente da chave do Supabase. A persistência depende das tabelas `jogos`, `lojas` e `ofertas`, além da função `promobot_salvar_oferta`. O esquema SQL precisa ser provisionado no projeto Supabase antes de usar a administração. Este repositório não inclui a migração.

Execute `npm run dev` e acesse `http://localhost:3000`. A área administrativa fica em `/admin/promocoes`.

## Integrações

- **Steam** consulta a loja brasileira e valida moeda, preço promocional e valor em centavos.
- **GG.deals** recebe IDs Steam descobertos pela CheapShark e fornece preços regionais em BRL e o menor preço histórico quando disponível.
- **CheapShark** fornece ofertas internacionais em USD, lojas e a consulta legada de `/api/deals`. Valores em USD são exibidos na própria moeda.
- **GamerPower** fornece resgates grátis para PC, incluindo ofertas da Epic Games quando presentes na fonte.
- **Supabase** armazena as ofertas criadas pela administração. As leituras de `/api/promocoes` são públicas e as mutações exigem token.

O catálogo consulta os provedores pelo servidor via `/api/catalogo`. Na visão agregada, cada fonte tem cursor independente. Steam e GG.deals podem compartilhar o mesmo ID de jogo, caso em que a menor oferta em BRL ganha, com preferência pela Steam em caso de empate.

## Verificação, build e Vercel

```bash
npm run lint
npx next typegen
npx tsc --noEmit
npm run build
npm run start
```

O build baixa Anton, Geist e Geist Mono via `next/font`. Na Vercel, selecione o preset Next.js, configure as variáveis privadas nos ambientes adequados e use o comando de build padrão. Verifique `/api/health` após publicar.

O fluxo da equipe usa `main` para a versão estável, `develop` para integração e branches `feature/*` para tarefas. Envie alterações por pull request.
