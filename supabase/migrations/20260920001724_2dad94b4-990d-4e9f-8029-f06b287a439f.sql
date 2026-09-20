UPDATE public.products
SET is_active = false, updated_at = now()
WHERE slug IN (
  '12v-portable-tyre-inflator',
  'adexin-dashboard-polish',
  'adexin-tyre-polish',
  'caltucus-aluminium-tyre-valve-caps-4pcs',
  'digital-lcd-tyre-pressure-gauge',
  'kashemano-70pc-tubeless-tyre-repair-kit'
);