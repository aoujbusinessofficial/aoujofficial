-- Table for storing admin-managed section images
CREATE TABLE IF NOT EXISTS public.site_sections (
  section_key TEXT PRIMARY KEY,
  image_url TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.site_sections ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read section images for storefront rendering
CREATE POLICY "Public read access for site_sections"
  ON public.site_sections
  FOR SELECT
  USING (true);

-- Only service_role (admin API) can insert/update/delete
CREATE POLICY "Admin write access for site_sections"
  ON public.site_sections
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');
