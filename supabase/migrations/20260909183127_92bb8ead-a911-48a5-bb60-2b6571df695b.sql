CREATE OR REPLACE FUNCTION public.enforce_player_rules() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE is_admin BOOLEAN;
BEGIN
  is_admin := public.has_role(auth.uid(),'admin');
  IF TG_OP = 'INSERT' THEN
    NEW.rate := 150;
    NEW.games_completed := 0;
    NEW.games_played := 0;
    NEW.verification_status := 'unverified';
    IF NOT is_admin THEN NEW.status := COALESCE(NULLIF(NEW.status,'approved'),'draft'); END IF;
    IF NEW.status NOT IN ('draft','submitted') AND NOT is_admin THEN NEW.status := 'draft'; END IF;
    RETURN NEW;
  END IF;
  IF NOT is_admin THEN
    NEW.games_completed := OLD.games_completed;
    NEW.games_played := OLD.games_played;
    NEW.verification_status := OLD.verification_status;
    IF OLD.games_completed < 5 THEN NEW.rate := 150; END IF;
    IF NEW.status NOT IN ('draft','submitted') THEN NEW.status := OLD.status; END IF;
    IF OLD.status IN ('under_review','approved','rejected') AND NEW.status = 'submitted' THEN NEW.status := OLD.status; END IF;
  END IF;
  NEW.starting_offer := GREATEST(150, LEAST(2500, NEW.starting_offer));
  IF NEW.rate < 150 THEN NEW.rate := 150; END IF;
  IF NEW.rate > 2500 THEN NEW.rate := 2500; END IF;
  IF NEW.status = 'submitted' AND OLD.status IS DISTINCT FROM 'submitted' THEN NEW.submitted_at := now(); END IF;
  RETURN NEW;
END; $$;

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
  IF NOT public.has_role(auth.uid(),'admin') THEN
    SELECT EXISTS (SELECT 1 FROM public.players p WHERE p.id = OLD.player_id AND p.user_id = auth.uid()) INTO owns_player;
    IF NOT owns_player THEN RAISE EXCEPTION 'Only the booked player can respond to this offer'; END IF;
    NEW.player_id := OLD.player_id;
    NEW.customer_id := OLD.customer_id;
    NEW.area_id := OLD.area_id;
    NEW.court_id := OLD.court_id;
    NEW.play_date := OLD.play_date;
    NEW.hour := OLD.hour;
    NEW.proposed_rate := OLD.proposed_rate;
    NEW.rate := OLD.rate;
    NEW.message := OLD.message;
    IF OLD.status = 'pending' AND NEW.status NOT IN ('confirmed','declined') THEN RAISE EXCEPTION 'Pending offers may only be accepted or declined'; END IF;
    IF OLD.status = 'confirmed' AND NEW.status NOT IN ('completed','cancelled') THEN RAISE EXCEPTION 'Confirmed games may only be completed or cancelled'; END IF;
    IF OLD.status IN ('completed','cancelled','declined') AND NEW.status IS DISTINCT FROM OLD.status THEN RAISE EXCEPTION 'This booking is closed'; END IF;
    IF NEW.status IN ('confirmed','declined') AND OLD.status IS DISTINCT FROM NEW.status THEN NEW.responded_at := now(); END IF;
    IF NEW.status = 'completed' AND OLD.status IS DISTINCT FROM 'completed' THEN NEW.completed_at := now(); END IF;
  END IF;
  RETURN NEW;
END; $$;

CREATE OR REPLACE FUNCTION public.validate_player_verification() RETURNS TRIGGER
LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.id_number_last4 !~ '^[0-9]{4}$' THEN RAISE EXCEPTION 'Invalid South African ID details'; END IF;
  IF char_length(NEW.id_number_hash) < 32 THEN RAISE EXCEPTION 'ID must be stored as a secure hash'; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER player_verification_validate BEFORE INSERT OR UPDATE ON public.player_verifications FOR EACH ROW EXECUTE FUNCTION public.validate_player_verification();
REVOKE ALL ON FUNCTION public.validate_player_verification() FROM PUBLIC, anon, authenticated;