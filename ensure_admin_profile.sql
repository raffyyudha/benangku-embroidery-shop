-- =====================================================
-- ENSURE ADMIN PROFILE FOR CURRENT EMAIL
-- 1) Replace YOUR_ADMIN_EMAIL_HERE below with your admin email used to login on the site
-- 2) Run in the SAME Supabase project as in js/supabase-config.js (SUPABASE_URL)
-- 3) Then run fix_admin_rls.sql
-- 4) Logout/Login on the website to refresh session
-- =====================================================

DO $$
DECLARE
  v_email TEXT := 'YOUR_ADMIN_EMAIL_HERE';  -- <<<<< CHANGE THIS
  v_uid UUID;
BEGIN
  -- Find user id in auth.users
  SELECT id INTO v_uid FROM auth.users WHERE email = v_email;
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'User with email % not found in auth.users. Login once to create the user, then rerun.', v_email;
  END IF;

  -- Ensure profiles row exists; set is_admin=true
  INSERT INTO profiles (id, email, full_name, avatar_url, is_admin, created_at, updated_at)
  VALUES (v_uid, v_email, NULL, NULL, TRUE, NOW(), NOW())
  ON CONFLICT (id)
  DO UPDATE SET email = EXCLUDED.email,
                is_admin = TRUE,
                updated_at = NOW();
  
  RAISE NOTICE 'Profile ensured and is_admin=true for %', v_email;
END $$;

-- Verify
SELECT id, email, is_admin FROM profiles WHERE email = 'YOUR_ADMIN_EMAIL_HERE';  -- <<<<< CHANGE THIS
