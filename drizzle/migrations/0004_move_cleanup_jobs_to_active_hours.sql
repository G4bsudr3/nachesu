DO $$
DECLARE j record;
BEGIN
  FOR j IN SELECT jobid, jobname FROM cron.job WHERE jobname IN ('cleanup-tutor-events-daily','cleanup-admin-insights-daily') LOOP
    PERFORM cron.alter_job(
      j.jobid,
      schedule := CASE j.jobname WHEN 'cleanup-tutor-events-daily' THEN '5 13 * * *' ELSE '10 13 * * *' END
    );
  END LOOP;
END $$;