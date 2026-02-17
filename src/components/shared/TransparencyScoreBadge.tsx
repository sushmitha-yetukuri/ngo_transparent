import { Badge } from '@/components/ui/badge';
import { Award } from 'lucide-react';

interface TransparencyScoreBadgeProps {
  score: number;
  showLabel?: boolean;
}

export default function TransparencyScoreBadge({ score, showLabel = true }: TransparencyScoreBadgeProps) {
  const getVariant = () => {
    if (score >= 80) return 'default';
    if (score >= 50) return 'secondary';
    return 'destructive';
  };

  const getColor = () => {
    if (score >= 80) return 'text-success';
    if (score >= 50) return 'text-warning';
    return 'text-destructive';
  };

  return (
    <Badge variant={getVariant()} className="flex items-center gap-1">
      <Award className="h-3 w-3" />
      {showLabel && 'Score: '}
      <span className={getColor()}>{score}/100</span>
    </Badge>
  );
}
