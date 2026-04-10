# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server (Next.js 16)
npm run build        # Production build
npm run start        # Production server
npm run lint         # ESLint (uses Next.js built-in config, no .eslintrc)
npx tsc --noEmit     # Type check (no test framework configured)
```

## Architecture

**Stack:** Next.js 16 App Router, React 19, Supabase (auth + PostgreSQL), Vercel AI SDK with OpenAI GPT-4o-mini, Vercel Blob (image storage), shadcn/ui (New York style), Tailwind CSS 4, Zod

**What it does:** Newsletter/article CMS with AI-powered content improvement, SEO generation, article summarization, and image alt-text generation. Users create newsletters containing articles, each with rich text content and image galleries. Published content is publicly accessible via slug-based URLs.

### Key directories

- `app/dashboard/` — Protected pages (newsletter/article CRUD, settings)
- `app/auth/` — Login, signup, OAuth callback
- `app/[newsletterSlug]/` — Public newsletter and article pages
- `app/api/ai/` — AI endpoints (improve, seo, summary, alt-text)
- `app/api/upload/` — Vercel Blob image upload
- `components/newsletter/` — Newsletter/article action components (publish, delete buttons)
- `components/editor/` — Rich text editor, image gallery
- `components/ui/` — shadcn/ui components (do not manually edit)
- `lib/supabase/` — Supabase client factories (server, client, middleware, public)
- `lib/types.ts` — Core TypeScript interfaces (Profile, Newsletter, Article, ArticleImage, SEOMetadata, AISummary)
- `scripts/` — SQL migration files for Supabase schema

### Middleware

Next.js middleware lives in `proxy.ts` (not the standard `middleware.ts`). It calls `lib/supabase/middleware.ts` which refreshes auth sessions and protects `/dashboard/*`, `/api/ai/*`, and `/api/upload/*` routes — unauthenticated requests redirect to `/auth/login`.

### Supabase client pattern

- **Server components/API routes:** `import { createClient } from '@/lib/supabase/server'` — always `await createClient()` per-request, never store globally (required for Fluid compute)
- **Client components:** `import { createClient } from '@/lib/supabase/client'` — browser client via `createBrowserClient`
- All data access goes through RLS policies. Tables: `profiles`, `newsletters`, `articles`, `article_images`

### AI endpoints

All use Vercel AI SDK (`ai` package) with `generateText()` and Zod-structured output. Model: `gpt-4o-mini` via `@ai-sdk/openai`. Located in `app/api/ai/{improve,seo,summary,alt-text}/route.ts`.

## Environment Variables

Required in `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon/public key
- `BLOB_READ_WRITE_TOKEN` — Vercel Blob storage token
- `OPENAI_API_KEY` — For AI features (Vercel AI SDK reads this automatically)

## Path alias

`@/*` maps to the project root (configured in `tsconfig.json`). Always use `@/` imports.
