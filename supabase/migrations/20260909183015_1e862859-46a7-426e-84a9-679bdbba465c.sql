CREATE OR REPLACE FUNCTION public.player_marketplace_rating(_player_id UUID)
RETURNS NUMERIC LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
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