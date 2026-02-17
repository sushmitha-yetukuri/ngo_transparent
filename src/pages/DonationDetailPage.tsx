import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getDonationById, getExpensesByDonation } from '@/db/api';
import type { DonationWithDetails, ExpenseAllocation } from '@/types/index';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import StatusBadge from '@/components/shared/StatusBadge';
import DocumentViewer from '@/components/shared/DocumentViewer';
import { DollarSign, FileText, Calendar, Building2 } from 'lucide-react';
import { format } from 'date-fns';

export default function DonationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [donation, setDonation] = useState<DonationWithDetails | null>(null);
  const [expenses, setExpenses] = useState<ExpenseAllocation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadDonationDetails();
    }
  }, [id]);

  const loadDonationDetails = async () => {
    if (!id) return;

    setLoading(true);
    const donationData = await getDonationById(id);
    setDonation(donationData);

    if (donationData) {
      const { data } = await getExpensesByDonation(donationData.id);
      setExpenses(data);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Skeleton className="h-64 w-full bg-muted" />
      </div>
    );
  }

  if (!donation) {
    return (
      <div className="container mx-auto py-8 px-4 text-center">
        <p className="text-muted-foreground">Donation not found</p>
      </div>
    );
  }

  const utilization = ((donation.amount - donation.remaining_balance) / donation.amount) * 100;

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Donation Tracking</h1>
          <p className="text-muted-foreground">Donation ID: <span className="font-mono">{donation.donation_id}</span></p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Amount</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">${donation.amount.toLocaleString()}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Utilized</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-primary">
                ${(donation.amount - donation.remaining_balance).toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{utilization.toFixed(1)}%</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">Remaining</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">${donation.remaining_balance.toLocaleString()}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Utilization Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={utilization} className="h-3" />
            <div className="flex justify-between mt-2 text-sm text-muted-foreground">
              <span>0%</span>
              <span>{utilization.toFixed(1)}%</span>
              <span>100%</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Donation Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">NGO</p>
                  <p className="font-semibold">{donation.ngo?.ngo_name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Project</p>
                  <p className="font-semibold">{donation.project?.project_name}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Donation Date</p>
                  <p className="font-semibold">{format(new Date(donation.donation_date), 'MMM d, yyyy')}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <DollarSign className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <StatusBadge status={donation.status} type="donation" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expense Breakdown</CardTitle>
            <CardDescription>
              Detailed allocation of your donation with supporting documents
            </CardDescription>
          </CardHeader>
          <CardContent>
            {expenses.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No expenses allocated yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Vendor</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Documents</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenses.map((expense) => (
                      <TableRow key={expense.id}>
                        <TableCell className="font-medium">{expense.expense_category}</TableCell>
                        <TableCell className="max-w-xs truncate">{expense.expense_description}</TableCell>
                        <TableCell>{expense.vendor_name}</TableCell>
                        <TableCell>${expense.allocated_amount.toLocaleString()}</TableCell>
                        <TableCell>{format(new Date(expense.expense_date), 'MMM d, yyyy')}</TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <DocumentViewer url={expense.invoice_url} label="Invoice" />
                            <DocumentViewer url={expense.payment_proof_url} label="Payment" />
                            {expense.beneficiary_proof_url && (
                              <DocumentViewer url={expense.beneficiary_proof_url} label="Beneficiary" />
                            )}
                          </div>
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
    </div>
  );
}
