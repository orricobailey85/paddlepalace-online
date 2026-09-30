
DO $$ BEGIN CREATE TYPE public.ledger_status AS ENUM ('pending','available','paid','reversed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.report_status AS ENUM ('open','reviewing','resolved','dismissed'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.wallet_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
  booking_id uuid REFERENCES public.bookings(id) ON DELETE SET NULL,
  amount integer NOT NULL,
  status public.ledger_status NOT NULL DEFAULT 'pending',
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (booking_id)
);
GRANT SELECT ON public.wallet_ledger TO authenticated;
GRANT ALL ON public.wallet_ledger TO service_role;
ALTER TABLE public.wallet_ledger ENABLE ROW LEVEL SECURITY;
CREATE POLICY "player reads own ledger" ON public.wallet_ledger FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.user_id = auth.uid()));
CREATE POLICY "admin ledger" ON public.wallet_ledger FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
GRANT UPDATE, INSERT ON public.wallet_ledger TO authenticated;

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  title text NOT NULL,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notifications_user_idx ON public.notifications(user_id, created_at DESC);
GRANT SELECT, UPDATE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own notifications read" ON public.notifications FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "own notifications update" ON public.notifications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.player_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id uuid NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
  reporter_id uuid NOT NULL,
  reason text NOT NULL,
  details text,
  status public.report_status NOT NULL DEFAULT 'open',
  admin_note text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.player_reports TO authenticated;
GRANT ALL ON public.player_reports TO service_role;
ALTER TABLE public.player_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reporter creates" ON public.player_reports FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = reporter_id AND status = 'open' AND char_length(reason) BETWEEN 3 AND 200 AND (details IS NULL OR char_length(details) <= 2000));
CREATE POLICY "reporter reads own" ON public.player_reports FOR SELECT TO authenticated USING (auth.uid() = reporter_id);
CREATE POLICY "admin reports" ON public.player_reports FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE IF NOT EXISTS public.audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid,
  action text NOT NULL,
  entity text NOT NULL,
  entity_id uuid,
  details jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.audit_events TO authenticated;
GRANT ALL ON public.audit_events TO service_role;
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin audit read" ON public.audit_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  topic text,
  message text NOT NULL,
  handled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.contact_messages TO anon, authenticated;
GRANT SELECT, UPDATE ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone sends contact" ON public.contact_messages FOR INSERT TO anon, authenticated
  WITH CHECK (handled = false AND char_length(name) BETWEEN 1 AND 100 AND char_length(email) BETWEEN 3 AND 255 AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND char_length(message) BETWEEN 1 AND 2000);
CREATE POLICY "admin contact" ON public.contact_messages FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- customers may cancel their own open bookings
CREATE POLICY "customer cancels own booking" ON public.bookings FOR UPDATE TO authenticated
  USING (auth.uid() = customer_id) WITH CHECK (auth.uid() = customer_id);

CREATE OR REPLACE FUNCTION public.enforce_booking_rules()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE owns_player BOOLEAN;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.proposed_rate < 150 OR NEW.proposed_rate > 2500 THEN RAISE EXCEPTION 'Offer must be between R150 and R2500'; END IF;
    NEW.rate := NEW.proposed_rate;
    NEW.status := 'pending';
    RETURN NEW;
  END IF;
  IF NOT public.has_role(auth.uid(),'admin') THEN
    SELECT EXISTS (SELECT 1 FROM public.players p WHERE p.id = OLD.player_id AND p.user_id = auth.uid()) INTO owns_player;
    NEW.player_id := OLD.player_id; NEW.customer_id := OLD.customer_id; NEW.area_id := OLD.area_id;
    NEW.court_id := OLD.court_id; NEW.play_date := OLD.play_date; NEW.hour := OLD.hour;
    NEW.proposed_rate := OLD.proposed_rate; NEW.rate := OLD.rate; NEW.message := OLD.message;
    IF NOT owns_player THEN
      IF OLD.customer_id = auth.uid() THEN
        IF OLD.status NOT IN ('pending','confirmed') OR NEW.status <> 'cancelled' THEN RAISE EXCEPTION 'You can only cancel an open booking'; END IF;
        RETURN NEW;
      END IF;
      RAISE EXCEPTION 'Only the booked player can respond to this offer';
    END IF;
    IF OLD.status = 'pending' AND NEW.status NOT IN ('confirmed','declined','pending') THEN RAISE EXCEPTION 'Pending offers may only be accepted or declined'; END IF;
    IF OLD.status = 'confirmed' AND NEW.status NOT IN ('completed','cancelled','confirmed') THEN RAISE EXCEPTION 'Confirmed games may only be completed or cancelled'; END IF;
    IF OLD.status IN ('completed','cancelled','declined') AND NEW.status IS DISTINCT FROM OLD.status THEN RAISE EXCEPTION 'This booking is closed'; END IF;
    IF NEW.status IN ('confirmed','declined') AND OLD.status IS DISTINCT FROM NEW.status THEN NEW.responded_at := now(); END IF;
    IF NEW.status = 'completed' AND OLD.status IS DISTINCT FROM 'completed' THEN NEW.completed_at := now(); END IF;
  END IF;
  RETURN NEW;
END; $function$;

CREATE OR REPLACE FUNCTION public.booking_side_effects()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE player_user uuid; player_name text;
BEGIN
  SELECT user_id, full_name INTO player_user, player_name FROM public.players WHERE id = NEW.player_id;
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.notifications(user_id,title,body,link) VALUES (player_user,'New booking request',
      'Someone wants to play on '||NEW.play_date||' at '||lpad(NEW.hour::text,2,'0')||':00 for R'||NEW.rate||'.','/rapid-earn/bookings');
    INSERT INTO public.audit_events(actor_id,action,entity,entity_id) VALUES (auth.uid(),'booking.created','booking',NEW.id);
    RETURN NEW;
  END IF;
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.audit_events(actor_id,action,entity,entity_id,details)
      VALUES (auth.uid(),'booking.'||NEW.status,'booking',NEW.id,jsonb_build_object('from',OLD.status));
    IF NEW.status = 'cancelled' AND auth.uid() = NEW.customer_id THEN
      INSERT INTO public.notifications(user_id,title,body,link) VALUES (player_user,'Booking cancelled','A customer cancelled the game on '||NEW.play_date||'.','/rapid-earn/bookings');
    ELSE
      INSERT INTO public.notifications(user_id,title,body,link) VALUES (NEW.customer_id,'Booking '||NEW.status,
        coalesce(player_name,'Your player')||' marked your game on '||NEW.play_date||' as '||NEW.status||'.','/rapid-earn/bookings');
    END IF;
    IF NEW.status = 'completed' THEN
      INSERT INTO public.wallet_ledger(player_id,booking_id,amount,status,description)
        VALUES (NEW.player_id,NEW.id,NEW.rate,'pending','Game on '||NEW.play_date)
        ON CONFLICT (booking_id) DO UPDATE SET status = 'pending', updated_at = now();
    ELSIF OLD.status = 'completed' THEN
      UPDATE public.wallet_ledger SET status = 'reversed', updated_at = now() WHERE booking_id = NEW.id;
    END IF;
  END IF;
  RETURN NEW;
END; $function$;

DROP TRIGGER IF EXISTS bookings_side_effects ON public.bookings;
CREATE TRIGGER bookings_side_effects AFTER INSERT OR UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.booking_side_effects();

CREATE OR REPLACE FUNCTION public.player_status_notify()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status AND NEW.status IN ('approved','rejected','under_review') THEN
    INSERT INTO public.notifications(user_id,title,body,link) VALUES (NEW.user_id,
      'Player profile '||replace(NEW.status::text,'_',' '),
      CASE NEW.status WHEN 'approved' THEN 'You are live in Browse Players and can now be booked.'
        WHEN 'rejected' THEN coalesce(NEW.admin_note,'Your profile was not approved. You can update it and resubmit.')
        ELSE 'Rapid Padel is reviewing your profile.' END, '/rapid-earn/create-profile');
    INSERT INTO public.audit_events(actor_id,action,entity,entity_id) VALUES (auth.uid(),'player.'||NEW.status,'player',NEW.id);
  END IF;
  RETURN NEW;
END; $function$;
DROP TRIGGER IF EXISTS players_status_notify ON public.players;
CREATE TRIGGER players_status_notify AFTER UPDATE ON public.players
  FOR EACH ROW EXECUTE FUNCTION public.player_status_notify();

CREATE OR REPLACE FUNCTION public.ledger_updated() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
DROP TRIGGER IF EXISTS wallet_ledger_updated ON public.wallet_ledger;
CREATE TRIGGER wallet_ledger_updated BEFORE UPDATE ON public.wallet_ledger FOR EACH ROW EXECUTE FUNCTION public.ledger_updated();
