-- Same rules as before; auth.uid() / has_role() wrapped in scalar subqueries so
-- Postgres evaluates them once per statement instead of once per row, and the
-- enrollment check is an uncorrelated (hashed) subquery.

ALTER POLICY "courses admin gerencia" ON public.courses
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "courses select matriculado ou admin" ON public.courses
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR (published = true AND id IN (
      SELECT e.course_id FROM public.enrollments e
      WHERE e.user_id = (SELECT auth.uid()) AND e.status = 'active'
    ))
  );

ALTER POLICY "enrollments admin gerencia" ON public.enrollments
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "enrollments select própria ou admin" ON public.enrollments
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  );

ALTER POLICY "admin gerencia trilhas" ON public.trails
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "enrolled lê trails" ON public.trails
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR course_id IN (
      SELECT e.course_id FROM public.enrollments e
      WHERE e.user_id = (SELECT auth.uid()) AND e.status = 'active'
    )
  );

ALTER POLICY "admin gerencia módulos" ON public.modules
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "aluno vê módulos publicados se matriculado" ON public.modules
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR (published = true AND trail_id IN (
      SELECT t.id FROM public.trails t
      JOIN public.enrollments e ON e.course_id = t.course_id
      WHERE e.user_id = (SELECT auth.uid()) AND e.status = 'active'
    ))
  );

ALTER POLICY "admin gerencia pílulas" ON public.module_pills
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "aluno vê pílulas publicadas de módulos visíveis" ON public.module_pills
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR (published = true AND module_id IN (
      SELECT m.id FROM public.modules m WHERE m.published = true
    ))
  );

ALTER POLICY "module_releases admin gerencia" ON public.module_releases
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "enrolled lê module_releases" ON public.module_releases
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR module_id IN (
      SELECT m.id FROM public.modules m
      JOIN public.trails t ON t.id = m.trail_id
      JOIN public.enrollments e ON e.course_id = t.course_id
      WHERE e.user_id = (SELECT auth.uid()) AND e.status = 'active'
    )
  );

ALTER POLICY "admin remove entregáveis" ON public.module_deliverables
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "admin revisa entregáveis" ON public.module_deliverables
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "aluno atualiza próprio entregável" ON public.module_deliverables
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

ALTER POLICY "aluno cria próprio entregável" ON public.module_deliverables
  WITH CHECK (user_id = (SELECT auth.uid()));

ALTER POLICY "aluno vê próprio entregável" ON public.module_deliverables
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  );

ALTER POLICY "aluno gerencia próprio progresso módulo" ON public.student_module_progress
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  )
  WITH CHECK (user_id = (SELECT auth.uid()));

ALTER POLICY "aluno gerencia próprio progresso pílula" ON public.student_pill_progress
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  )
  WITH CHECK (user_id = (SELECT auth.uid()));

ALTER POLICY "admin manages overrides" ON public.user_module_overrides
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

ALTER POLICY "user sees own overrides" ON public.user_module_overrides
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  );