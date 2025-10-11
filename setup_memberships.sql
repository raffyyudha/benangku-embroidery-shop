-- =============================================
-- MEMBERSHIP SUPPORT FOR EXCLUSIVE PRODUCTS
-- Run in Supabase SQL Editor (same project as site)
-- =============================================

-- 1) Base tables
CREATE TABLE IF NOT EXISTS membership_tiers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS member_tier_access (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  tier_id UUID REFERENCES membership_tiers(id) ON DELETE CASCADE NOT NULL,
  source_product_id UUID REFERENCES products(id), -- optional: the product/bundle that granted access
  source_order_id UUID REFERENCES orders(id),     -- optional: the order that granted access
  starts_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,                         -- null = lifetime access
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, tier_id)                        -- last grant updates expiry/starts if desired
);

-- 2) Extend products with exclusive flags and bundle grants
DO $$BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name='products' AND column_name='is_exclusive'
  ) THEN
    ALTER TABLE products ADD COLUMN is_exclusive BOOLEAN DEFAULT false;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name='products' AND column_name='exclusive_tier_id'
  ) THEN
    ALTER TABLE products ADD COLUMN exclusive_tier_id UUID REFERENCES membership_tiers(id);
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name='products' AND column_name='is_bundle'
  ) THEN
    ALTER TABLE products ADD COLUMN is_bundle BOOLEAN DEFAULT false;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name='products' AND column_name='grants_tier_id'
  ) THEN
    ALTER TABLE products ADD COLUMN grants_tier_id UUID REFERENCES membership_tiers(id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name='products' AND column_name='grants_duration_days'
  ) THEN
    ALTER TABLE products ADD COLUMN grants_duration_days INTEGER; -- null = lifetime
  END IF;
END$$;

-- 3) RLS
ALTER TABLE membership_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE member_tier_access ENABLE ROW LEVEL SECURITY;

-- Public can view active tiers (for pricing/marketing)
DROP POLICY IF EXISTS "Public view active tiers" ON membership_tiers;
CREATE POLICY "Public view active tiers" ON membership_tiers
  FOR SELECT USING (is_active = true);

-- Users can view their own access
DROP POLICY IF EXISTS "Users view own tier access" ON member_tier_access;
CREATE POLICY "Users view own tier access" ON member_tier_access
  FOR SELECT USING (auth.uid() = user_id);

-- Admins full access will be added/overridden by fix_admin_rls.sql if run

-- 4) Helper view (optional) to see active entitlement
CREATE OR REPLACE VIEW v_user_active_tiers AS
SELECT mta.user_id, mta.tier_id
FROM member_tier_access mta
WHERE (mta.expires_at IS NULL OR mta.expires_at > NOW());

-- 5) Sample default tier (optional)
INSERT INTO membership_tiers (id, name, description, is_active)
VALUES (gen_random_uuid(), 'Exclusive Member', 'Access to exclusive products', true)
ON CONFLICT DO NOTHING;
