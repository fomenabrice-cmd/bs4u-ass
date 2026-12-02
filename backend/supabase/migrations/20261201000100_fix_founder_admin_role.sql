-- Phase D : Correction BUG-02, BUG-03, BUG-01
--
-- Cause racine : handle_new_user_signup insère le rôle choisi dans le formulaire
-- pour le fondateur d'une nouvelle organisation. Si l'utilisateur choisit
-- "Gérant/Directeur" (manager), is_admin() retourne false et bloque tous les
-- INSERT/UPDATE sur cash_registers et mobile_money_accounts. Le code d'invitation
-- ne peut plus être mis à jour non plus (organizations UPDATE exige is_admin()).
--
-- Corrections :
-- 1. handle_new_user_signup : pour join_type='new', forcer v_role='admin'
--    et initialiser invite_code_set_at dans settings de l'org.
-- 2. Data fix : élever les membres uniques de leur org (= fondateurs) en admin.

-- ─── 1. Correction de la fonction trigger ──────────────────────────────────

CREATE OR REPLACE FUNCTION public.handle_new_user_signup()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_meta         jsonb;
  v_join_type    text;
  v_org_id       uuid;
  v_role         public.app_role;
  v_full_name    text;
  v_city         text;
  v_country      text;
  v_phone        text;
  v_gender       public.gender_type;
  v_dob          date;
  v_bio          text;
  v_org_name     text;
  v_org_city     text;
  v_org_country  text;
  v_org_phone    text;
  v_slug         text;
BEGIN
  v_meta      := NEW.raw_user_meta_data;
  v_join_type := v_meta->>'join_type';
  v_full_name := COALESCE(v_meta->>'full_name', '');
  v_city      := v_meta->>'city';
  v_country   := COALESCE(v_meta->>'country', 'Cameroun');
  v_phone     := v_meta->>'phone';
  v_bio       := v_meta->>'bio';

  BEGIN
    IF v_meta->>'gender' IN ('male','female','other') THEN
      v_gender := (v_meta->>'gender')::public.gender_type;
    END IF;
  EXCEPTION WHEN OTHERS THEN v_gender := NULL; END;

  BEGIN
    IF v_meta->>'date_of_birth' NOT IN ('', 'null')
       AND v_meta->>'date_of_birth' IS NOT NULL THEN
      v_dob := (v_meta->>'date_of_birth')::date;
    END IF;
  EXCEPTION WHEN OTHERS THEN v_dob := NULL; END;

  IF v_join_type = 'new' THEN
    -- Le fondateur d'une nouvelle organisation est toujours admin,
    -- indépendamment du rôle sélectionné dans le formulaire.
    v_role        := 'admin'::public.app_role;
    v_org_name    := COALESCE(NULLIF(v_meta->>'org_name',''), 'Mon Agence');
    v_org_city    := v_meta->>'org_city';
    v_org_country := COALESCE(NULLIF(v_meta->>'org_country',''), 'Cameroun');
    v_org_phone   := v_meta->>'org_phone';
    v_slug        := lower(regexp_replace(v_org_name, '[^a-zA-Z0-9]+', '-', 'g'))
                     || '-' || substr(gen_random_uuid()::text, 1, 6);

    INSERT INTO public.organizations
      (name, slug, type, country, city, phone, settings, is_active, invite_code)
    VALUES (
      v_org_name, v_slug, 'agency', v_org_country, v_org_city, v_org_phone,
      -- invite_code_set_at initialisé pour éviter la régénération automatique au premier accès
      jsonb_build_object('invite_code_set_at', now()::text),
      true,
      upper(substr(gen_random_uuid()::text, 1, 8))
    )
    RETURNING id INTO v_org_id;

    UPDATE auth.users
    SET raw_app_meta_data =
      raw_app_meta_data || jsonb_build_object('organization_id', v_org_id::text)
    WHERE id = NEW.id;

  ELSIF v_join_type = 'code' THEN
    SELECT id INTO v_org_id FROM public.organizations
    WHERE invite_code = v_meta->>'invite_code' AND is_active = true LIMIT 1;
    IF v_org_id IS NULL THEN RETURN NEW; END IF;
    v_role := 'member'::public.app_role;

  ELSE
    RETURN NEW; -- join_type='request' ou absent : pris en charge séparément
  END IF;

  INSERT INTO public.profiles
    (id, organization_id, full_name, phone, city, country,
     gender, date_of_birth, bio, preferences, is_active)
  VALUES
    (NEW.id, v_org_id, v_full_name, v_phone, v_city, v_country,
     v_gender, v_dob, v_bio, '{}'::jsonb, true)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles
    (user_id, organization_id, role, is_active, granted_at)
  VALUES
    (NEW.id, v_org_id, v_role, true, now())
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END;
$$;

-- ─── 2. Data fix : corriger les fondateurs existants avec mauvais rôle ──────
-- Un utilisateur seul dans son organisation est son fondateur et doit être admin.
-- Ne touche pas les orgs qui ont déjà au moins un admin.

UPDATE public.user_roles
SET role = 'admin'::public.app_role
WHERE role NOT IN ('admin'::public.app_role, 'super_admin'::public.app_role)
  AND organization_id IN (
    -- Orgs où il n'y a qu'un seul membre (= forcément le fondateur)
    SELECT organization_id FROM public.user_roles
    GROUP BY organization_id
    HAVING COUNT(*) = 1
  );
