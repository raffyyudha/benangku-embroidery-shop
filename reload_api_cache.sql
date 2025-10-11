-- Force PostgREST (Supabase API) to reload the schema cache after DDL changes
-- Run this after adding columns/tables, e.g. after add_featured_columns.sql
NOTIFY pgrst, 'reload schema';
