CREATE TYPE public.preferred_position AS ENUM ('Left','Right','Either');
CREATE TYPE public.verification_status AS ENUM ('unverified','pending','verified','rejected');
ALTER TYPE public.booking_status ADD VALUE IF NOT EXISTS 'declined';

CREATE TABLE public.cities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  province_id UUID NOT NULL REFERENCES public.provinces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  UNIQUE (province_id, name)
);
GRANT SELECT ON public.cities TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.cities TO authenticated;
GRANT ALL ON public.cities TO service_role;
ALTER TABLE public.cities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cities public read" ON public.cities FOR SELECT USING (true);
CREATE POLICY "cities admin write" ON public.cities FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.courts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  province_id UUID NOT NULL REFERENCES public.provinces(id) ON DELETE CASCADE,
  city_id UUID NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  address TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  UNIQUE (city_id, name)
);
GRANT SELECT ON public.courts TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.courts TO authenticated;
GRANT ALL ON public.courts TO service_role;
ALTER TABLE public.courts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "courts public read" ON public.courts FOR SELECT USING (true);
CREATE POLICY "courts admin write" ON public.courts FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

ALTER TABLE public.players
  ADD COLUMN first_name TEXT,
  ADD COLUMN surname TEXT,
  ADD COLUMN date_of_birth DATE,
  ADD COLUMN mobile_number TEXT,
  ADD COLUMN contact_email TEXT,
  ADD COLUMN city_id UUID REFERENCES public.cities(id) ON DELETE SET NULL,
  ADD COLUMN preferred_position public.preferred_position NOT NULL DEFAULT 'Either',
  ADD COLUMN experience_years SMALLINT NOT NULL DEFAULT 0,
  ADD COLUMN starting_offer INT NOT NULL DEFAULT 150,
  ADD COLUMN games_played INT NOT NULL DEFAULT 0,
  ADD COLUMN verification_status public.verification_status NOT NULL DEFAULT 'unverified';

ALTER TABLE public.players
  ADD CONSTRAINT players_first_name_length CHECK (first_name IS NULL OR char_length(first_name) BETWEEN 1 AND 60),
  ADD CONSTRAINT players_surname_length CHECK (surname IS NULL OR char_length(surname) BETWEEN 1 AND 60),
  ADD CONSTRAINT players_mobile_format CHECK (mobile_number IS NULL OR mobile_number ~ '^\\+?[0-9 ]{9,16}$'),
  ADD CONSTRAINT players_contact_email_length CHECK (contact_email IS NULL OR char_length(contact_email) <= 254),
  ADD CONSTRAINT players_experience_years_range CHECK (experience_years BETWEEN 0 AND 80),
  ADD CONSTRAINT players_starting_offer_range CHECK (starting_offer BETWEEN 150 AND 2500),
  ADD CONSTRAINT players_games_played_valid CHECK (games_played >= games_completed AND games_played >= 0);

CREATE TABLE public.player_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID NOT NULL UNIQUE REFERENCES public.players(id) ON DELETE CASCADE,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  id_number_last4 TEXT NOT NULL CHECK (id_number_last4 ~ '^[0-9]{4}$'),
  id_number_hash TEXT NOT NULL,
  id_status public.verification_status NOT NULL DEFAULT 'pending',
  mobile_status public.verification_status NOT NULL DEFAULT 'pending',
  email_status public.verification_status NOT NULL DEFAULT 'pending',
  photo_status public.verification_status NOT NULL DEFAULT 'pending',
  consent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  verified_at TIMESTAMPTZ,
  reviewed_by UUID,
  review_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.player_verifications TO authenticated;
GRANT ALL ON public.player_verifications TO service_role;
ALTER TABLE public.player_verifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own verification read" ON public.player_verifications FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "own verification insert" ON public.player_verifications FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own pending verification update" ON public.player_verifications FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id AND id_status = 'pending' AND mobile_status = 'pending' AND photo_status = 'pending');
CREATE POLICY "admin verification manage" ON public.player_verifications FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER player_verifications_updated BEFORE UPDATE ON public.player_verifications FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.player_courts (
  player_id UUID NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
  court_id UUID NOT NULL REFERENCES public.courts(id) ON DELETE CASCADE,
  PRIMARY KEY (player_id, court_id)
);
GRANT SELECT ON public.player_courts TO anon;
GRANT SELECT, INSERT, DELETE ON public.player_courts TO authenticated;
GRANT ALL ON public.player_courts TO service_role;
ALTER TABLE public.player_courts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "approved player courts public read" ON public.player_courts FOR SELECT USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.status = 'approved'));
CREATE POLICY "own player courts read" ON public.player_courts FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND (p.user_id = auth.uid() OR public.has_role(auth.uid(),'admin'))));
CREATE POLICY "own player courts write" ON public.player_courts FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND (p.user_id = auth.uid() OR public.has_role(auth.uid(),'admin')))) WITH CHECK (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND (p.user_id = auth.uid() OR public.has_role(auth.uid(),'admin'))));

ALTER TABLE public.bookings
  ADD COLUMN court_id UUID REFERENCES public.courts(id) ON DELETE SET NULL,
  ADD COLUMN proposed_rate INT,
  ADD COLUMN responded_at TIMESTAMPTZ,
  ADD COLUMN completed_at TIMESTAMPTZ;
UPDATE public.bookings SET proposed_rate = rate WHERE proposed_rate IS NULL;
ALTER TABLE public.bookings ALTER COLUMN proposed_rate SET NOT NULL;
ALTER TABLE public.bookings ADD CONSTRAINT bookings_proposed_rate_range CHECK (proposed_rate BETWEEN 150 AND 2500);

CREATE OR REPLACE FUNCTION public.player_experience_level(_games_completed INT)
RETURNS TEXT LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE
    WHEN _games_completed >= 100 THEN 'Elite'
    WHEN _games_completed >= 50 THEN 'Expert'
    WHEN _games_completed >= 25 THEN 'Established'
    WHEN _games_completed >= 10 THEN 'Active'
    WHEN _games_completed >= 5 THEN 'Rising'
    ELSE 'New'
  END;
$$;
GRANT EXECUTE ON FUNCTION public.player_experience_level(INT) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.player_marketplace_rating(_player_id UUID)
RETURNS NUMERIC LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  WITH stats AS (
    SELECT p.games_completed,
           COALESCE(AVG(r.rating), 0) AS review_average,
           COUNT(r.id) AS review_count
    FROM public.players p
    LEFT JOIN public.reviews r ON r.player_id = p.id
    WHERE p.id = _player_id
    GROUP BY p.id, p.games_completed
  )
  SELECT ROUND(LEAST(5::numeric,
    CASE WHEN review_count = 0
      THEN LEAST(5::numeric, 1 + (games_completed::numeric / 10))
      ELSE (review_average * 0.8) + (LEAST(5::numeric, 1 + (games_completed::numeric / 10)) * 0.2)
    END
  ), 1) FROM stats;
$$;
GRANT EXECUTE ON FUNCTION public.player_marketplace_rating(UUID) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.enforce_booking_rules() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE owns_player BOOLEAN;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.proposed_rate < 150 OR NEW.proposed_rate > 2500 THEN RAISE EXCEPTION 'Offer must be between R150 and R2500'; END IF;
    NEW.rate := NEW.proposed_rate;
    NEW.status := 'pending';
    RETURN NEW;
  END IF;
  SELECT EXISTS (SELECT 1 FROM public.players p WHERE p.id = NEW.player_id AND p.user_id = auth.uid()) INTO owns_player;
  IF NOT public.has_role(auth.uid(),'admin') AND owns_player THEN
    IF OLD.status = 'pending' AND NEW.status NOT IN ('confirmed','declined') THEN RAISE EXCEPTION 'Pending offers may only be accepted or declined'; END IF;
    IF OLD.status = 'confirmed' AND NEW.status NOT IN ('completed','cancelled') THEN RAISE EXCEPTION 'Confirmed games may only be completed or cancelled'; END IF;
    IF NEW.status IN ('confirmed','declined') AND OLD.status IS DISTINCT FROM NEW.status THEN NEW.responded_at := now(); END IF;
    IF NEW.status = 'completed' AND OLD.status IS DISTINCT FROM 'completed' THEN NEW.completed_at := now(); END IF;
  END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER bookings_rules BEFORE INSERT OR UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.enforce_booking_rules();

CREATE OR REPLACE FUNCTION public.sync_games_completed() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'completed' AND OLD.status IS DISTINCT FROM 'completed' THEN
    UPDATE public.players SET games_completed = games_completed + 1, games_played = games_played + 1 WHERE id = NEW.player_id;
  ELSIF OLD.status = 'completed' AND NEW.status IS DISTINCT FROM 'completed' THEN
    UPDATE public.players SET games_completed = GREATEST(0, games_completed - 1), games_played = GREATEST(0, games_played - 1) WHERE id = NEW.player_id;
  END IF;
  RETURN NEW;
END; $$;

CREATE OR REPLACE FUNCTION public.sync_player_verification() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE next_status public.verification_status;
BEGIN
  next_status := CASE
    WHEN NEW.id_status = 'rejected' OR NEW.mobile_status = 'rejected' OR NEW.email_status = 'rejected' OR NEW.photo_status = 'rejected' THEN 'rejected'::public.verification_status
    WHEN NEW.id_status = 'verified' AND NEW.mobile_status = 'verified' AND NEW.email_status = 'verified' AND NEW.photo_status = 'verified' THEN 'verified'::public.verification_status
    ELSE 'pending'::public.verification_status
  END;
  UPDATE public.players SET verification_status = next_status WHERE id = NEW.player_id;
  RETURN NEW;
END; $$;
CREATE TRIGGER player_verification_status AFTER INSERT OR UPDATE ON public.player_verifications FOR EACH ROW EXECUTE FUNCTION public.sync_player_verification();

REVOKE ALL ON FUNCTION public.enforce_booking_rules() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.sync_player_verification() FROM PUBLIC, anon, authenticated;

INSERT INTO public.cities (province_id, name, sort_order)
SELECT p.id, x.name, x.ord FROM public.provinces p JOIN (VALUES
 ('Gauteng','Johannesburg',1),('Gauteng','Pretoria',2),('Gauteng','Ekurhuleni',3),('Gauteng','Midrand',4),
 ('Western Cape','Cape Town',1),('Western Cape','Stellenbosch',2),('Western Cape','Paarl',3),
 ('KwaZulu-Natal','Durban',1),('KwaZulu-Natal','Umhlanga',2),('KwaZulu-Natal','Pietermaritzburg',3),
 ('Eastern Cape','Gqeberha',1),('Eastern Cape','East London',2),
 ('Free State','Bloemfontein',1),('Limpopo','Polokwane',1),('Mpumalanga','Mbombela',1),
 ('North West','Rustenburg',1),('North West','Potchefstroom',2),('Northern Cape','Kimberley',1)
) AS x(province,name,ord) ON p.name=x.province
ON CONFLICT (province_id,name) DO NOTHING;

INSERT INTO public.courts (province_id, city_id, name, sort_order)
SELECT p.id, c.id, x.court, x.ord FROM public.provinces p
JOIN public.cities c ON c.province_id=p.id
JOIN (VALUES
 ('Gauteng','Johannesburg','Wanderers Padel',1),('Gauteng','Johannesburg','Houghton Padel',2),('Gauteng','Johannesburg','Bryanston Padel',3),
 ('Gauteng','Pretoria','Menlyn Padel',1),('Gauteng','Pretoria','Hazelwood Padel',2),('Gauteng','Ekurhuleni','East Rand Padel',1),('Gauteng','Midrand','Waterfall Padel',1),
 ('Western Cape','Cape Town','V&A Waterfront Padel',1),('Western Cape','Cape Town','Century City Padel',2),('Western Cape','Cape Town','Claremont Padel',3),
 ('Western Cape','Stellenbosch','Stellenbosch Padel',1),('Western Cape','Paarl','Paarl Padel',1),
 ('KwaZulu-Natal','Durban','Durban North Padel',1),('KwaZulu-Natal','Umhlanga','Umhlanga Padel',1),('KwaZulu-Natal','Pietermaritzburg','Midlands Padel',1),
 ('Eastern Cape','Gqeberha','Gqeberha Padel',1),('Eastern Cape','East London','East London Padel',1),('Free State','Bloemfontein','Bloemfontein Padel',1),
 ('Limpopo','Polokwane','Polokwane Padel',1),('Mpumalanga','Mbombela','Lowveld Padel',1),('North West','Rustenburg','Rustenburg Padel',1),
 ('North West','Potchefstroom','Potchefstroom Padel',1),('Northern Cape','Kimberley','Kimberley Padel',1)
) AS x(province,city,court,ord) ON p.name=x.province AND c.name=x.city
ON CONFLICT (city_id,name) DO NOTHING;

INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role FROM auth.users WHERE lower(email) = 'orricobailey85@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;