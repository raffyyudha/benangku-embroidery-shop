-- =====================================================
-- ADD BEST SELLING FIELDS TO PRODUCTS TABLE (curated control)
-- Run once in Supabase SQL Editor, then run reload_api_cache.sql
-- =====================================================
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS is_best_selling BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS bestselling_position INTEGER;

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_products_is_best_selling ON products(is_best_selling);
CREATE INDEX IF NOT EXISTS idx_products_bestselling_position ON products(bestselling_position);

-- Optional constraint: positive position
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'products_bestselling_position_check'
  ) THEN
    ALTER TABLE products
      ADD CONSTRAINT products_bestselling_position_check CHECK (bestselling_position IS NULL OR bestselling_position > 0);
  END IF;
END $$;
