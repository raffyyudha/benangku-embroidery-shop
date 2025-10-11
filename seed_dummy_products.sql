-- =====================================================
-- SEED 12 DUMMY PRODUCTS (Etsy-like grid preview)
-- How to use:
-- 1) Ensure you already created an admin profile (run ensure_admin_profile.sql)
-- 2) Open Supabase SQL Editor for this project (same as js/supabase-config.js)
-- 3) Paste and run this script once
-- 4) Reload the website. Featured items and Product Listing will show 12 items
-- =====================================================

DO $$
DECLARE
  v_admin UUID;
  v_cat   INTEGER;
  v_id    UUID;
  i       INT;
  v_title TEXT;
  v_slug  TEXT;
BEGIN
  -- Pick any admin user as owner
  SELECT id INTO v_admin FROM profiles WHERE is_admin = TRUE LIMIT 1;
  IF v_admin IS NULL THEN
    RAISE EXCEPTION 'No admin profile found. Run ensure_admin_profile.sql first.';
  END IF;

  -- Prefer animals category; fallback to any available category
  SELECT id INTO v_cat FROM categories WHERE slug = 'animals';
  IF v_cat IS NULL THEN
    SELECT id INTO v_cat FROM categories ORDER BY id LIMIT 1;
  END IF;

  FOR i IN 1..12 LOOP
    v_title := 'Sample Product ' || i;
    v_slug  := 'sample-product-' || i;

    INSERT INTO products (
      user_id, title, slug, description, category_id, price, discount_price, tags, status
    ) VALUES (
      v_admin,
      v_title,
      v_slug,
      'This is a sample product used only for layout testing. You can edit or delete it later from the admin dashboard.',
      v_cat,
      (10 + i)::decimal(10,2),
      NULL,
      ARRAY['sample','demo'],
      'published'
    )
    ON CONFLICT (slug) DO UPDATE
      SET user_id = EXCLUDED.user_id
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
      SELECT id INTO v_id FROM products WHERE slug = v_slug;
    END IF;

    -- Ensure at least one thumbnail image for each product
    IF NOT EXISTS (SELECT 1 FROM product_images WHERE product_id = v_id) THEN
      INSERT INTO product_images (product_id, image_url, position, is_thumbnail)
      VALUES (v_id, 'https://via.placeholder.com/800x800.png?text=Sample+' || i, 0, TRUE);
    END IF;
  END LOOP;

  RAISE NOTICE '✅ Seeded/ensured 12 sample products.';
END $$;
