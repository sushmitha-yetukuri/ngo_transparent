import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getProjectById, createDonation } from '@/db/api';
import type { ProjectWithNGO } from '@/types/index';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import TransparencyScoreBadge from '@/components/shared/TransparencyScoreBadge';
import RiskBadge from '@/components/shared/RiskBadge';
import { Calendar, Target, Building2, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState<ProjectWithNGO | null>(null);
  const [loading, setLoading] = useState(true);
  const [donationAmount, setDonationAmount] = useState('');
  const [donating, setDonating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    if (id) {
      loadProject();
    }
  }, [id]);

  const loadProject = async () => {
    if (!id) return;
    setLoading(true);
    const data = await getProjectById(id);
    setProject(data);
    setLoading(false);
  };

  const handleDonate = async () => {
    if (!user) {
      toast.error('Please sign in to donate');
      navigate('/login');
      return;
    }

    const amount = parseFloat(donationAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (!project) return;

    setDonating(true);
    const { data, error } = await createDonation({
      donor_id: user.id,
      ngo_id: project.ngo_id,
      project_id: project.id,
      amount,
    });
    setDonating(false);

    if (error) {
      toast.error('Failed to create donation');
      return;
    }

    toast.success(`Donation successful! Your Donation ID: ${data?.donation_id}`);
    setDialogOpen(false);
    setDonationAmount('');
    navigate(`/donation/${data?.id}`);
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Skeleton className="h-64 w-full bg-muted" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container mx-auto py-8 px-4 text-center">
        <p className="text-muted-foreground">Project not found</p>
      </div>
    );
  }

  const progress = (project.raised_amount / project.target_amount) * 100;
  const remaining = project.target_amount - project.raised_amount;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle className="text-2xl md:text-3xl mb-2">{project.project_name}</CardTitle>
                <CardDescription className="text-base">{project.project_description}</CardDescription>
              </div>
              <Badge variant={project.status === 'active' ? 'default' : 'secondary'}>
                {project.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {project.ngo && (
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="font-semibold">{project.ngo.ngo_name}</p>
                    <p className="text-sm text-muted-foreground">Reg: {project.ngo.registration_number}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <TransparencyScoreBadge score={project.ngo.transparency_score} />
                  <RiskBadge risk={project.ngo.risk_category} />
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Fundraising Progress</span>
                <span className="font-semibold">{progress.toFixed(1)}%</span>
              </div>
              <Progress value={progress} className="h-3" />
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-2xl font-bold text-primary">${project.raised_amount.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Raised</p>
                </div>
                <div className="p-4 bg-muted/50 rounded-lg">
                  <p className="text-2xl font-bold">${project.target_amount.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Target</p>
                </div>
              </div>
              {remaining > 0 && (
                <p className="text-center text-sm text-muted-foreground">
                  ${remaining.toLocaleString()} remaining to reach goal
                </p>
              )}
            </div>

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Started: {format(new Date(project.start_date), 'MMM d, yyyy')}
              </div>
              {project.end_date && (
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Ends: {format(new Date(project.end_date), 'MMM d, yyyy')}
                </div>
              )}
            </div>

            <div className="flex gap-4">
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="flex-1" disabled={project.status !== 'active'}>
                    Donate Now
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Make a Donation</DialogTitle>
                    <DialogDescription>
                      Support {project.project_name}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="amount">Donation Amount ($)</Label>
                      <Input
                        id="amount"
                        type="number"
                        min="1"
                        step="0.01"
                        placeholder="Enter amount"
                        value={donationAmount}
                        onChange={(e) => setDonationAmount(e.target.value)}
                        disabled={donating}
                      />
                    </div>
                    <Button onClick={handleDonate} className="w-full" disabled={donating}>
                      {donating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Confirm Donation
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              {project.ngo && (
                <Button asChild variant="outline" size="lg">
                  <Link to={`/ngos/${project.ngo.id}`}>View NGO Profile</Link>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
