DO $do$
DECLARE d text;
BEGIN
  SELECT pg_get_functiondef('public.get_public_dossier_unchecked(uuid)'::regprocedure) INTO d;
  IF position('SELECT id INTO v_mid_' in d) = 0 THEN
    RAISE EXCEPTION 'trecho esperado não encontrado';
  END IF;
  d := replace(d, 'SELECT id INTO v_mid_', 'SELECT m.id INTO v_mid_');
  EXECUTE d;
END
$do$;