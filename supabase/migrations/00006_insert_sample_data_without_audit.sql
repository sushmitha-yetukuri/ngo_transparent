-- Temporarily disable audit triggers
ALTER TABLE public.ngos DISABLE TRIGGER audit_ngos;
ALTER TABLE public.donations DISABLE TRIGGER audit_donations;
ALTER TABLE public.expense_allocations DISABLE TRIGGER audit_expense_allocations;
ALTER TABLE public.projects DISABLE TRIGGER audit_projects;

-- Insert sample NGO users and profiles
DO $$
DECLARE
  ngo_user_1 UUID;
  ngo_user_2 UUID;
  ngo_user_3 UUID;
  ngo_user_4 UUID;
BEGIN
  -- Create NGO user profiles in auth.users
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, instance_id, aud, role)
  VALUES 
    (gen_random_uuid(), 'educationforall@miaoda.com', crypt('password123', gen_salt('bf')), NOW(), NOW(), NOW(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
    (gen_random_uuid(), 'healthfirst@miaoda.com', crypt('password123', gen_salt('bf')), NOW(), NOW(), NOW(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
    (gen_random_uuid(), 'greenearth@miaoda.com', crypt('password123', gen_salt('bf')), NOW(), NOW(), NOW(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
    (gen_random_uuid(), 'womenempowerment@miaoda.com', crypt('password123', gen_salt('bf')), NOW(), NOW(), NOW(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated');

  -- Insert profiles for NGO users
  INSERT INTO public.profiles (id, email, role)
  SELECT id, email, 'ngo'::public.user_role
  FROM auth.users
  WHERE email IN ('educationforall@miaoda.com', 'healthfirst@miaoda.com', 'greenearth@miaoda.com', 'womenempowerment@miaoda.com');

  -- Insert donor user profiles
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, instance_id, aud, role)
  VALUES 
    (gen_random_uuid(), 'donor1@miaoda.com', crypt('password123', gen_salt('bf')), NOW(), NOW(), NOW(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
    (gen_random_uuid(), 'donor2@miaoda.com', crypt('password123', gen_salt('bf')), NOW(), NOW(), NOW(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
    (gen_random_uuid(), 'donor3@miaoda.com', crypt('password123', gen_salt('bf')), NOW(), NOW(), NOW(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated'),
    (gen_random_uuid(), 'donor4@miaoda.com', crypt('password123', gen_salt('bf')), NOW(), NOW(), NOW(), '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated');

  -- Insert profiles for donor users
  INSERT INTO public.profiles (id, email, role)
  SELECT id, email, 'donor'::public.user_role
  FROM auth.users
  WHERE email IN ('donor1@miaoda.com', 'donor2@miaoda.com', 'donor3@miaoda.com', 'donor4@miaoda.com');
END $$;

-- Insert 4 NGOs with different sectors
INSERT INTO public.ngos (user_id, ngo_name, registration_number, year_established, working_sectors, pan, certificate_12a_url, certificate_80g_url, gst_number, bank_account_number, bank_ifsc, upi_id, verification_status, transparency_score, risk_category)
SELECT 
  p.id,
  CASE 
    WHEN p.email = 'educationforall@miaoda.com' THEN 'Education For All Foundation'
    WHEN p.email = 'healthfirst@miaoda.com' THEN 'Health First Initiative'
    WHEN p.email = 'greenearth@miaoda.com' THEN 'Green Earth Conservation'
    WHEN p.email = 'womenempowerment@miaoda.com' THEN 'Women Empowerment Trust'
  END,
  CASE 
    WHEN p.email = 'educationforall@miaoda.com' THEN 'NGO/2018/001234'
    WHEN p.email = 'healthfirst@miaoda.com' THEN 'NGO/2019/005678'
    WHEN p.email = 'greenearth@miaoda.com' THEN 'NGO/2017/009012'
    WHEN p.email = 'womenempowerment@miaoda.com' THEN 'NGO/2020/003456'
  END,
  CASE 
    WHEN p.email = 'educationforall@miaoda.com' THEN 2018
    WHEN p.email = 'healthfirst@miaoda.com' THEN 2019
    WHEN p.email = 'greenearth@miaoda.com' THEN 2017
    WHEN p.email = 'womenempowerment@miaoda.com' THEN 2020
  END,
  CASE 
    WHEN p.email = 'educationforall@miaoda.com' THEN ARRAY['Education', 'Child Welfare', 'Rural Development']
    WHEN p.email = 'healthfirst@miaoda.com' THEN ARRAY['Health', 'Child Welfare', 'Women Empowerment']
    WHEN p.email = 'greenearth@miaoda.com' THEN ARRAY['Environment', 'Rural Development', 'Education']
    WHEN p.email = 'womenempowerment@miaoda.com' THEN ARRAY['Women Empowerment', 'Education', 'Health']
  END,
  CASE 
    WHEN p.email = 'educationforall@miaoda.com' THEN 'ABCDE1234F'
    WHEN p.email = 'healthfirst@miaoda.com' THEN 'FGHIJ5678K'
    WHEN p.email = 'greenearth@miaoda.com' THEN 'LMNOP9012Q'
    WHEN p.email = 'womenempowerment@miaoda.com' THEN 'RSTUV3456W'
  END,
  'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_3ea4f6b7-41c4-4dfc-8408-2a395ec4dab6.jpg',
  'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_6005c2fb-5984-4242-9ef3-c649caf609fc.jpg',
  CASE 
    WHEN p.email = 'educationforall@miaoda.com' THEN '29ABCDE1234F1Z5'
    WHEN p.email = 'healthfirst@miaoda.com' THEN '27FGHIJ5678K1Z8'
    WHEN p.email = 'greenearth@miaoda.com' THEN NULL
    WHEN p.email = 'womenempowerment@miaoda.com' THEN '29RSTUV3456W1Z2'
  END,
  CASE 
    WHEN p.email = 'educationforall@miaoda.com' THEN '1234567890123456'
    WHEN p.email = 'healthfirst@miaoda.com' THEN '2345678901234567'
    WHEN p.email = 'greenearth@miaoda.com' THEN '3456789012345678'
    WHEN p.email = 'womenempowerment@miaoda.com' THEN '4567890123456789'
  END,
  CASE 
    WHEN p.email = 'educationforall@miaoda.com' THEN 'SBIN0001234'
    WHEN p.email = 'healthfirst@miaoda.com' THEN 'HDFC0002345'
    WHEN p.email = 'greenearth@miaoda.com' THEN 'ICIC0003456'
    WHEN p.email = 'womenempowerment@miaoda.com' THEN 'AXIS0004567'
  END,
  CASE 
    WHEN p.email = 'educationforall@miaoda.com' THEN 'educationforall@upi'
    WHEN p.email = 'healthfirst@miaoda.com' THEN 'healthfirst@upi'
    WHEN p.email = 'greenearth@miaoda.com' THEN 'greenearth@upi'
    WHEN p.email = 'womenempowerment@miaoda.com' THEN 'womenempowerment@upi'
  END,
  'approved'::public.verification_status,
  CASE 
    WHEN p.email = 'educationforall@miaoda.com' THEN 92
    WHEN p.email = 'healthfirst@miaoda.com' THEN 88
    WHEN p.email = 'greenearth@miaoda.com' THEN 85
    WHEN p.email = 'womenempowerment@miaoda.com' THEN 90
  END,
  'low'::public.risk_category
FROM public.profiles p
WHERE p.email IN ('educationforall@miaoda.com', 'healthfirst@miaoda.com', 'greenearth@miaoda.com', 'womenempowerment@miaoda.com')
  AND p.role = 'ngo'::public.user_role;

-- Re-enable audit triggers
ALTER TABLE public.ngos ENABLE TRIGGER audit_ngos;
ALTER TABLE public.donations ENABLE TRIGGER audit_donations;
ALTER TABLE public.expense_allocations ENABLE TRIGGER audit_expense_allocations;
ALTER TABLE public.projects ENABLE TRIGGER audit_projects;