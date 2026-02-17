-- Create verification status enum
CREATE TYPE public.verification_status AS ENUM ('pending', 'approved', 'rejected');

-- Create risk category enum
CREATE TYPE public.risk_category AS ENUM ('low', 'medium', 'high');

-- Create NGOs table
CREATE TABLE public.ngos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  ngo_name TEXT NOT NULL,
  registration_number TEXT NOT NULL UNIQUE,
  year_established INTEGER NOT NULL,
  working_sectors TEXT[] NOT NULL,
  pan TEXT NOT NULL,
  certificate_12a_url TEXT,
  certificate_80g_url TEXT,
  gst_number TEXT,
  bank_account_number TEXT NOT NULL,
  bank_ifsc TEXT NOT NULL,
  upi_id TEXT,
  verification_status public.verification_status NOT NULL DEFAULT 'pending'::public.verification_status,
  transparency_score INTEGER DEFAULT 0 CHECK (transparency_score >= 0 AND transparency_score <= 100),
  risk_category public.risk_category DEFAULT 'low'::public.risk_category,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create NGO documents table
CREATE TABLE public.ngo_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ngo_id UUID NOT NULL REFERENCES public.ngos(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('audit_report', 'annual_report', 'certificate', 'other')),
  document_url TEXT NOT NULL,
  document_year INTEGER,
  version INTEGER NOT NULL DEFAULT 1,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create projects table
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ngo_id UUID NOT NULL REFERENCES public.ngos(id) ON DELETE CASCADE,
  project_name TEXT NOT NULL,
  project_description TEXT NOT NULL,
  target_amount DECIMAL(12, 2) NOT NULL CHECK (target_amount > 0),
  raised_amount DECIMAL(12, 2) NOT NULL DEFAULT 0 CHECK (raised_amount >= 0),
  start_date DATE NOT NULL,
  end_date DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add indexes
CREATE INDEX idx_ngos_user_id ON public.ngos(user_id);
CREATE INDEX idx_ngos_verification_status ON public.ngos(verification_status);
CREATE INDEX idx_ngo_documents_ngo_id ON public.ngo_documents(ngo_id);
CREATE INDEX idx_projects_ngo_id ON public.projects(ngo_id);
CREATE INDEX idx_projects_status ON public.projects(status);

-- Enable RLS
ALTER TABLE public.ngos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ngo_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- NGOs policies
CREATE POLICY "Anyone can view approved NGOs"
  ON public.ngos
  FOR SELECT
  USING (verification_status = 'approved'::public.verification_status);

CREATE POLICY "NGO users can view their own NGO"
  ON public.ngos
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "NGO users can insert their own NGO"
  ON public.ngos
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "NGO users can update their own NGO"
  ON public.ngos
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid() AND verification_status = 'pending'::public.verification_status);

CREATE POLICY "Admins have full access to NGOs"
  ON public.ngos
  FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- NGO documents policies
CREATE POLICY "Anyone can view documents of approved NGOs"
  ON public.ngo_documents
  FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.ngos
    WHERE ngos.id = ngo_documents.ngo_id
    AND ngos.verification_status = 'approved'::public.verification_status
  ));

CREATE POLICY "NGO users can manage their own documents"
  ON public.ngo_documents
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.ngos
    WHERE ngos.id = ngo_documents.ngo_id
    AND ngos.user_id = auth.uid()
  ));

CREATE POLICY "Admins have full access to documents"
  ON public.ngo_documents
  FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Projects policies
CREATE POLICY "Anyone can view projects of approved NGOs"
  ON public.projects
  FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.ngos
    WHERE ngos.id = projects.ngo_id
    AND ngos.verification_status = 'approved'::public.verification_status
  ));

CREATE POLICY "NGO users can manage their own projects"
  ON public.projects
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.ngos
    WHERE ngos.id = projects.ngo_id
    AND ngos.user_id = auth.uid()
  ));

CREATE POLICY "Admins have full access to projects"
  ON public.projects
  FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Add updated_at triggers
CREATE TRIGGER update_ngos_updated_at
  BEFORE UPDATE ON public.ngos
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();