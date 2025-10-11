-- ===================================================================
--  FIX: CREATE FUNCTION FOR PERMANENTLY DELETING A PRODUCT (V4)
--  Run this script once in your Supabase SQL Editor to update the function.
-- ===================================================================

CREATE OR REPLACE FUNCTION delete_product_permanently(product_id_to_delete uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    image_names TEXT[];
    file_names TEXT[];
BEGIN
    -- 1. Get all storage object NAMES before deleting db records
    SELECT array_agg(name) INTO image_names FROM storage.objects WHERE bucket_id = 'product-images' AND name LIKE product_id_to_delete || '%';
    SELECT array_agg(name) INTO file_names FROM storage.objects WHERE bucket_id = 'digital-products' AND name LIKE product_id_to_delete || '%';

    -- 2. Delete related records from other tables in the correct order
    DELETE FROM download_links WHERE product_file_id IN (SELECT id FROM product_files WHERE product_id = product_id_to_delete);
    DELETE FROM order_items WHERE product_id = product_id_to_delete;
    DELETE FROM product_images WHERE product_id = product_id_to_delete;
    DELETE FROM product_files WHERE product_id = product_id_to_delete;

    -- 3. Delete the product itself
    DELETE FROM products WHERE id = product_id_to_delete;

    -- 4. Delete files from storage using their names (with explicit type casting)
    IF image_names IS NOT NULL AND array_length(image_names, 1) > 0 THEN
        PERFORM storage.delete_objects('product-images'::text, image_names);
    END IF;
    
    IF file_names IS NOT NULL AND array_length(file_names, 1) > 0 THEN
        PERFORM storage.delete_objects('digital-products'::text, file_names);
    END IF;

    RAISE NOTICE 'Product % and all its related data and files have been permanently deleted.', product_id_to_delete;
END;
$$;
