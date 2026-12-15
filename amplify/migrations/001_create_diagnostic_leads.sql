CREATE TABLE IF NOT EXISTS public.diagnostic_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company text NOT NULL,
  email text NOT NULL,
  plan text NOT NULL,
  process_description text NOT NULL,
  estimated_monthly_savings_eur integer,
  status text NOT NULL DEFAULT 'NUEVO' CHECK (status IN ('NUEVO', 'CONTACTADO', 'CERRADO')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.diagnostic_leads ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.diagnostic_leads TO anon, authenticated;

DROP POLICY IF EXISTS "diagnostic_leads_public_demo" ON public.diagnostic_leads;
CREATE POLICY "diagnostic_leads_public_demo"
  ON public.diagnostic_leads
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

INSERT INTO public.diagnostic_leads (company, email, plan, process_description, estimated_monthly_savings_eur, status)
SELECT 'Logística Centro S.L.', 'direccion@logisticacentro.es', 'Implementación Core (2.900 €)', 'Triaje de pedidos y conciliación de albaranes en ERP', 1891, 'NUEVO'
WHERE NOT EXISTS (SELECT 1 FROM public.diagnostic_leads);

NOTIFY pgrst, 'reload schema';
