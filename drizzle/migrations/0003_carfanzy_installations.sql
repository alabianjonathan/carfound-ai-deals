CREATE TABLE public.installations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), source_url text NOT NULL UNIQUE, title text, vehicle_model text, vehicle_year integer CHECK (vehicle_year BETWEEN 1900 AND 2100), category text, description text, cover_image text, cover_small text, cover_alt text, youtube_url text, product_ids uuid[] NOT NULL DEFAULT '{}', featured boolean NOT NULL DEFAULT false, display_order integer NOT NULL DEFAULT 0, is_visible boolean NOT NULL DEFAULT true
);
GRANT SELECT ON public.installations TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.installations TO authenticated;
GRANT ALL ON public.installations TO service_role;
ALTER TABLE public.installations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visible installations" ON public.installations FOR SELECT TO anon, authenticated USING (is_visible);
CREATE POLICY "Administrators manage installations" ON public.installations FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX installations_display ON public.installations(is_visible, display_order);
INSERT INTO public.installations (source_url, featured, display_order) VALUES
('https://www.instagram.com/reels/DcqF66VsHZZ/',true,1),
('https://www.instagram.com/reels/DfCpR2Fs7L3/',true,2),
('https://www.instagram.com/reels/DZNiYaQMTm5/',true,3),
('https://www.instagram.com/reels/DZ-37JhMmDX/',false,4),
('https://www.tiktok.com/@carfanzy/video/7686819112554597640',false,5),
('https://www.youtube.com/shorts/aSRovNmn5Uo',false,6),
('https://www.instagram.com/reels/DfcFe0jR3MB/',false,7),
('https://www.instagram.com/reels/Dewx1B8sfoe/',false,8),
('https://www.instagram.com/reels/Dd62GR8MH6B/',false,9),
('https://www.instagram.com/reels/Dd1tKvksS3x/',false,10);