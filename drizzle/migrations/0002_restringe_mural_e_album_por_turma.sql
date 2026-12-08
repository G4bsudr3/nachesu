CREATE OR REPLACE FUNCTION public.can_view_hub_content(_owner_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT CASE
    WHEN auth.uid() IS NULL THEN false
    WHEN _owner_id = auth.uid() THEN true
    WHEN public.has_role(auth.uid(), 'admin'::public.app_role)
      OR public.has_role(auth.uid(), 'mentor'::public.app_role) THEN true
    ELSE EXISTS (
      SELECT 1
      FROM public.cohort_members AS viewer
      JOIN public.cohort_members AS owner
        ON owner.cohort_id = viewer.cohort_id
      WHERE viewer.user_id = auth.uid()
        AND owner.user_id = _owner_id
    )
  END;
$$;

REVOKE ALL ON FUNCTION public.can_view_hub_content(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_view_hub_content(uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "auth lê fotos do álbum" ON public.hub_album_photos;
CREATE POLICY "auth lê fotos do álbum"
ON public.hub_album_photos
FOR SELECT
TO authenticated
USING (public.can_view_hub_content(user_id));

DROP POLICY IF EXISTS "auth lê projetos" ON public.hub_projects;
CREATE POLICY "auth lê projetos"
ON public.hub_projects
FOR SELECT
TO authenticated
USING (public.can_view_hub_content(user_id));

DROP POLICY IF EXISTS "auth lê comentários" ON public.hub_comments;
CREATE POLICY "auth lê comentários"
ON public.hub_comments
FOR SELECT
TO authenticated
USING (public.can_view_hub_content(user_id));

DROP POLICY IF EXISTS "auth lê reações" ON public.hub_reactions;
CREATE POLICY "auth lê reações"
ON public.hub_reactions
FOR SELECT
TO authenticated
USING (public.can_view_hub_content(user_id));

DROP POLICY IF EXISTS "hub-album leitura autenticada" ON storage.objects;
CREATE POLICY "hub-album leitura autenticada"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'hub-album'
  AND (
    owner_id = (SELECT auth.uid()::text)
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
    OR public.has_role(auth.uid(), 'mentor'::public.app_role)
    OR EXISTS (
      SELECT 1
      FROM public.hub_album_photos AS photo
      WHERE photo.storage_path = storage.objects.name
        AND public.can_view_hub_content(photo.user_id)
    )
  )
);