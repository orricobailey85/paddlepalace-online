
DO $$ BEGIN CREATE TYPE public.payout_onboarding_status AS ENUM ('not_started','pending','restricted','enabled'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.player_payout_accounts (
  player_id uuid PRIMARY KEY REFERENCES public.players(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  stripe_account_id text UNIQUE,
  onboarding_status public.payout_onboarding_status NOT NULL DEFAULT 'not_started',
  details_submitted boolean NOT NULL DEFAULT false,
  payouts_enabled boolean NOT NULL DEFAULT false,
  requirements_due text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.player_payout_accounts TO authenticated;
GRANT ALL ON public.player_payout_accounts TO service_role;
ALTER TABLE public.player_payout_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own payout account read" ON public.player_payout_accounts FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));

CREATE TABLE IF NOT EXISTS public.stripe_events (
  id text PRIMARY KEY,
  type text NOT NULL,
  account_id text,
  processed_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.stripe_events TO service_role;
GRANT SELECT ON public.stripe_events TO authenticated;
ALTER TABLE public.stripe_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin stripe events" ON public.stripe_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));

DROP TRIGGER IF EXISTS player_payout_accounts_updated ON public.player_payout_accounts;
CREATE TRIGGER player_payout_accounts_updated BEFORE UPDATE ON public.player_payout_accounts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
