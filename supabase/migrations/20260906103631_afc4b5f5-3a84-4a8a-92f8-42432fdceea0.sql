
-- ENUMS
CREATE TYPE public.app_role AS ENUM ('admin','moderator','user');
CREATE TYPE public.player_status AS ENUM ('draft','submitted','under_review','approved','rejected');
CREATE TYPE public.skill_level AS ENUM ('Beginner','Intermediate','Advanced');
CREATE TYPE public.playing_style AS ENUM ('Social / Fun','Defensive Wall','Tactical','Aggressive','All-Rounder');
CREATE TYPE public.booking_status AS ENUM ('pending','confirmed','completed','cancelled');

-- UPDATED AT HELPER
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- PROFILES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE TRIGGER profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ROLES
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated, anon;

-- PROVINCES / AREAS
CREATE TABLE public.provinces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  sort_order INT NOT NULL DEFAULT 0
);
CREATE TABLE public.areas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  province_id UUID NOT NULL REFERENCES public.provinces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  UNIQUE (province_id, name)
);
GRANT SELECT ON public.provinces, public.areas TO anon, authenticated;
GRANT ALL ON public.provinces, public.areas TO service_role;
ALTER TABLE public.provinces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.areas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "provinces public read" ON public.provinces FOR SELECT USING (true);
CREATE POLICY "areas public read" ON public.areas FOR SELECT USING (true);
CREATE POLICY "provinces admin write" ON public.provinces FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "areas admin write" ON public.areas FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
GRANT INSERT, UPDATE, DELETE ON public.provinces, public.areas TO authenticated;

-- PLAYERS
CREATE TABLE public.players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  photo_url TEXT,
  province_id UUID REFERENCES public.provinces(id) ON DELETE SET NULL,
  skill_level public.skill_level NOT NULL DEFAULT 'Beginner',
  playing_style public.playing_style NOT NULL DEFAULT 'Social / Fun',
  bio TEXT,
  rate INT NOT NULL DEFAULT 150,
  games_completed INT NOT NULL DEFAULT 0,
  status public.player_status NOT NULL DEFAULT 'draft',
  admin_note TEXT,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.players TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.players TO authenticated;
GRANT ALL ON public.players TO service_role;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
CREATE POLICY "approved players public" ON public.players FOR SELECT USING (status = 'approved');
CREATE POLICY "own player read" ON public.players FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "own player insert" ON public.players FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own player update" ON public.players FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "admin player update" ON public.players FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER players_updated BEFORE UPDATE ON public.players FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- SERVER-SIDE BUSINESS RULES ON PLAYERS
CREATE OR REPLACE FUNCTION public.enforce_player_rules() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE is_admin BOOLEAN;
BEGIN
  is_admin := public.has_role(auth.uid(),'admin');
  IF TG_OP = 'INSERT' THEN
    NEW.rate := 150;
    NEW.games_completed := 0;
    IF NOT is_admin THEN NEW.status := COALESCE(NULLIF(NEW.status,'approved'),'draft'); END IF;
    IF NEW.status NOT IN ('draft','submitted') AND NOT is_admin THEN NEW.status := 'draft'; END IF;
    RETURN NEW;
  END IF;
  IF NOT is_admin THEN
    NEW.games_completed := OLD.games_completed;
    IF OLD.games_completed < 5 THEN NEW.rate := 150; END IF;
    IF NEW.status NOT IN ('draft','submitted') THEN NEW.status := OLD.status; END IF;
    IF OLD.status IN ('under_review','approved','rejected') AND NEW.status = 'submitted' THEN NEW.status := OLD.status; END IF;
  END IF;
  IF NEW.rate < 150 THEN NEW.rate := 150; END IF;
  IF NEW.rate > 2500 THEN NEW.rate := 2500; END IF;
  IF NEW.status = 'submitted' AND OLD.status IS DISTINCT FROM 'submitted' THEN NEW.submitted_at := now(); END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER players_rules BEFORE INSERT OR UPDATE ON public.players FOR EACH ROW EXECUTE FUNCTION public.enforce_player_rules();

-- PLAYER AREAS
CREATE TABLE public.player_areas (
  player_id UUID NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
  area_id UUID NOT NULL REFERENCES public.areas(id) ON DELETE CASCADE,
  PRIMARY KEY (player_id, area_id)
);
GRANT SELECT ON public.player_areas TO anon;
GRANT SELECT, INSERT, DELETE ON public.player_areas TO authenticated;
GRANT ALL ON public.player_areas TO service_role;
ALTER TABLE public.player_areas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "player areas public read" ON public.player_areas FOR SELECT USING (true);
CREATE POLICY "own player areas write" ON public.player_areas FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND (p.user_id = auth.uid() OR public.has_role(auth.uid(),'admin'))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND (p.user_id = auth.uid() OR public.has_role(auth.uid(),'admin'))));
GRANT UPDATE ON public.player_areas TO authenticated;

-- AVAILABILITY (weekday 0=Sunday..6=Saturday, hour 0-23)
CREATE TABLE public.player_availability (
  player_id UUID NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
  weekday SMALLINT NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  hour SMALLINT NOT NULL CHECK (hour BETWEEN 0 AND 23),
  PRIMARY KEY (player_id, weekday, hour)
);
GRANT SELECT ON public.player_availability TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.player_availability TO authenticated;
GRANT ALL ON public.player_availability TO service_role;
ALTER TABLE public.player_availability ENABLE ROW LEVEL SECURITY;
CREATE POLICY "availability public read" ON public.player_availability FOR SELECT USING (true);
CREATE POLICY "own availability write" ON public.player_availability FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND (p.user_id = auth.uid() OR public.has_role(auth.uid(),'admin'))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND (p.user_id = auth.uid() OR public.has_role(auth.uid(),'admin'))));

-- BOOKINGS
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  area_id UUID REFERENCES public.areas(id) ON DELETE SET NULL,
  play_date DATE NOT NULL,
  hour SMALLINT NOT NULL CHECK (hour BETWEEN 0 AND 23),
  rate INT NOT NULL,
  status public.booking_status NOT NULL DEFAULT 'pending',
  message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.bookings TO authenticated;
GRANT ALL ON public.bookings TO service_role;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "customer reads own bookings" ON public.bookings FOR SELECT TO authenticated USING (auth.uid() = customer_id);
CREATE POLICY "player reads own bookings" ON public.bookings FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.user_id = auth.uid()));
CREATE POLICY "admin bookings" ON public.bookings FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "customer creates booking" ON public.bookings FOR INSERT TO authenticated WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "player updates own bookings" ON public.bookings FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND p.user_id = auth.uid()));
CREATE TRIGGER bookings_updated BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- keep games_completed in sync
CREATE OR REPLACE FUNCTION public.sync_games_completed() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'completed' AND OLD.status IS DISTINCT FROM 'completed' THEN
    UPDATE public.players SET games_completed = games_completed + 1 WHERE id = NEW.player_id;
  END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER bookings_games AFTER UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.sync_games_completed();

-- REVIEWS
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name TEXT,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "reviews public read" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "customer writes review" ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = author_id AND EXISTS (
    SELECT 1 FROM public.bookings b WHERE b.id = booking_id AND b.customer_id = auth.uid() AND b.status = 'completed'));
CREATE POLICY "author edits review" ON public.reviews FOR UPDATE TO authenticated USING (auth.uid() = author_id) WITH CHECK (auth.uid() = author_id);
CREATE POLICY "admin reviews" ON public.reviews FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- DROPS
CREATE TABLE public.drops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ends_at TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE public.drop_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drop_id UUID NOT NULL REFERENCES public.drops(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL DEFAULT 0,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'Available',
  stock INT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.drops, public.drop_products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.drops, public.drop_products TO authenticated;
GRANT ALL ON public.drops, public.drop_products TO service_role;
ALTER TABLE public.drops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drop_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "drops public read" ON public.drops FOR SELECT USING (true);
CREATE POLICY "drop products public read" ON public.drop_products FOR SELECT USING (true);
CREATE POLICY "drops admin" ON public.drops FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "drop products admin" ON public.drop_products FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- DROP NOTIFICATIONS
CREATE TABLE public.drop_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT INSERT ON public.drop_notifications TO anon, authenticated;
GRANT SELECT, DELETE ON public.drop_notifications TO authenticated;
GRANT ALL ON public.drop_notifications TO service_role;
ALTER TABLE public.drop_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can subscribe" ON public.drop_notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "admin reads subscribers" ON public.drop_notifications FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admin manages subscribers" ON public.drop_notifications FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

-- SEED PROVINCES / AREAS
INSERT INTO public.provinces (name, sort_order) VALUES
  ('Gauteng',1),('Western Cape',2),('KwaZulu-Natal',3),('Eastern Cape',4),('Free State',5),
  ('Limpopo',6),('Mpumalanga',7),('North West',8),('Northern Cape',9);

INSERT INTO public.areas (province_id, name)
SELECT p.id, a.name FROM public.provinces p
JOIN (VALUES
  ('Gauteng','Johannesburg'),('Gauteng','Sandton'),('Gauteng','Pretoria'),('Gauteng','East Rand'),('Gauteng','West Rand'),('Gauteng','Midrand'),('Gauteng','Centurion'),('Gauteng','Vaal Triangle'),
  ('Western Cape','Cape Town CBD'),('Western Cape','Southern Suburbs'),('Western Cape','Northern Suburbs'),('Western Cape','Atlantic Seaboard'),('Western Cape','Stellenbosch'),('Western Cape','Somerset West'),('Western Cape','Paarl'),
  ('KwaZulu-Natal','Durban'),('KwaZulu-Natal','Umhlanga'),('KwaZulu-Natal','Ballito'),('KwaZulu-Natal','Pietermaritzburg'),('KwaZulu-Natal','South Coast'),
  ('Eastern Cape','Gqeberha'),('Eastern Cape','East London'),('Eastern Cape','Jeffreys Bay'),
  ('Free State','Bloemfontein'),('Free State','Welkom'),
  ('Limpopo','Polokwane'),('Limpopo','Tzaneen'),
  ('Mpumalanga','Nelspruit'),('Mpumalanga','Witbank'),('Mpumalanga','Secunda'),
  ('North West','Rustenburg'),('North West','Potchefstroom'),('North West','Klerksdorp'),
  ('Northern Cape','Kimberley'),('Northern Cape','Upington')
) AS a(province, name) ON a.province = p.name;

-- SEED FIRST WEEKLY DROP
INSERT INTO public.drops (code, title, description, starts_at, ends_at, is_active)
VALUES ('DROP 001','This Week''s Drop','A limited weekly release of Rapid Padel essentials.', now(), now() + interval '7 days', true);

INSERT INTO public.drop_products (drop_id, name, description, price, status, sort_order)
SELECT d.id, x.name, x.descr, x.price, 'Available', x.ord
FROM public.drops d
JOIN (VALUES
  ('Rapid Ball','Tour-grade padel balls, three per tube.', 189.00, 1),
  ('Phone Stand','Courtside phone stand for match filming.', 249.00, 2),
  ('Cleaning Kit','Racket and grip cleaning kit.', 149.00, 3)
) AS x(name, descr, price, ord) ON d.code = 'DROP 001';
