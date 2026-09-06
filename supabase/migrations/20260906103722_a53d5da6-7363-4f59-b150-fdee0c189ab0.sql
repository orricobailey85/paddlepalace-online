
CREATE POLICY "player photos read" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'player-photos');
CREATE POLICY "player photos own upload" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'player-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "player photos own update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'player-photos' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'player-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "player photos own delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'player-photos' AND (storage.foldername(name))[1] = auth.uid()::text);
