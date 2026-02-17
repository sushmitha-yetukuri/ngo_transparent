import { Badge } from '@/components/ui/badge';
import type { DonationStatus, ExpenseStatus, VerificationStatus, ProjectStatus } from '@/types/index';

interface StatusBadgeProps {
  status: DonationStatus | ExpenseStatus | VerificationStatus | ProjectStatus;
  type: 'donation' | 'expense' | 'verification' | 'project';
}

export default function StatusBadge({ status, type }: StatusBadgeProps) {
  const getVariant = () => {
    if (type === 'donation') {
      switch (status as DonationStatus) {
        case 'completed':
          return 'default';
        case 'in_progress':
          return 'secondary';
        case 'pending_allocation':
          return 'outline';
      }
    }

    if (type === 'expense') {
      switch (status as ExpenseStatus) {
        case 'approved':
          return 'default';
        case 'pending':
          return 'secondary';
        case 'rejected':
          return 'destructive';
      }
    }

    if (type === 'verification') {
      switch (status as VerificationStatus) {
        case 'approved':
          return 'default';
        case 'pending':
          return 'secondary';
        case 'rejected':
          return 'destructive';
      }
    }

    if (type === 'project') {
      switch (status as ProjectStatus) {
        case 'active':
          return 'default';
        case 'completed':
          return 'secondary';
        case 'cancelled':
          return 'destructive';
      }
    }

    return 'outline';
  };

  const getLabel = () => {
    return status.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return <Badge variant={getVariant()}>{getLabel()}</Badge>;
}
