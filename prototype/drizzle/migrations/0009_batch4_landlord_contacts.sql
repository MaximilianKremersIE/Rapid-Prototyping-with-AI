CREATE TABLE public.landlord_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  listing_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'drafted' CHECK (status IN ('drafted','sent','replied','viewing','declined','no_reply')),
  draft_es text NOT NULL DEFAULT '',
  draft_en text NOT NULL DEFAULT '',
  last_reply text,
  reply_en text,
  sent_at timestamptz,
  replied_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, listing_id)
);
GRANT SELECT ON public.landlord_contacts TO authenticated;
GRANT ALL ON public.landlord_contacts TO service_role;
ALTER TABLE public.landlord_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own contacts" ON public.landlord_contacts FOR SELECT TO authenticated USING (auth.uid() = user_id);