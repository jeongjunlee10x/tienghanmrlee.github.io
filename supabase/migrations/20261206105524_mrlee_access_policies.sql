-- Apply atomically through Supabase migrations. Existing client roles and policies only.
ALTER TABLE public.mrlee_admin_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mrlee_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mrlee_consultation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mrlee_game_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mrlee_game_awards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mrlee_game_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mrlee_game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mrlee_game_weekly ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mrlee_learning_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mrlee_placement_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mrlee_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mrlee_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mrlee_sync_runs ENABLE ROW LEVEL SECURITY;

ALTER POLICY "Admin can mark read" ON public.mrlee_admin_notifications TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "Admin can read notifications" ON public.mrlee_admin_notifications TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "mrlee_admin_read_own_role" ON public.mrlee_admins TO authenticated
  USING (user_id = (SELECT auth.uid()));

ALTER POLICY "mrlee_consult_admin_select" ON public.mrlee_consultation_requests TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "mrlee_consult_admin_update" ON public.mrlee_consultation_requests TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "game_admin_read" ON public.mrlee_game_attempts TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "game_admin_read" ON public.mrlee_game_awards TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "game_bank_admin_insert" ON public.mrlee_game_questions TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "game_bank_admin_select" ON public.mrlee_game_questions TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "game_bank_admin_update" ON public.mrlee_game_questions TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "game_admin_read" ON public.mrlee_game_sessions TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "game_admin_read" ON public.mrlee_game_weekly TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "mrlee_events_admin_select" ON public.mrlee_learning_events TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "placement_admin_select" ON public.mrlee_placement_submissions TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "placement_admin_update" ON public.mrlee_placement_submissions TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "mrlee_scores_admin_delete" ON public.mrlee_scores TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "mrlee_scores_admin_insert" ON public.mrlee_scores TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "mrlee_scores_admin_read" ON public.mrlee_scores TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "mrlee_scores_admin_update" ON public.mrlee_scores TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "mrlee_students_admin_delete" ON public.mrlee_students TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "mrlee_students_admin_insert" ON public.mrlee_students TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "mrlee_students_admin_read" ON public.mrlee_students TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "mrlee_students_admin_update" ON public.mrlee_students TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

ALTER POLICY "mrlee_sync_runs_admin_select" ON public.mrlee_sync_runs TO authenticated
  USING (EXISTS (SELECT 1 FROM public.mrlee_admins a WHERE a.user_id = (SELECT auth.uid())));

-- The notification UI marks a message read. Its title and source belong to the server.
REVOKE UPDATE ON public.mrlee_admin_notifications FROM authenticated;
GRANT UPDATE (read_at) ON public.mrlee_admin_notifications TO authenticated;
