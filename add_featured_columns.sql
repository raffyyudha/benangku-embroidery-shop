-- =====================================================
-- ADD FEATURED FIELDS TO PRODUCTS TABLE
-- Run once in Supabase SQL Editor
-- =====================================================
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS featured_position INTEGER;

-- Helpful indexes
CREATE INDEX IF NOT EXISTS idx_products_is_featured ON products(is_featured);
CREATE INDEX IF NOT EXISTS idx_products_featured_position ON products(featured_position);

-- Optional: constrain featured_position to positive values
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'products_featured_position_check'
  ) THEN
    ALTER TABLE products
      ADD CONSTRAINT products_featured_position_check CHECK (featured_position IS NULL OR featured_position > 0);
  END IF;
END $$;
