-- Public read policies for published content (additive — existing owner policies stay)
CREATE POLICY "newsletters_select_published_public"
  ON public.newsletters FOR SELECT
  USING (status = 'published');

CREATE POLICY "articles_select_published_public"
  ON public.articles FOR SELECT
  USING (
    status = 'published'
    AND EXISTS (
      SELECT 1 FROM public.newsletters
      WHERE id = articles.newsletter_id AND status = 'published'
    )
  );

CREATE POLICY "article_images_select_published_public"
  ON public.article_images FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.articles a
      JOIN public.newsletters n ON n.id = a.newsletter_id
      WHERE a.id = article_images.article_id
      AND a.status = 'published' AND n.status = 'published'
    )
  );

-- Indexes for slug-based lookups
CREATE INDEX IF NOT EXISTS idx_newsletters_slug ON public.newsletters(slug);
CREATE INDEX IF NOT EXISTS idx_articles_newsletter_slug ON public.articles(newsletter_id, slug);

-- Make newsletter slugs globally unique for public URLs
ALTER TABLE public.newsletters DROP CONSTRAINT IF EXISTS newsletters_user_id_slug_key;
ALTER TABLE public.newsletters ADD CONSTRAINT newsletters_slug_unique UNIQUE (slug);
