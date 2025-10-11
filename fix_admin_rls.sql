-- =====================================================
-- FIX ADMIN RLS (use profiles.is_admin)
-- Run this in Supabase SQL Editor
-- Grants admins full access to key tables used by Admin UI
-- =====================================================

-- Helper: check admin
-- We will reuse this condition in multiple policies
-- Condition: EXISTS admin profile for current auth user
-- Note: Inline in each policy as Postgres policies cannot reuse variables

-- ===============================
-- ORDERS
-- ===============================
DROP POLICY IF EXISTS "Admins have full access to orders" ON orders;
CREATE POLICY "Admins have full access to orders"
  ON orders FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- ===============================
-- ORDER ITEMS
-- ===============================
DROP POLICY IF EXISTS "Admins have full access to order_items" ON order_items;
CREATE POLICY "Admins have full access to order_items"
  ON order_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- ===============================
-- DOWNLOAD LINKS
-- ===============================
DROP POLICY IF EXISTS "Admins have full access to download_links" ON download_links;
CREATE POLICY "Admins have full access to download_links"
  ON download_links FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- ===============================
-- PRODUCTS + MEDIA
-- ===============================
DROP POLICY IF EXISTS "Admins have full access to products" ON products;
CREATE POLICY "Admins have full access to products"
  ON products FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

DROP POLICY IF EXISTS "Admins have full access to product_images" ON product_images;
CREATE POLICY "Admins have full access to product_images"
  ON product_images FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

DROP POLICY IF EXISTS "Admins have full access to product_videos" ON product_videos;
CREATE POLICY "Admins have full access to product_videos"
  ON product_videos FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

DROP POLICY IF EXISTS "Admins have full access to product_files" ON product_files;
CREATE POLICY "Admins have full access to product_files"
  ON product_files FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- ===============================
-- COUPONS (optional full control)
-- ===============================
DROP POLICY IF EXISTS "Admins have full access to coupons" ON coupons;
CREATE POLICY "Admins have full access to coupons"
  ON coupons FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- ===============================
-- CATEGORIES
-- ===============================
DROP POLICY IF EXISTS "Admins have full access to categories" ON categories;
CREATE POLICY "Admins have full access to categories"
  ON categories FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- ===============================
-- MEMBERSHIPS
-- ===============================
DROP POLICY IF EXISTS "Admins have full access to membership_tiers" ON membership_tiers;
CREATE POLICY "Admins have full access to membership_tiers"
  ON membership_tiers FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

DROP POLICY IF EXISTS "Admins have full access to member_tier_access" ON member_tier_access;
CREATE POLICY "Admins have full access to member_tier_access"
  ON member_tier_access FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
  );

-- ===============================
-- VERIFY
-- ===============================
-- SELECT schemaname, tablename, policyname, cmd
-- FROM pg_policies
-- WHERE tablename IN ('orders','order_items','download_links','products','product_images','product_videos','product_files','coupons','categories','membership_tiers','member_tier_access');
-- DONE ✅
