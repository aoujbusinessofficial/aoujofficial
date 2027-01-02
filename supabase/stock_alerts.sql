-- Table for Back-in-Stock ("Notify Me When Available") customer requests
CREATE TABLE IF NOT EXISTS public.stock_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  size TEXT,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.stock_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public insert for stock_alerts"
  ON public.stock_alerts
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow service_role read for stock_alerts"
  ON public.stock_alerts
  FOR SELECT
  USING (auth.role() = 'service_role');
