-- ==============================================================================
-- AOUJ LUXURY FASHION - FULL STRICT ROW LEVEL SECURITY (RLS)
-- Run this in Supabase SQL Editor AFTER deploying the server API update.
--
-- Security Model:
--   * Public (anon) can ONLY READ catalog items (categories, products,
--     product_images, product_reviews).
--   * All writes, orders, customer profiles, measurements, promo codes,
--     contact inquiries, and admin operations are routed through Next.js
--     Server API routes using SUPABASE_SERVICE_ROLE_KEY.
--   * Zero public access to sensitive tables (profiles, orders, etc.).
-- ==============================================================================

-- 1. Enable RLS on all tables
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_inquiries ENABLE ROW LEVEL SECURITY;

-- 2. Drop all legacy permissive policies
DROP POLICY IF EXISTS "Allow public read categories" ON public.categories;
DROP POLICY IF EXISTS "Allow manage categories" ON public.categories;

DROP POLICY IF EXISTS "Allow admin full access to products" ON public.products;
DROP POLICY IF EXISTS "Allow public read products" ON public.products;
DROP POLICY IF EXISTS "Allow manage products" ON public.products;

DROP POLICY IF EXISTS "Allow admin full access to product_images" ON public.product_images;
DROP POLICY IF EXISTS "Allow public read product_images" ON public.product_images;
DROP POLICY IF EXISTS "Allow manage product_images" ON public.product_images;

DROP POLICY IF EXISTS "Allow public read product_reviews" ON public.product_reviews;
DROP POLICY IF EXISTS "Allow public insert product_reviews" ON public.product_reviews;
DROP POLICY IF EXISTS "Allow public update product_reviews" ON public.product_reviews;

DROP POLICY IF EXISTS "Allow admin full access to promo_codes" ON public.promo_codes;
DROP POLICY IF EXISTS "Allow manage promo_codes" ON public.promo_codes;

DROP POLICY IF EXISTS "Allow admin full access to profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow manage profiles" ON public.profiles;

DROP POLICY IF EXISTS "Allow admin full access to user_measurements" ON public.user_measurements;
DROP POLICY IF EXISTS "Allow manage user_measurements" ON public.user_measurements;

DROP POLICY IF EXISTS "Allow admin full access to orders" ON public.orders;
DROP POLICY IF EXISTS "Allow manage orders" ON public.orders;

DROP POLICY IF EXISTS "Allow admin full access to order_items" ON public.order_items;
DROP POLICY IF EXISTS "Allow manage order_items" ON public.order_items;

DROP POLICY IF EXISTS "Allow public insert on contact_inquiries" ON public.contact_inquiries;
DROP POLICY IF EXISTS "Allow read on contact_inquiries" ON public.contact_inquiries;
DROP POLICY IF EXISTS "Allow update on contact_inquiries" ON public.contact_inquiries;

-- 3. Strict Read-Only Policies for Public Storefront Catalog
CREATE POLICY "Public read categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read products"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read product_images"
  ON public.product_images FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public read product_reviews"
  ON public.product_reviews FOR SELECT
  TO anon, authenticated
  USING (true);

-- 4. Lock down optional password_resets table if present
DO $$
BEGIN
  ALTER TABLE public.password_resets ENABLE ROW LEVEL SECURITY;
EXCEPTION
  WHEN undefined_table THEN NULL;
END $$;

-- Done! Sensitive tables (profiles, user_measurements, orders, order_items,
-- promo_codes, contact_inquiries) now have RLS enabled with ZERO public policies,
-- meaning only your Next.js Server API (service_role) can access them.
