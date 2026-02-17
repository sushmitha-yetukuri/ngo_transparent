import { Badge } from '@/components/ui/badge';
import type { RiskCategory } from '@/types/index';
import { Shield, AlertTriangle, AlertOctagon } from 'lucide-react';

interface RiskBadgeProps {
  risk: RiskCategory;
  showIcon?: boolean;
}

export default function RiskBadge({ risk, showIcon = true }: RiskBadgeProps) {
  const getVariant = () => {
    switch (risk) {
      case 'low':
        return 'default';
      case 'medium':
        return 'secondary';
      case 'high':
        return 'destructive';
    }
  };

  const getIcon = () => {
    switch (risk) {
      case 'low':
        return <Shield className="h-3 w-3" />;
      case 'medium':
        return <AlertTriangle className="h-3 w-3" />;
      case 'high':
        return <AlertOctagon className="h-3 w-3" />;
    }
  };

  return (
    <Badge variant={getVariant()} className="flex items-center gap-1">
      {showIcon && getIcon()}
      {risk.toUpperCase()} Risk
    </Badge>
  );
}
