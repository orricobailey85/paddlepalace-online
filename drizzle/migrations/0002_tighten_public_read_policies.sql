
DROP POLICY IF EXISTS "player areas public read" ON public.player_areas;
CREATE POLICY "player areas public read" ON public.player_areas FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND (p.status = 'approved' OR p.user_id = auth.uid() OR public.has_role(auth.uid(),'admin'))));

DROP POLICY IF EXISTS "availability public read" ON public.player_availability;
CREATE POLICY "availability public read" ON public.player_availability FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND (p.status = 'approved' OR p.user_id = auth.uid() OR public.has_role(auth.uid(),'admin'))));

DROP POLICY IF EXISTS "reviews public read" ON public.reviews;
CREATE POLICY "reviews public read" ON public.reviews FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.players p WHERE p.id = player_id AND (p.status = 'approved' OR p.user_id = auth.uid()))
         OR author_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "drops public read" ON public.drops;
CREATE POLICY "drops public read" ON public.drops FOR SELECT TO anon, authenticated
  USING (is_active OR public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "drop products public read" ON public.drop_products;
CREATE POLICY "drop products public read" ON public.drop_products FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.drops d WHERE d.id = drop_id AND d.is_active) OR public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "courts public read" ON public.courts;
CREATE POLICY "courts public read" ON public.courts FOR SELECT TO anon, authenticated
  USING (is_active OR public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "anyone can subscribe" ON public.drop_notifications;
CREATE POLICY "anyone can subscribe" ON public.drop_notifications FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(email) BETWEEN 3 AND 255
    AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    AND (user_id IS NULL OR user_id = auth.uid())
  );

DROP POLICY IF EXISTS "player photos read" ON storage.objects;
CREATE POLICY "player photos read" ON storage.objects FOR SELECT TO anon, authenticated
  USING (
    bucket_id = 'player-photos' AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.has_role(auth.uid(),'admin')
      OR EXISTS (SELECT 1 FROM public.players p WHERE p.photo_url = storage.objects.name AND p.status = 'approved')
    )
  );
