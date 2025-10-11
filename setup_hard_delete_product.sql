-- ===================================================================
--  CREATE FUNCTION FOR PERMANENTLY DELETING A PRODUCT
--  Run this script once in your Supabase SQL Editor.
-- ===================================================================

CREATE OR REPLACE FUNCTION delete_product_permanently(product_id_to_delete uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER -- Important! Allows the function to bypass RLS to delete related data.
AS $$
DECLARE
    image_paths TEXT[];
    file_paths TEXT[];
BEGIN
    -- 1. Get all storage paths for images and files before deleting db records
    SELECT array_agg(path) INTO image_paths FROM storage.objects WHERE bucket_id = 'product-images' AND name LIKE product_id_to_delete || '%';
    SELECT array_agg(path) INTO file_paths FROM storage.objects WHERE bucket_id = 'digital-products' AND name LIKE product_id_to_delete || '%';

    -- 2. Delete related records from other tables
    DELETE FROM order_items WHERE product_id = product_id_to_delete;
    DELETE FROM product_images WHERE product_id = product_id_to_delete;
    DELETE FROM product_files WHERE product_id = product_id_to_delete; -- Assuming a product_files table
    -- Add other related tables here if necessary, e.g., reviews, etc.

    -- 3. Delete the product itself
    DELETE FROM products WHERE id = product_id_to_delete;

    -- 4. Delete files from storage
    IF array_length(image_paths, 1) > 0 THEN
        PERFORM storage.delete_objects('product-images', image_paths);
    END IF;
    
    IF array_length(file_paths, 1) > 0 THEN
        PERFORM storage.delete_objects('digital-products', file_paths);
    END IF;

    RAISE NOTICE 'Product % and all its related data and files have been permanently deleted.', product_id_to_delete;
END;
$$;
