-- Temporarily disable audit triggers
ALTER TABLE public.projects DISABLE TRIGGER audit_projects;
ALTER TABLE public.donations DISABLE TRIGGER audit_donations;
ALTER TABLE public.expense_allocations DISABLE TRIGGER audit_expense_allocations;

-- Disable donation status update trigger temporarily
ALTER TABLE public.expense_allocations DISABLE TRIGGER update_donation_status_on_expense;

-- Insert 4 projects for each NGO
WITH ngo_data AS (
  SELECT id, ngo_name, ROW_NUMBER() OVER (ORDER BY ngo_name) as ngo_num
  FROM public.ngos
)
INSERT INTO public.projects (ngo_id, project_name, project_description, target_amount, raised_amount, start_date, end_date, status)
SELECT 
  nd.id,
  CASE nd.ngo_name
    WHEN 'Education For All Foundation' THEN 
      CASE s.num
        WHEN 1 THEN 'Rural School Infrastructure Development'
        WHEN 2 THEN 'Digital Learning Initiative'
        WHEN 3 THEN 'Teacher Training Program'
        WHEN 4 THEN 'Scholarship Fund for Underprivileged Students'
      END
    WHEN 'Health First Initiative' THEN 
      CASE s.num
        WHEN 1 THEN 'Mobile Health Clinic Program'
        WHEN 2 THEN 'Maternal Health Awareness Campaign'
        WHEN 3 THEN 'Clean Water and Sanitation Project'
        WHEN 4 THEN 'Nutrition Support for Children'
      END
    WHEN 'Green Earth Conservation' THEN 
      CASE s.num
        WHEN 1 THEN 'Urban Tree Plantation Drive'
        WHEN 2 THEN 'Plastic Waste Management Initiative'
        WHEN 3 THEN 'Renewable Energy for Villages'
        WHEN 4 THEN 'Wildlife Conservation Program'
      END
    WHEN 'Women Empowerment Trust' THEN 
      CASE s.num
        WHEN 1 THEN 'Women Skill Development Center'
        WHEN 2 THEN 'Microfinance for Women Entrepreneurs'
        WHEN 3 THEN 'Girls Education Support Program'
        WHEN 4 THEN 'Women Safety and Legal Aid'
      END
  END,
  CASE nd.ngo_name
    WHEN 'Education For All Foundation' THEN 
      CASE s.num
        WHEN 1 THEN 'Building and renovating school infrastructure in rural areas to provide quality education facilities for underprivileged children.'
        WHEN 2 THEN 'Providing digital devices and internet connectivity to schools in remote areas to enable modern learning methods.'
        WHEN 3 THEN 'Comprehensive training program for teachers to improve teaching methodologies and student engagement.'
        WHEN 4 THEN 'Financial assistance for meritorious students from economically disadvantaged backgrounds to pursue higher education.'
      END
    WHEN 'Health First Initiative' THEN 
      CASE s.num
        WHEN 1 THEN 'Deploying mobile health units to provide medical services in remote and underserved communities.'
        WHEN 2 THEN 'Educating expecting mothers about prenatal care, nutrition, and safe delivery practices.'
        WHEN 3 THEN 'Installing water purification systems and building sanitation facilities in rural villages.'
        WHEN 4 THEN 'Providing nutritious meals and supplements to malnourished children in slum areas.'
      END
    WHEN 'Green Earth Conservation' THEN 
      CASE s.num
        WHEN 1 THEN 'Planting native trees in urban areas to combat air pollution and create green spaces for communities.'
        WHEN 2 THEN 'Establishing waste collection and recycling systems to reduce plastic pollution in cities.'
        WHEN 3 THEN 'Installing solar panels and biogas plants in villages to provide clean and sustainable energy.'
        WHEN 4 THEN 'Protecting endangered species and their habitats through conservation efforts and community engagement.'
      END
    WHEN 'Women Empowerment Trust' THEN 
      CASE s.num
        WHEN 1 THEN 'Training women in vocational skills like tailoring, handicrafts, and computer literacy to enhance employability.'
        WHEN 2 THEN 'Providing small loans and business training to women to start and grow their own enterprises.'
        WHEN 3 THEN 'Ensuring access to quality education for girls through scholarships, mentorship, and infrastructure support.'
        WHEN 4 THEN 'Offering legal counseling and support services to women facing domestic violence and discrimination.'
      END
  END,
  CASE s.num
    WHEN 1 THEN 50000
    WHEN 2 THEN 35000
    WHEN 3 THEN 25000
    WHEN 4 THEN 40000
  END,
  0,
  CURRENT_DATE - INTERVAL '6 months',
  CURRENT_DATE + INTERVAL '6 months',
  'active'
FROM ngo_data nd
CROSS JOIN (SELECT generate_series(1, 4) as num) s;

-- Insert donations with unique IDs
WITH donor_data AS (
  SELECT id, email, ROW_NUMBER() OVER (ORDER BY email) as donor_num
  FROM public.profiles
  WHERE role = 'donor'::public.user_role
),
project_data AS (
  SELECT id, ngo_id, ROW_NUMBER() OVER (ORDER BY created_at) as project_num
  FROM public.projects
),
donation_combinations AS (
  SELECT 
    dd.id as donor_id,
    pd.ngo_id,
    pd.id as project_id,
    ROW_NUMBER() OVER (ORDER BY dd.donor_num, pd.project_num) as seq_num,
    dd.donor_num,
    pd.project_num
  FROM donor_data dd
  CROSS JOIN project_data pd
)
INSERT INTO public.donations (donation_id, donor_id, ngo_id, project_id, amount, donation_date, status, remaining_balance)
SELECT 
  'DON-' || TO_CHAR(CURRENT_DATE - ((seq_num - 1) % 30) * INTERVAL '1 day', 'YYYYMMDD') || '-' || LPAD(seq_num::TEXT, 4, '0'),
  donor_id,
  ngo_id,
  project_id,
  CASE seq_num % 4
    WHEN 0 THEN 5000
    WHEN 1 THEN 3000
    WHEN 2 THEN 2000
    ELSE 1500
  END,
  CURRENT_DATE - ((seq_num - 1) % 30) * INTERVAL '1 day',
  CASE seq_num % 3
    WHEN 0 THEN 'completed'::public.donation_status
    WHEN 1 THEN 'in_progress'::public.donation_status
    ELSE 'pending_allocation'::public.donation_status
  END,
  CASE seq_num % 3
    WHEN 0 THEN 0
    WHEN 1 THEN 1000
    ELSE CASE seq_num % 4
      WHEN 0 THEN 5000
      WHEN 1 THEN 3000
      WHEN 2 THEN 2000
      ELSE 1500
    END
  END
FROM donation_combinations;

-- Insert expense allocations for completed and in-progress donations
WITH donation_data AS (
  SELECT id, amount, remaining_balance, donation_date, ngo_id,
    ROW_NUMBER() OVER (ORDER BY donation_date, id) as don_num
  FROM public.donations
  WHERE status IN ('completed'::public.donation_status, 'in_progress'::public.donation_status)
)
INSERT INTO public.expense_allocations (donation_id, expense_category, allocated_amount, expense_description, vendor_name, expense_date, invoice_url, payment_proof_url, beneficiary_proof_url, status)
SELECT 
  dd.id,
  CASE dd.don_num % 6
    WHEN 0 THEN 'Infrastructure'
    WHEN 1 THEN 'Equipment'
    WHEN 2 THEN 'Training'
    WHEN 3 THEN 'Materials'
    WHEN 4 THEN 'Services'
    ELSE 'Supplies'
  END,
  (dd.amount - dd.remaining_balance) / 2,
  CASE dd.don_num % 4
    WHEN 0 THEN 'Purchase of educational materials and supplies for project implementation'
    WHEN 1 THEN 'Payment for professional services and consultation fees'
    WHEN 2 THEN 'Equipment procurement and installation costs'
    ELSE 'Infrastructure development and maintenance expenses'
  END,
  CASE dd.don_num % 4
    WHEN 0 THEN 'ABC Suppliers Pvt Ltd'
    WHEN 1 THEN 'XYZ Services Inc'
    WHEN 2 THEN 'Global Equipment Co'
    ELSE 'Local Vendors Association'
  END,
  dd.donation_date + ((dd.don_num % 15) + 1) * INTERVAL '1 day',
  'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_7c4da473-2f8f-4379-9d38-6e8c1d769ae4.jpg',
  'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_c418324f-fe2c-4534-a6ca-5351338ea6fb.jpg',
  CASE dd.don_num % 2
    WHEN 0 THEN 'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_7c4da473-2f8f-4379-9d38-6e8c1d769ae4.jpg'
    ELSE NULL
  END,
  'approved'::public.expense_status
FROM donation_data dd;

-- Add second expense allocation for some completed donations
WITH donation_data AS (
  SELECT id, amount, remaining_balance, donation_date, ngo_id,
    ROW_NUMBER() OVER (ORDER BY donation_date, id) as don_num
  FROM public.donations
  WHERE status = 'completed'::public.donation_status
  AND (amount - remaining_balance) > 2000
  LIMIT 20
)
INSERT INTO public.expense_allocations (donation_id, expense_category, allocated_amount, expense_description, vendor_name, expense_date, invoice_url, payment_proof_url, beneficiary_proof_url, status)
SELECT 
  dd.id,
  CASE dd.don_num % 6
    WHEN 0 THEN 'Materials'
    WHEN 1 THEN 'Services'
    WHEN 2 THEN 'Supplies'
    WHEN 3 THEN 'Training'
    WHEN 4 THEN 'Equipment'
    ELSE 'Infrastructure'
  END,
  (dd.amount - dd.remaining_balance) / 2,
  CASE dd.don_num % 3
    WHEN 0 THEN 'Additional materials and resources for beneficiary support'
    WHEN 1 THEN 'Professional training and capacity building expenses'
    ELSE 'Operational costs and administrative support'
  END,
  CASE dd.don_num % 3
    WHEN 0 THEN 'Regional Suppliers Network'
    WHEN 1 THEN 'Professional Services Group'
    ELSE 'Community Vendors Cooperative'
  END,
  dd.donation_date + ((dd.don_num % 20) + 5) * INTERVAL '1 day',
  'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_7c4da473-2f8f-4379-9d38-6e8c1d769ae4.jpg',
  'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_c418324f-fe2c-4534-a6ca-5351338ea6fb.jpg',
  'https://miaoda-site-img.s3cdn.medo.dev/images/KLing_7c4da473-2f8f-4379-9d38-6e8c1d769ae4.jpg',
  'approved'::public.expense_status
FROM donation_data dd;

-- Update project raised amounts based on donations
UPDATE public.projects p
SET raised_amount = COALESCE((
  SELECT SUM(d.amount)
  FROM public.donations d
  WHERE d.project_id = p.id
), 0);

-- Re-enable triggers
ALTER TABLE public.projects ENABLE TRIGGER audit_projects;
ALTER TABLE public.donations ENABLE TRIGGER audit_donations;
ALTER TABLE public.expense_allocations ENABLE TRIGGER audit_expense_allocations;
ALTER TABLE public.expense_allocations ENABLE TRIGGER update_donation_status_on_expense;