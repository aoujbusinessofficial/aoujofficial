-- Add is_hidden column to products table for Admin-only visibility control
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS is_hidden BOOLEAN NOT NULL DEFAULT FALSE;
