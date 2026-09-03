INSERT INTO public.site_settings (key, value, label)
VALUES ('logo_url', '', 'Site logo (full lockup)'), ('logo_icon_url', '', 'Logo icon (square mark)')
ON CONFLICT (key) DO NOTHING;