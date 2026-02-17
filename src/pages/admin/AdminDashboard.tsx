import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getAdminDashboardStats, getAllNGOs, getFraudAlerts } from '@/db/api';
import type { NGO, FraudDetectionAlert } from '@/types/index';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import StatsCard from '@/components/shared/StatsCard';
import StatusBadge from '@/components/shared/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Building2, DollarSign, Heart, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [pendingNGOs, setPendingNGOs] = useState<NGO[]>([]);
  const [recentAlerts, setRecentAlerts] = useState<FraudDetectionAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    const statsData = await getAdminDashboardStats();
    setStats(statsData);

    const { data: ngosData } = await getAllNGOs({ verification_status: 'pending' }, 5, 0);
    setPendingNGOs(ngosData);

    const { data: alertsData } = await getFraudAlerts(undefined, false);
    setRecentAlerts(alertsData.slice(0, 5));

    setLoading(false);
  };

  if (!profile || profile.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Access denied. Admin role required.</p>
      </div>
    );
  }

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">Platform overview and management</p>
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
              title="Total NGOs"
              value={stats?.totalNGOs || 0}
              icon={Building2}
            />
            <StatsCard
              title="Pending Verification"
              value={stats?.pendingNGOs || 0}
              icon={Building2}
              description="Awaiting approval"
            />
            <StatsCard
              title="Total Donations"
              value={stats?.totalDonations || 0}
              icon={Heart}
            />
            <StatsCard
              title="Unresolved Alerts"
              value={stats?.unresolvedAlerts || 0}
              icon={AlertTriangle}
              description="Fraud alerts"
            />
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Pending NGO Verifications</CardTitle>
                  <CardDescription>NGOs awaiting approval</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => navigate('/admin/ngos')}>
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
              ) : pendingNGOs.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No pending verifications</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingNGOs.map((ngo) => (
                    <div key={ngo.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                      <div>
                        <p className="font-semibold">{ngo.ngo_name}</p>
                        <p className="text-sm text-muted-foreground">Reg: {ngo.registration_number}</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/admin/ngos/${ngo.id}`)}
                      >
                        Review
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Recent Fraud Alerts</CardTitle>
                  <CardDescription>Unresolved alerts</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => navigate('/admin/alerts')}>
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
              ) : recentAlerts.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No unresolved alerts</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentAlerts.map((alert) => (
                    <div key={alert.id} className="p-3 border border-border rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <Badge variant={alert.severity === 'high' || alert.severity === 'critical' ? 'destructive' : 'secondary'}>
                          {alert.severity}
                        </Badge>
                        <Badge variant="outline">{alert.alert_type.replace(/_/g, ' ')}</Badge>
                      </div>
                      <p className="text-sm">{alert.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
