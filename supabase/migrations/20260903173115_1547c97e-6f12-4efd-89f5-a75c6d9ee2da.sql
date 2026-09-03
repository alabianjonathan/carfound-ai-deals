INSERT INTO public.site_settings (key, value, label)
VALUES ('header_menu', '[{"label":"Shop","to":"/shop"},{"label":"By vehicle","to":"/vehicles"},{"label":"Budget shopper","to":"/budget"},{"label":"I just bought a car","to":"/new-car"}]', 'Header menu (JSON)')
ON CONFLICT (key) DO NOTHING;