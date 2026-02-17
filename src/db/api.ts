import { supabase } from './supabase';
import type {
  Profile,
  NGO,
  NGODocument,
  Project,
  Donation,
  ExpenseAllocation,
  AuditLog,
  FraudDetectionAlert,
  DonationWithDetails,
  ProjectWithNGO,
  NGOWithProjects,
} from '@/types/index';

// Profile APIs
export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
  return data;
}

export async function updateProfile(userId: string, updates: Partial<Profile>) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .maybeSingle();

  return { data, error };
}

export async function getAllProfiles(limit = 50, offset = 0) {
  const { data, error, count } = await supabase
    .from('profiles')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  return { data: data || [], error, count: count || 0 };
}

// NGO APIs
export async function createNGO(ngoData: Omit<NGO, 'id' | 'created_at' | 'updated_at' | 'verification_status' | 'transparency_score' | 'risk_category' | 'rejection_reason'>) {
  const { data, error } = await supabase
    .from('ngos')
    .insert(ngoData)
    .select()
    .maybeSingle();

  return { data, error };
}

export async function getNGOByUserId(userId: string): Promise<NGO | null> {
  const { data, error } = await supabase
    .from('ngos')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching NGO:', error);
    return null;
  }
  return data;
}

export async function getNGOById(ngoId: string): Promise<NGOWithProjects | null> {
  const { data, error } = await supabase
    .from('ngos')
    .select(`
      *,
      projects (*),
      ngo_documents (*)
    `)
    .eq('id', ngoId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching NGO:', error);
    return null;
  }
  return data;
}

export async function getAllNGOs(filters?: { verification_status?: string }, limit = 50, offset = 0) {
  let query = supabase
    .from('ngos')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false });

  if (filters?.verification_status) {
    query = query.eq('verification_status', filters.verification_status);
  }

  const { data, error, count } = await query.range(offset, offset + limit - 1);

  return { data: data || [], error, count: count || 0 };
}

export async function updateNGO(ngoId: string, updates: Partial<NGO>) {
  const { data, error } = await supabase
    .from('ngos')
    .update(updates)
    .eq('id', ngoId)
    .select()
    .maybeSingle();

  return { data, error };
}

export async function verifyNGO(ngoId: string, status: 'approved' | 'rejected', rejectionReason?: string) {
  const updates: any = { verification_status: status };
  if (status === 'rejected' && rejectionReason) {
    updates.rejection_reason = rejectionReason;
  }

  return updateNGO(ngoId, updates);
}

// NGO Documents APIs
export async function uploadNGODocument(documentData: Omit<NGODocument, 'id' | 'uploaded_at' | 'version'>) {
  const { data: existingDocs } = await supabase
    .from('ngo_documents')
    .select('version')
    .eq('ngo_id', documentData.ngo_id)
    .eq('document_type', documentData.document_type)
    .order('version', { ascending: false })
    .limit(1);

  const version = existingDocs && existingDocs.length > 0 ? existingDocs[0].version + 1 : 1;

  const { data, error } = await supabase
    .from('ngo_documents')
    .insert({ ...documentData, version })
    .select()
    .maybeSingle();

  return { data, error };
}

export async function getNGODocuments(ngoId: string) {
  const { data, error } = await supabase
    .from('ngo_documents')
    .select('*')
    .eq('ngo_id', ngoId)
    .order('uploaded_at', { ascending: false });

  return { data: data || [], error };
}

// Project APIs
export async function createProject(projectData: Omit<Project, 'id' | 'created_at' | 'updated_at' | 'raised_amount' | 'status'>) {
  const { data, error } = await supabase
    .from('projects')
    .insert(projectData)
    .select()
    .maybeSingle();

  return { data, error };
}

export async function getProjectsByNGO(ngoId: string) {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('ngo_id', ngoId)
    .order('created_at', { ascending: false });

  return { data: data || [], error };
}

export async function getAllProjects(limit = 50, offset = 0) {
  const { data, error, count } = await supabase
    .from('projects')
    .select(`
      *,
      ngo:ngos (*)
    `, { count: 'exact' })
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  return { data: data || [], error, count: count || 0 };
}

export async function getProjectById(projectId: string): Promise<ProjectWithNGO | null> {
  const { data, error } = await supabase
    .from('projects')
    .select(`
      *,
      ngo:ngos (*)
    `)
    .eq('id', projectId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching project:', error);
    return null;
  }
  return data;
}

export async function updateProject(projectId: string, updates: Partial<Project>) {
  const { data, error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', projectId)
    .select()
    .maybeSingle();

  return { data, error };
}

// Donation APIs
export async function createDonation(donationData: {
  donor_id: string;
  ngo_id: string;
  project_id: string;
  amount: number;
}) {
  const { data: donationIdData } = await supabase.rpc('generate_donation_id');
  const donationId = donationIdData || `DON-${Date.now()}`;

  const { data, error } = await supabase
    .from('donations')
    .insert({
      ...donationData,
      donation_id: donationId,
      remaining_balance: donationData.amount,
    })
    .select()
    .maybeSingle();

  if (!error && data) {
    await supabase
      .from('projects')
      .update({
        raised_amount: supabase.rpc('increment', { x: donationData.amount }),
      })
      .eq('id', donationData.project_id);
  }

  return { data, error };
}

export async function getDonationsByDonor(donorId: string, limit = 50, offset = 0) {
  const { data, error, count } = await supabase
    .from('donations')
    .select(`
      *,
      ngo:ngos (*),
      project:projects (*),
      expense_allocations (*)
    `, { count: 'exact' })
    .eq('donor_id', donorId)
    .order('donation_date', { ascending: false })
    .range(offset, offset + limit - 1);

  return { data: data || [], error, count: count || 0 };
}

export async function getDonationsByNGO(ngoId: string, limit = 50, offset = 0) {
  const { data, error, count } = await supabase
    .from('donations')
    .select(`
      *,
      donor:profiles!donations_donor_id_fkey (*),
      project:projects (*),
      expense_allocations (*)
    `, { count: 'exact' })
    .eq('ngo_id', ngoId)
    .order('donation_date', { ascending: false })
    .range(offset, offset + limit - 1);

  return { data: data || [], error, count: count || 0 };
}

export async function getDonationById(donationId: string): Promise<DonationWithDetails | null> {
  const { data, error } = await supabase
    .from('donations')
    .select(`
      *,
      ngo:ngos (*),
      project:projects (*),
      donor:profiles!donations_donor_id_fkey (*),
      expense_allocations (*)
    `)
    .eq('id', donationId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching donation:', error);
    return null;
  }
  return data;
}

export async function getDonationByDonationId(donationId: string): Promise<DonationWithDetails | null> {
  const { data, error } = await supabase
    .from('donations')
    .select(`
      *,
      ngo:ngos (*),
      project:projects (*),
      donor:profiles!donations_donor_id_fkey (*),
      expense_allocations (*)
    `)
    .eq('donation_id', donationId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching donation:', error);
    return null;
  }
  return data;
}

// Expense Allocation APIs
export async function createExpenseAllocation(expenseData: Omit<ExpenseAllocation, 'id' | 'created_at' | 'updated_at' | 'status'>) {
  const { data, error } = await supabase
    .from('expense_allocations')
    .insert(expenseData)
    .select()
    .maybeSingle();

  return { data, error };
}

export async function getExpensesByDonation(donationId: string) {
  const { data, error } = await supabase
    .from('expense_allocations')
    .select('*')
    .eq('donation_id', donationId)
    .order('created_at', { ascending: false });

  return { data: data || [], error };
}

export async function updateExpenseAllocation(expenseId: string, updates: Partial<ExpenseAllocation>) {
  const { data, error } = await supabase
    .from('expense_allocations')
    .update(updates)
    .eq('id', expenseId)
    .select()
    .maybeSingle();

  return { data, error };
}

// Audit Log APIs
export async function getAuditLogs(entityType: string, entityId: string) {
  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .eq('entity_type', entityType)
    .eq('entity_id', entityId)
    .order('timestamp', { ascending: false });

  return { data: data || [], error };
}

// Fraud Detection APIs
export async function runFraudDetection(ngoId: string, expenseId?: string) {
  const { data, error } = await supabase.functions.invoke('detect-fraud', {
    body: { ngoId, expenseId },
  });

  if (error) {
    const errorMsg = await error?.context?.text();
    console.error('Edge function error in detect-fraud:', errorMsg || error?.message);
  }

  return { data, error };
}

export async function getFraudAlerts(ngoId?: string, resolved?: boolean) {
  let query = supabase
    .from('fraud_detection_alerts')
    .select('*')
    .order('detected_at', { ascending: false });

  if (ngoId) {
    query = query.eq('ngo_id', ngoId);
  }

  if (resolved !== undefined) {
    query = query.eq('resolved', resolved);
  }

  const { data, error } = await query;

  return { data: data || [], error };
}

export async function resolveFraudAlert(alertId: string, resolvedBy: string, resolutionNotes: string) {
  const { data, error } = await supabase
    .from('fraud_detection_alerts')
    .update({
      resolved: true,
      resolved_at: new Date().toISOString(),
      resolved_by: resolvedBy,
      resolution_notes: resolutionNotes,
    })
    .eq('id', alertId)
    .select()
    .maybeSingle();

  return { data, error };
}

// Dashboard Statistics
export async function getDonorDashboardStats(donorId: string) {
  const { data: donations } = await supabase
    .from('donations')
    .select('amount, status')
    .eq('donor_id', donorId);

  const totalDonated = donations?.reduce((sum, d) => sum + Number(d.amount), 0) || 0;
  const activeDonations = donations?.filter(d => d.status !== 'completed').length || 0;
  const completedDonations = donations?.filter(d => d.status === 'completed').length || 0;

  return {
    totalDonated,
    totalDonations: donations?.length || 0,
    activeDonations,
    completedDonations,
  };
}

export async function getNGODashboardStats(ngoId: string) {
  const { data: donations } = await supabase
    .from('donations')
    .select('amount')
    .eq('ngo_id', ngoId);

  const { data: projects } = await supabase
    .from('projects')
    .select('status')
    .eq('ngo_id', ngoId);

  const totalReceived = donations?.reduce((sum, d) => sum + Number(d.amount), 0) || 0;
  const activeProjects = projects?.filter(p => p.status === 'active').length || 0;

  return {
    totalReceived,
    totalDonations: donations?.length || 0,
    totalProjects: projects?.length || 0,
    activeProjects,
  };
}

export async function getAdminDashboardStats() {
  const { count: totalNGOs } = await supabase
    .from('ngos')
    .select('*', { count: 'exact', head: true });

  const { count: pendingNGOs } = await supabase
    .from('ngos')
    .select('*', { count: 'exact', head: true })
    .eq('verification_status', 'pending');

  const { count: totalDonations } = await supabase
    .from('donations')
    .select('*', { count: 'exact', head: true });

  const { data: donations } = await supabase
    .from('donations')
    .select('amount');

  const totalAmount = donations?.reduce((sum, d) => sum + Number(d.amount), 0) || 0;

  const { count: unresolvedAlerts } = await supabase
    .from('fraud_detection_alerts')
    .select('*', { count: 'exact', head: true })
    .eq('resolved', false);

  return {
    totalNGOs: totalNGOs || 0,
    pendingNGOs: pendingNGOs || 0,
    totalDonations: totalDonations || 0,
    totalAmount,
    unresolvedAlerts: unresolvedAlerts || 0,
  };
}
