import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getDonationsByDonor } from '@/db/api';
import type { DonationWithDetails } from '@/types/index';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import StatusBadge from '@/components/shared/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Search } from 'lucide-react';
import { format } from 'date-fns';

export default function DonorDonationsPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [donations, setDonations] = useState<DonationWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (user) {
      loadDonations();
    }
  }, [user]);

  const loadDonations = async () => {
    if (!user) return;

    setLoading(true);
    const { data } = await getDonationsByDonor(user.id, 100, 0);
    setDonations(data as DonationWithDetails[]);
    setLoading(false);
  };

  const filteredDonations = donations.filter(
    (donation) =>
      donation.donation_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      donation.project?.project_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      donation.ngo?.ngo_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Donations</h1>
            <p className="text-muted-foreground">Track all your donations and their utilization</p>
          </div>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by ID, project, or NGO..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Donations</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-16 bg-muted" />
                ))}
              </div>
            ) : filteredDonations.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No donations found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Donation ID</TableHead>
                      <TableHead>Project</TableHead>
                      <TableHead>NGO</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Utilization</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDonations.map((donation) => {
                      const utilization = ((donation.amount - donation.remaining_balance) / donation.amount) * 100;
                      return (
                        <TableRow key={donation.id}>
                          <TableCell className="font-mono text-sm">{donation.donation_id}</TableCell>
                          <TableCell>{donation.project?.project_name}</TableCell>
                          <TableCell>{donation.ngo?.ngo_name}</TableCell>
                          <TableCell>${donation.amount.toLocaleString()}</TableCell>
                          <TableCell>
                            <div className="space-y-1 min-w-[100px]">
                              <Progress value={utilization} className="h-2" />
                              <p className="text-xs text-muted-foreground">{utilization.toFixed(1)}%</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={donation.status} type="donation" />
                          </TableCell>
                          <TableCell>{format(new Date(donation.donation_date), 'MMM d, yyyy')}</TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/donation/${donation.id}`)}
                            >
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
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
