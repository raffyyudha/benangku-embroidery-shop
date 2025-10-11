-- =====================================================
-- BEST SELLERS RPC (SECURITY DEFINER)
-- Usage: call via Supabase RPC get_best_sellers(days := 90, limit_count := 6)
-- =====================================================

create or replace function public.get_best_sellers(
  days integer default 90,
  limit_count integer default 6
)
returns table (
  product_id uuid,
  total_quantity bigint
)
language sql
security definer
set search_path = public
as $$
  select oi.product_id, sum(oi.quantity)::bigint as total_quantity
  from order_items oi
  join orders o on o.id = oi.order_id
  where o.status in ('paid','completed')
    and o.created_at >= now() - (days || ' days')::interval
  group by oi.product_id
  order by total_quantity desc
  limit limit_count;
$$;

-- Allow anonymous and authenticated to execute this function
grant execute on function public.get_best_sellers(integer, integer) to anon, authenticated;
