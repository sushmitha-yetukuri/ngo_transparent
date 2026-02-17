export type UserRole = 'donor' | 'ngo' | 'admin';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';
export type RiskCategory = 'low' | 'medium' | 'high';
export type DonationStatus = 'pending_allocation' | 'in_progress' | 'completed';
export type ExpenseStatus = 'pending' | 'approved' | 'rejected';
export type ProjectStatus = 'active' | 'completed' | 'cancelled';
export type AlertType = 'duplicate_invoice' | 'suspicious_vendor' | 'spending_spike' | 'other';
export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface Profile {
  id: string;
  email: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface NGO {
  id: string;
  user_id: string;
  ngo_name: string;
  registration_number: string;
  year_established: number;
  working_sectors: string[];
  pan: string;
  certificate_12a_url: string | null;
  certificate_80g_url: string | null;
  gst_number: string | null;
  bank_account_number: string;
  bank_ifsc: string;
  upi_id: string | null;
  verification_status: VerificationStatus;
  transparency_score: number;
  risk_category: RiskCategory;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface NGODocument {
  id: string;
  ngo_id: string;
  document_type: 'audit_report' | 'annual_report' | 'certificate' | 'other';
  document_url: string;
  document_year: number | null;
  version: number;
  uploaded_at: string;
}

export interface Project {
  id: string;
  ngo_id: string;
  project_name: string;
  project_description: string;
  target_amount: number;
  raised_amount: number;
  start_date: string;
  end_date: string | null;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}

export interface Donation {
  id: string;
  donation_id: string;
  donor_id: string;
  ngo_id: string;
  project_id: string;
  amount: number;
  donation_date: string;
  status: DonationStatus;
  remaining_balance: number;
  created_at: string;
  updated_at: string;
}

export interface ExpenseAllocation {
  id: string;
  donation_id: string;
  expense_category: string;
  allocated_amount: number;
  expense_description: string;
  vendor_name: string;
  expense_date: string;
  invoice_url: string;
  payment_proof_url: string;
  beneficiary_proof_url: string | null;
  status: ExpenseStatus;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  entity_type: 'donation' | 'ngo' | 'expense' | 'project' | 'profile';
  entity_id: string;
  action_type: 'create' | 'update' | 'delete' | 'approve' | 'reject';
  performed_by: string;
  timestamp: string;
  old_value: any;
  new_value: any;
  ip_address: string | null;
}

export interface FraudDetectionAlert {
  id: string;
  ngo_id: string;
  alert_type: AlertType;
  severity: AlertSeverity;
  description: string;
  related_expense_ids: string[] | null;
  detected_at: string;
  resolved: boolean;
  resolved_at: string | null;
  resolved_by: string | null;
  resolution_notes: string | null;
}

// Extended types with relations
export interface DonationWithDetails extends Donation {
  ngo?: NGO;
  project?: Project;
  donor?: Profile;
  expense_allocations?: ExpenseAllocation[];
}

export interface ProjectWithNGO extends Project {
  ngo?: NGO;
}

export interface NGOWithProjects extends NGO {
  projects?: Project[];
  ngo_documents?: NGODocument[];
}

export interface ExpenseWithDonation extends ExpenseAllocation {
  donation?: Donation;
}
