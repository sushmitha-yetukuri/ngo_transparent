import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { NGO } from '@/types/index';
import { Building2, Calendar, Award } from 'lucide-react';
import TransparencyScoreBadge from './TransparencyScoreBadge';
import RiskBadge from './RiskBadge';

interface NGOCardProps {
  ngo: NGO;
}

export default function NGOCard({ ngo }: NGOCardProps) {
  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg line-clamp-2">{ngo.ngo_name}</CardTitle>
          <Badge variant={ngo.verification_status === 'approved' ? 'default' : 'secondary'}>
            {ngo.verification_status}
          </Badge>
        </div>
        <CardDescription className="flex items-center gap-1 text-sm">
          <Building2 className="h-3 w-3" />
          Reg: {ngo.registration_number}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-grow space-y-4">
        <div className="flex flex-wrap gap-2">
          {ngo.working_sectors.slice(0, 3).map((sector) => (
            <Badge key={sector} variant="outline" className="text-xs">
              {sector}
            </Badge>
          ))}
          {ngo.working_sectors.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{ngo.working_sectors.length - 3} more
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-3 w-3" />
          Established {ngo.year_established}
        </div>

        <div className="flex items-center gap-2">
          <TransparencyScoreBadge score={ngo.transparency_score} />
          <RiskBadge risk={ngo.risk_category} />
        </div>
      </CardContent>

      <CardFooter>
        <Button asChild className="w-full" variant="outline">
          <Link to={`/ngos/${ngo.id}`}>View Profile</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
