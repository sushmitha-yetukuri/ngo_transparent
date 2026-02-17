import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getDonorDashboardStats, getDonationsByDonor } from '@/db/api';
import type { DonationWithDetails } from '@/types/index';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import StatsCard from '@/components/shared/StatsCard';
import StatusBadge from '@/components/shared/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, Heart, CheckCircle2, Clock } from 'lucide-react';
import { format } from 'date-fns';

export default function DonorDashboard() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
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
    const statsData = await getDonorDashboardStats(user.id);
    setStats(statsData);

    const { data } = await getDonationsByDonor(user.id, 5, 0);
    setRecentDonations(data as DonationWithDetails[]);
    setLoading(false);
  };

  if (!profile || profile.role !== 'donor') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Access denied. Donor role required.</p>
      </div>
    );
  }

  return (
    <DashboardLayout role="donor">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Donor Dashboard</h1>
          <p className="text-muted-foreground">Track your donations and their impact</p>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32 bg-muted" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatsCard
              title="Total Donated"
              value={`$${stats?.totalDonated?.toLocaleString() || 0}`}
              icon={DollarSign}
            />
            <StatsCard
              title="Total Donations"
              value={stats?.totalDonations || 0}
              icon={Heart}
            />
            <StatsCard
              title="Active Donations"
              value={stats?.activeDonations || 0}
              icon={Clock}
              description="In progress"
            />
            <StatsCard
              title="Completed"
              value={stats?.completedDonations || 0}
              icon={CheckCircle2}
              description="Fully utilized"
            />
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Recent Donations</CardTitle>
            <CardDescription>Your latest donation activities</CardDescription>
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
                <p className="text-muted-foreground mb-4">No donations yet</p>
                <Button onClick={() => navigate('/projects')}>Browse Projects</Button>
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
                            onClick={() => navigate(`/donation/${donation.id}`)}
                          >
                            View Details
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
