-- ===================================================================
--  FINAL FIX: RPC FUNCTION TO CLEAN UP PRODUCT DEPENDENCIES
--  Run this script once in your Supabase SQL Editor.
--  This function will bypass RLS to delete protected records.
-- ===================================================================

CREATE OR REPLACE FUNCTION cleanup_product_dependencies(product_id_to_delete uuid)
RETURNS void
LANGUAGE plpgsql
-- SECURITY DEFINER is the key to bypass RLS for cleanup.
SECURITY DEFINER
AS $$
DECLARE
    product_file_ids UUID[];
BEGIN
    -- 1. Collect IDs from product_files associated with the product
    SELECT array_agg(id) INTO product_file_ids FROM product_files WHERE product_id = product_id_to_delete;

    -- 2. Delete all records that depend on the product or its files
    IF array_length(product_file_ids, 1) > 0 THEN
        DELETE FROM download_links WHERE product_file_id = ANY(product_file_ids);
    END IF;
    
    DELETE FROM order_items WHERE product_id = product_id_to_delete;
    DELETE FROM product_files WHERE product_id = product_id_to_delete;
    DELETE FROM product_images WHERE product_id = product_id_to_delete;

    RAISE NOTICE 'Cleaned up all database dependencies for product %', product_id_to_delete;
END;
$$;
