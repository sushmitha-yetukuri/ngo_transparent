import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDonationByDonationId } from '@/db/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Search, Loader2 } from 'lucide-react';

export default function TrackDonationPage() {
  const [donationId, setDonationId] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!donationId.trim()) {
      toast.error('Please enter a donation ID');
      return;
    }

    setLoading(true);
    const donation = await getDonationByDonationId(donationId.trim());
    setLoading(false);

    if (!donation) {
      toast.error('Donation not found. Please check the ID and try again.');
      return;
    }

    navigate(`/donation/${donation.id}`);
  };

  return (
    <div className="container mx-auto py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl md:text-3xl">Track Your Donation</CardTitle>
            <CardDescription>
              Enter your unique Donation ID to view real-time tracking and expense details
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleTrack} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="donation-id">Donation ID</Label>
                <Input
                  id="donation-id"
                  type="text"
                  placeholder="e.g., DON-20260217-1234"
                  value={donationId}
                  onChange={(e) => setDonationId(e.target.value)}
                  disabled={loading}
                  className="text-lg"
                />
                <p className="text-xs text-muted-foreground">
                  You received this ID when you made your donation
                </p>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Track Donation
                  </>
                )}
              </Button>
            </form>

            <div className="mt-8 p-4 bg-muted/50 rounded-lg">
              <h3 className="font-semibold mb-2">What you'll see:</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Complete expense breakdown by category</li>
                <li>• Invoice and payment proof documents</li>
                <li>• Beneficiary proof (where applicable)</li>
                <li>• Remaining balance and utilization percentage</li>
                <li>• Full audit trail with timestamps</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
