-- Create donation status enum
CREATE TYPE public.donation_status AS ENUM ('pending_allocation', 'in_progress', 'completed');

-- Create expense status enum
CREATE TYPE public.expense_status AS ENUM ('pending', 'approved', 'rejected');

-- Create donations table
CREATE TABLE public.donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_id TEXT NOT NULL UNIQUE,
  donor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  ngo_id UUID NOT NULL REFERENCES public.ngos(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
  donation_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  status public.donation_status NOT NULL DEFAULT 'pending_allocation'::public.donation_status,
  remaining_balance DECIMAL(12, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create expense allocations table
CREATE TABLE public.expense_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donation_id UUID NOT NULL REFERENCES public.donations(id) ON DELETE CASCADE,
  expense_category TEXT NOT NULL,
  allocated_amount DECIMAL(12, 2) NOT NULL CHECK (allocated_amount > 0),
  expense_description TEXT NOT NULL,
  vendor_name TEXT NOT NULL,
  expense_date DATE NOT NULL,
  invoice_url TEXT NOT NULL,
  payment_proof_url TEXT NOT NULL,
  beneficiary_proof_url TEXT,
  status public.expense_status NOT NULL DEFAULT 'pending'::public.expense_status,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add indexes
CREATE INDEX idx_donations_donor_id ON public.donations(donor_id);
CREATE INDEX idx_donations_ngo_id ON public.donations(ngo_id);
CREATE INDEX idx_donations_project_id ON public.donations(project_id);
CREATE INDEX idx_donations_donation_id ON public.donations(donation_id);
CREATE INDEX idx_donations_status ON public.donations(status);
CREATE INDEX idx_expense_allocations_donation_id ON public.expense_allocations(donation_id);
CREATE INDEX idx_expense_allocations_vendor_name ON public.expense_allocations(vendor_name);
CREATE INDEX idx_expense_allocations_expense_date ON public.expense_allocations(expense_date);

-- Enable RLS
ALTER TABLE public.donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expense_allocations ENABLE ROW LEVEL SECURITY;

-- Donations policies
CREATE POLICY "Donors can view their own donations"
  ON public.donations
  FOR SELECT
  TO authenticated
  USING (donor_id = auth.uid());

CREATE POLICY "NGO users can view donations to their NGO"
  ON public.donations
  FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.ngos
    WHERE ngos.id = donations.ngo_id
    AND ngos.user_id = auth.uid()
  ));

CREATE POLICY "Authenticated users can create donations"
  ON public.donations
  FOR INSERT
  TO authenticated
  WITH CHECK (donor_id = auth.uid());

CREATE POLICY "NGO users can update donations to their NGO"
  ON public.donations
  FOR UPDATE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.ngos
    WHERE ngos.id = donations.ngo_id
    AND ngos.user_id = auth.uid()
  ));

CREATE POLICY "Admins have full access to donations"
  ON public.donations
  FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Expense allocations policies
CREATE POLICY "Donors can view expenses for their donations"
  ON public.expense_allocations
  FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.donations
    WHERE donations.id = expense_allocations.donation_id
    AND donations.donor_id = auth.uid()
  ));

CREATE POLICY "NGO users can manage expenses for their donations"
  ON public.expense_allocations
  FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.donations d
    JOIN public.ngos n ON n.id = d.ngo_id
    WHERE d.id = expense_allocations.donation_id
    AND n.user_id = auth.uid()
  ));

CREATE POLICY "Admins have full access to expense allocations"
  ON public.expense_allocations
  FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Add updated_at triggers
CREATE TRIGGER update_donations_updated_at
  BEFORE UPDATE ON public.donations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_expense_allocations_updated_at
  BEFORE UPDATE ON public.expense_allocations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to generate unique donation ID
CREATE OR REPLACE FUNCTION public.generate_donation_id()
RETURNS TEXT AS $$
BEGIN
  RETURN 'DON-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

-- Function to update donation status based on allocations
CREATE OR REPLACE FUNCTION public.update_donation_status()
RETURNS TRIGGER AS $$
DECLARE
  total_allocated DECIMAL(12, 2);
  donation_amount DECIMAL(12, 2);
  new_remaining DECIMAL(12, 2);
BEGIN
  -- Get donation amount
  SELECT amount INTO donation_amount
  FROM public.donations
  WHERE id = NEW.donation_id;

  -- Calculate total allocated
  SELECT COALESCE(SUM(allocated_amount), 0) INTO total_allocated
  FROM public.expense_allocations
  WHERE donation_id = NEW.donation_id;

  -- Calculate remaining balance
  new_remaining := donation_amount - total_allocated;

  -- Update donation
  UPDATE public.donations
  SET 
    remaining_balance = new_remaining,
    status = CASE
      WHEN new_remaining = donation_amount THEN 'pending_allocation'::public.donation_status
      WHEN new_remaining > 0 THEN 'in_progress'::public.donation_status
      ELSE 'completed'::public.donation_status
    END
  WHERE id = NEW.donation_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update donation status when expense is added/updated
CREATE TRIGGER update_donation_status_on_expense
  AFTER INSERT OR UPDATE ON public.expense_allocations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_donation_status();