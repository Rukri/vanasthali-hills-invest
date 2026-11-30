CREATE TABLE public.lead_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (char_length(btrim(full_name)) BETWEEN 1 AND 100),
  phone text NOT NULL CHECK (char_length(phone) BETWEEN 8 AND 20),
  email text,
  inquiry_type text NOT NULL CHECK (inquiry_type IN ('buy', 'sell', 'general')),
  plot_size_sq_yards integer CHECK (plot_size_sq_yards IS NULL OR plot_size_sq_yards BETWEEN 1 AND 100000),
  preferred_visit_date date,
  monthly_updates_opt_in boolean NOT NULL DEFAULT false,
  monthly_updates_consent_at timestamptz,
  festival_greetings_opt_in boolean NOT NULL DEFAULT false,
  festival_greetings_consent_at timestamptz,
  consent_version text,
  source text NOT NULL DEFAULT 'website',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT lead_submissions_email_length CHECK (email IS NULL OR char_length(email) <= 254),
  CONSTRAINT lead_submissions_monthly_consent_pair CHECK (monthly_updates_opt_in = (monthly_updates_consent_at IS NOT NULL)),
  CONSTRAINT lead_submissions_festival_consent_pair CHECK (festival_greetings_opt_in = (festival_greetings_consent_at IS NOT NULL))
);
GRANT ALL ON public.lead_submissions TO service_role;
ALTER TABLE public.lead_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Server manages lead submissions" ON public.lead_submissions FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE INDEX lead_submissions_created_at_idx ON public.lead_submissions (created_at DESC);