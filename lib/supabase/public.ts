import { createServerClient } from '@supabase/ssr'

/**
 * Unauthenticated Supabase client for public pages.
 * Queries as the anon role — only sees rows allowed by public RLS policies.
 */
export function createPublicClient() {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => [],
        setAll: () => {},
      },
    },
  )
}
