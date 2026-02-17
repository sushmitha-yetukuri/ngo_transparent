import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Shield, Eye, TrendingUp } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col">
      <section className="relative py-20 md:py-32 bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Transparent Donations,
              <span className="text-primary"> Verified Impact</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground">
              Track every dollar of your donation from contribution to impact. Our AI-powered platform ensures complete transparency and accountability in NGO operations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
              <Button asChild size="lg">
                <Link to="/projects">
                  Browse Projects <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/ngos">View NGOs</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose Our Platform?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We combine cutting-edge technology with rigorous verification to ensure your donations make real impact
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg border border-border bg-card">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Eye className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">Complete Transparency</h3>
              <p className="text-muted-foreground">
                Track every expense with detailed invoices, payment proofs, and beneficiary documentation. See exactly where your money goes.
              </p>
            </div>

            <div className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg border border-border bg-card">
              <div className="h-12 w-12 rounded-full bg-secondary/10 flex items-center justify-center">
                <Shield className="h-6 w-6 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold">AI Fraud Detection</h3>
              <p className="text-muted-foreground">
                Advanced OCR and pattern recognition algorithms detect duplicate invoices, suspicious vendors, and spending anomalies automatically.
              </p>
            </div>

            <div className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg border border-border bg-card">
              <div className="h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-accent" />
              </div>
              <h3 className="text-xl font-semibold">Transparency Scoring</h3>
              <p className="text-muted-foreground">
                NGOs are rated on document completeness, timely reporting, and expense diversity. Make informed decisions with data-driven insights.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            </div>

            <div className="space-y-8">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Browse Verified NGOs & Projects</h3>
                  <p className="text-muted-foreground">
                    All NGOs undergo rigorous verification including document checks, registration validation, and audit report review.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Make Your Donation</h3>
                  <p className="text-muted-foreground">
                    Choose a project and donate. You'll receive a unique Donation ID to track your contribution throughout its lifecycle.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">Track Every Expense</h3>
                  <p className="text-muted-foreground">
                    NGOs must upload invoices, payment proofs, and beneficiary documentation for each expense. View real-time updates on fund utilization.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  4
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">AI-Powered Verification</h3>
                  <p className="text-muted-foreground">
                    Our system automatically scans invoices, detects anomalies, and flags suspicious patterns to ensure accountability.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Make a Difference?</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of donors who trust our platform for transparent, accountable giving.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg">
              <Link to="/projects">Start Donating</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/track-donation">Track a Donation</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
