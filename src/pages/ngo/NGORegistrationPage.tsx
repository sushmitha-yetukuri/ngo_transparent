import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { createNGO } from '@/db/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import DocumentUpload from '@/components/shared/DocumentUpload';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const SECTOR_OPTIONS = [
  'Education',
  'Health',
  'Environment',
  'Women Empowerment',
  'Child Welfare',
  'Rural Development',
  'Disaster Relief',
  'Animal Welfare',
  'Arts & Culture',
  'Other',
];

export default function NGORegistrationPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    ngo_name: '',
    registration_number: '',
    year_established: '',
    working_sectors: [] as string[],
    pan: '',
    gst_number: '',
    bank_account_number: '',
    bank_ifsc: '',
    upi_id: '',
    certificate_12a_url: '',
    certificate_80g_url: '',
  });

  const handleSectorToggle = (sector: string) => {
    setFormData((prev) => ({
      ...prev,
      working_sectors: prev.working_sectors.includes(sector)
        ? prev.working_sectors.filter((s) => s !== sector)
        : [...prev.working_sectors, sector],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error('Please sign in to register');
      return;
    }

    if (formData.working_sectors.length === 0) {
      toast.error('Please select at least one working sector');
      return;
    }

    if (!formData.certificate_12a_url || !formData.certificate_80g_url) {
      toast.error('Please upload all required certificates');
      return;
    }

    setLoading(true);
    const { data, error } = await createNGO({
      user_id: user.id,
      ngo_name: formData.ngo_name,
      registration_number: formData.registration_number,
      year_established: parseInt(formData.year_established),
      working_sectors: formData.working_sectors,
      pan: formData.pan,
      certificate_12a_url: formData.certificate_12a_url,
      certificate_80g_url: formData.certificate_80g_url,
      gst_number: formData.gst_number || null,
      bank_account_number: formData.bank_account_number,
      bank_ifsc: formData.bank_ifsc,
      upi_id: formData.upi_id || null,
    });
    setLoading(false);

    if (error) {
      toast.error('Failed to register NGO');
      return;
    }

    toast.success('NGO registered successfully! Awaiting admin verification.');
    navigate('/ngo/dashboard');
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">NGO Registration</CardTitle>
            <CardDescription>
              Complete your NGO registration. All information will be verified by our admin team.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="ngo_name">NGO Name *</Label>
                <Input
                  id="ngo_name"
                  value={formData.ngo_name}
                  onChange={(e) => setFormData({ ...formData, ngo_name: e.target.value })}
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="registration_number">Registration Number *</Label>
                  <Input
                    id="registration_number"
                    value={formData.registration_number}
                    onChange={(e) => setFormData({ ...formData, registration_number: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="year_established">Year Established *</Label>
                  <Input
                    id="year_established"
                    type="number"
                    min="1900"
                    max={new Date().getFullYear()}
                    value={formData.year_established}
                    onChange={(e) => setFormData({ ...formData, year_established: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Working Sectors * (Select at least one)</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {SECTOR_OPTIONS.map((sector) => (
                    <Button
                      key={sector}
                      type="button"
                      variant={formData.working_sectors.includes(sector) ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleSectorToggle(sector)}
                    >
                      {sector}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pan">PAN *</Label>
                  <Input
                    id="pan"
                    value={formData.pan}
                    onChange={(e) => setFormData({ ...formData, pan: e.target.value.toUpperCase() })}
                    maxLength={10}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gst_number">GST Number (if applicable)</Label>
                  <Input
                    id="gst_number"
                    value={formData.gst_number}
                    onChange={(e) => setFormData({ ...formData, gst_number: e.target.value.toUpperCase() })}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>12A Certificate *</Label>
                  <DocumentUpload
                    onUploadComplete={(url) => setFormData({ ...formData, certificate_12a_url: url })}
                    folder="certificates"
                  />
                  {formData.certificate_12a_url && (
                    <p className="text-sm text-success">✓ Certificate uploaded</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>80G Certificate *</Label>
                  <DocumentUpload
                    onUploadComplete={(url) => setFormData({ ...formData, certificate_80g_url: url })}
                    folder="certificates"
                  />
                  {formData.certificate_80g_url && (
                    <p className="text-sm text-success">✓ Certificate uploaded</p>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bank_account_number">Bank Account Number *</Label>
                  <Input
                    id="bank_account_number"
                    value={formData.bank_account_number}
                    onChange={(e) => setFormData({ ...formData, bank_account_number: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bank_ifsc">Bank IFSC Code *</Label>
                  <Input
                    id="bank_ifsc"
                    value={formData.bank_ifsc}
                    onChange={(e) => setFormData({ ...formData, bank_ifsc: e.target.value.toUpperCase() })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="upi_id">UPI ID (optional)</Label>
                <Input
                  id="upi_id"
                  value={formData.upi_id}
                  onChange={(e) => setFormData({ ...formData, upi_id: e.target.value })}
                  placeholder="example@upi"
                />
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Registration
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
