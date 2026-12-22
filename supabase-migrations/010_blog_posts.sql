-- Public journal, The Daedalus Flight Envelope, edited from Mission Control.
-- Run in the Supabase SQL Editor.

BEGIN;

CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  excerpt text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS blog_posts_published_at_idx
  ON blog_posts (published_at DESC)
  WHERE status = 'published';

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can read published blog posts" ON blog_posts;
CREATE POLICY "Anyone can read published blog posts"
ON blog_posts
FOR SELECT
TO anon, authenticated
USING (status = 'published');

DROP POLICY IF EXISTS "Super admins can read all blog posts" ON blog_posts;
CREATE POLICY "Super admins can read all blog posts"
ON blog_posts
FOR SELECT
TO authenticated
USING (
  (auth.jwt() -> 'app_metadata' ->> 'is_super_admin')::boolean = true
);

DROP POLICY IF EXISTS "Super admins can insert blog posts" ON blog_posts;
CREATE POLICY "Super admins can insert blog posts"
ON blog_posts
FOR INSERT
TO authenticated
WITH CHECK (
  (auth.jwt() -> 'app_metadata' ->> 'is_super_admin')::boolean = true
);

DROP POLICY IF EXISTS "Super admins can update blog posts" ON blog_posts;
CREATE POLICY "Super admins can update blog posts"
ON blog_posts
FOR UPDATE
TO authenticated
USING (
  (auth.jwt() -> 'app_metadata' ->> 'is_super_admin')::boolean = true
)
WITH CHECK (
  (auth.jwt() -> 'app_metadata' ->> 'is_super_admin')::boolean = true
);

DROP POLICY IF EXISTS "Super admins can delete blog posts" ON blog_posts;
CREATE POLICY "Super admins can delete blog posts"
ON blog_posts
FOR DELETE
TO authenticated
USING (
  (auth.jwt() -> 'app_metadata' ->> 'is_super_admin')::boolean = true
);

CREATE OR REPLACE FUNCTION set_blog_posts_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_blog_posts_updated_at ON blog_posts;
CREATE TRIGGER trigger_blog_posts_updated_at
BEFORE UPDATE ON blog_posts
FOR EACH ROW
EXECUTE FUNCTION set_blog_posts_updated_at();

COMMIT;
