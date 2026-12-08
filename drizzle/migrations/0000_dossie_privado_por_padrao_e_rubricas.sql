-- 1) mini-dossiê: acesso público só com publico = true
ALTER FUNCTION public.get_public_dossier(uuid) RENAME TO get_public_dossier_unchecked;
REVOKE ALL ON FUNCTION public.get_public_dossier_unchecked(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_public_dossier_unchecked(uuid) TO service_role;

CREATE FUNCTION public.get_public_dossier(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_publico boolean;
BEGIN
  IF p_user_id IS NULL THEN RETURN NULL; END IF;

  SELECT EXISTS (
    SELECT 1
    FROM public.module_deliverables md
    JOIN public.modules m ON m.id = md.module_id
    JOIN public.trails t ON t.id = m.trail_id
    JOIN public.courses c ON c.id = t.course_id
    CROSS JOIN LATERAL jsonb_each(
      CASE WHEN jsonb_typeof(md.content->'mini_dossie') = 'object'
           THEN md.content->'mini_dossie' ELSE '{}'::jsonb END
    ) e
    WHERE md.user_id = p_user_id
      AND c.slug = 'economia-circular'
      AND m.number = 20
      AND jsonb_typeof(e.value) = 'object'
      AND e.value->'publico' = 'true'::jsonb
  ) INTO v_publico;

  -- privado: só o próprio estudante (logado) enxerga o seu
  IF NOT v_publico AND (auth.uid() IS NULL OR auth.uid() <> p_user_id) THEN
    RETURN NULL;
  END IF;

  RETURN public.get_public_dossier_unchecked(p_user_id);
END;
$function$;

REVOKE ALL ON FUNCTION public.get_public_dossier(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_dossier(uuid) TO anon, authenticated, service_role;

-- 2) rubricas: leitura só para quem avalia
DROP POLICY IF EXISTS "auth lê rubricas" ON public.rubrics;
CREATE POLICY "admin e mentor leem rubricas" ON public.rubrics
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role) OR public.has_role(auth.uid(), 'mentor'::app_role));