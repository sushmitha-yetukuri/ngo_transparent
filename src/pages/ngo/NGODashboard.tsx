import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getNGOByUserId, getNGODashboardStats, getDonationsByNGO } from '@/db/api';
import type { NGO, DonationWithDetails } from '@/types/index';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import StatsCard from '@/components/shared/StatsCard';
import TransparencyScoreBadge from '@/components/shared/TransparencyScoreBadge';
import RiskBadge from '@/components/shared/RiskBadge';
import StatusBadge from '@/components/shared/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DollarSign, Heart, FolderKanban, TrendingUp, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

export default function NGODashboard() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [ngo, setNgo] = useState<NGO | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [recentDonations, setRecentDonations] = useState<DonationWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;

    setLoading(true);
    const ngoData = await getNGOByUserId(user.id);
    setNgo(ngoData);

    if (ngoData) {
      const statsData = await getNGODashboardStats(ngoData.id);
      setStats(statsData);

      const { data } = await getDonationsByNGO(ngoData.id, 5, 0);
      setRecentDonations(data as DonationWithDetails[]);
    }
    setLoading(false);
  };

  if (!profile || profile.role !== 'ngo') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Access denied. NGO role required.</p>
      </div>
    );
  }

  if (!loading && !ngo) {
    return (
      <DashboardLayout role="ngo">
        <div className="space-y-6">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You haven't registered your NGO yet. Please complete the registration process.
            </AlertDescription>
          </Alert>
          <Button onClick={() => navigate('/ngo/register')}>Register NGO</Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="ngo">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">{ngo?.ngo_name || 'NGO Dashboard'}</h1>
            <p className="text-muted-foreground">Manage your projects and donations</p>
          </div>
          {ngo && (
            <div className="flex gap-2">
              <TransparencyScoreBadge score={ngo.transparency_score} />
              <RiskBadge risk={ngo.risk_category} />
            </div>
          )}
        </div>

        {ngo?.verification_status === 'pending' && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Your NGO registration is pending admin verification. You'll be notified once approved.
            </AlertDescription>
          </Alert>
        )}

        {ngo?.verification_status === 'rejected' && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Your NGO registration was rejected. Reason: {ngo.rejection_reason || 'Not specified'}
            </AlertDescription>
          </Alert>
        )}

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32 bg-muted" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatsCard
              title="Total Received"
              value={`$${stats?.totalReceived?.toLocaleString() || 0}`}
              icon={DollarSign}
            />
            <StatsCard
              title="Total Donations"
              value={stats?.totalDonations || 0}
              icon={Heart}
            />
            <StatsCard
              title="Active Projects"
              value={stats?.activeProjects || 0}
              icon={FolderKanban}
            />
            <StatsCard
              title="Total Projects"
              value={stats?.totalProjects || 0}
              icon={TrendingUp}
            />
          </div>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Donations</CardTitle>
                <CardDescription>Latest donations received</CardDescription>
              </div>
              <Button variant="outline" onClick={() => navigate('/ngo/donations')}>
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-16 bg-muted" />
                ))}
              </div>
            ) : recentDonations.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No donations received yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Donation ID</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentDonations.map((donation) => (
                      <TableRow key={donation.id}>
                        <TableCell className="font-mono text-sm">{donation.donation_id}</TableCell>
                        <TableCell>{donation.project?.project_name}</TableCell>
                        <TableCell>${donation.amount.toLocaleString()}</TableCell>
                        <TableCell>{format(new Date(donation.donation_date), 'MMM d, yyyy')}</TableCell>
                        <TableCell>
                          <StatusBadge status={donation.status} type="donation" />
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/ngo/donations/${donation.id}`)}
                          >
                            Manage
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
