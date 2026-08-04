# Heal+ Web

Aplicação web do Heal+ em React, TypeScript, Vite e Supabase. Este repositório contém somente o frontend e não inclui Python, modelos de rede neural, inferência ou backend próprio.

## Stack

- React 18, TypeScript, Vite e React Router
- Tailwind CSS e Lucide React
- React Hook Form e Zod
- Supabase Auth, Postgres e Storage
- Vitest, React Testing Library e Playwright

## Funcionalidades

- Landing page responsiva com temas claro e escuro
- Cadastro, login, recuperação de senha e Google OAuth
- Perfil profissional e rotas protegidas
- Dashboard, pacientes, avaliações e agenda
- Upload de imagens para o Supabase Storage
- Marcação manual de regiões de interesse (ROI)
- Relatórios e comparação de avaliações

## Configuração

1. Crie um projeto no Supabase.
2. Ative e-mail/senha e, se necessário, Google em Authentication.
3. Adicione `${ORIGIN}/auth/callback` às URLs de redirecionamento.
4. Copie `.env.example` para `.env.local`.
5. Preencha:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon
VITE_MAX_IMAGE_UPLOAD_MB=10
```

Use apenas a chave pública/anon no frontend. Nunca adicione `service_role` ou outros segredos ao repositório.

## Desenvolvimento

```bash
npm install
npm run dev
```

## Validação

```bash
npm run lint
npm run test
npm run build
```
