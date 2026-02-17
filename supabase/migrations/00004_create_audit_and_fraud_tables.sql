-- Create audit logs table
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL CHECK (entity_type IN ('donation', 'ngo', 'expense', 'project', 'profile')),
  entity_id UUID NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('create', 'update', 'delete', 'approve', 'reject')),
  performed_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  old_value JSONB,
  new_value JSONB,
  ip_address TEXT
);

-- Create fraud detection alerts table
CREATE TABLE public.fraud_detection_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ngo_id UUID NOT NULL REFERENCES public.ngos(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('duplicate_invoice', 'suspicious_vendor', 'spending_spike', 'other')),
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  description TEXT NOT NULL,
  related_expense_ids UUID[],
  detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved BOOLEAN NOT NULL DEFAULT FALSE,
  resolved_at TIMESTAMPTZ,
  resolved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  resolution_notes TEXT
);

-- Add indexes
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_performed_by ON public.audit_logs(performed_by);
CREATE INDEX idx_audit_logs_timestamp ON public.audit_logs(timestamp DESC);
CREATE INDEX idx_fraud_alerts_ngo_id ON public.fraud_detection_alerts(ngo_id);
CREATE INDEX idx_fraud_alerts_resolved ON public.fraud_detection_alerts(resolved);
CREATE INDEX idx_fraud_alerts_severity ON public.fraud_detection_alerts(severity);

-- Enable RLS
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fraud_detection_alerts ENABLE ROW LEVEL SECURITY;

-- Audit logs policies
CREATE POLICY "Users can view audit logs for their own entities"
  ON public.audit_logs
  FOR SELECT
  TO authenticated
  USING (
    performed_by = auth.uid() OR
    (entity_type = 'donation' AND EXISTS (
      SELECT 1 FROM public.donations d
      WHERE d.id = audit_logs.entity_id
      AND (d.donor_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.ngos n
        WHERE n.id = d.ngo_id AND n.user_id = auth.uid()
      ))
    )) OR
    (entity_type = 'ngo' AND EXISTS (
      SELECT 1 FROM public.ngos n
      WHERE n.id = audit_logs.entity_id AND n.user_id = auth.uid()
    ))
  );

CREATE POLICY "Admins have full access to audit logs"
  ON public.audit_logs
  FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Fraud alerts policies
CREATE POLICY "NGO users can view alerts for their NGO"
  ON public.fraud_detection_alerts
  FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.ngos
    WHERE ngos.id = fraud_detection_alerts.ngo_id
    AND ngos.user_id = auth.uid()
  ));

CREATE POLICY "Admins have full access to fraud alerts"
  ON public.fraud_detection_alerts
  FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Function to log audit trail
CREATE OR REPLACE FUNCTION public.log_audit_trail()
RETURNS TRIGGER AS $$
DECLARE
  entity_type_val TEXT;
  action_type_val TEXT;
BEGIN
  -- Determine entity type from table name
  entity_type_val := TG_TABLE_NAME;
  
  -- Determine action type
  IF TG_OP = 'INSERT' THEN
    action_type_val := 'create';
  ELSIF TG_OP = 'UPDATE' THEN
    action_type_val := 'update';
  ELSIF TG_OP = 'DELETE' THEN
    action_type_val := 'delete';
  END IF;

  -- Insert audit log
  INSERT INTO public.audit_logs (
    entity_type,
    entity_id,
    action_type,
    performed_by,
    old_value,
    new_value
  ) VALUES (
    CASE
      WHEN entity_type_val = 'donations' THEN 'donation'
      WHEN entity_type_val = 'ngos' THEN 'ngo'
      WHEN entity_type_val = 'expense_allocations' THEN 'expense'
      WHEN entity_type_val = 'projects' THEN 'project'
      WHEN entity_type_val = 'profiles' THEN 'profile'
      ELSE entity_type_val
    END,
    COALESCE(NEW.id, OLD.id),
    action_type_val,
    auth.uid(),
    CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE to_jsonb(OLD) END,
    CASE WHEN TG_OP = 'DELETE' THEN NULL ELSE to_jsonb(NEW) END
  );

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add audit triggers to key tables
CREATE TRIGGER audit_ngos
  AFTER INSERT OR UPDATE OR DELETE ON public.ngos
  FOR EACH ROW
  EXECUTE FUNCTION public.log_audit_trail();

CREATE TRIGGER audit_donations
  AFTER INSERT OR UPDATE OR DELETE ON public.donations
  FOR EACH ROW
  EXECUTE FUNCTION public.log_audit_trail();

CREATE TRIGGER audit_expense_allocations
  AFTER INSERT OR UPDATE OR DELETE ON public.expense_allocations
  FOR EACH ROW
  EXECUTE FUNCTION public.log_audit_trail();

CREATE TRIGGER audit_projects
  AFTER INSERT OR UPDATE OR DELETE ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.log_audit_trail();