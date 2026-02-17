import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface FraudDetectionRequest {
  ngoId: string;
  expenseId?: string;
}

interface InvoiceData {
  text: string;
  expenseId: string;
  vendorName: string;
  amount: number;
  date: string;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const ocrApiKey = Deno.env.get('INTEGRATIONS_API_KEY')!;

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { ngoId, expenseId }: FraudDetectionRequest = await req.json();

    // Get NGO expenses
    let query = supabase
      .from('expense_allocations')
      .select(`
        id,
        invoice_url,
        vendor_name,
        allocated_amount,
        expense_date,
        donation_id (
          ngo_id
        )
      `)
      .eq('donation_id.ngo_id', ngoId);

    if (expenseId) {
      query = query.eq('id', expenseId);
    }

    const { data: expenses, error: expensesError } = await query;

    if (expensesError) {
      throw new Error(`Failed to fetch expenses: ${expensesError.message}`);
    }

    if (!expenses || expenses.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No expenses found', alerts: [] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Extract text from invoices using OCR
    const invoiceDataList: InvoiceData[] = [];
    
    for (const expense of expenses) {
      if (!expense.invoice_url) continue;

      try {
        const formData = new FormData();
        formData.append('url', expense.invoice_url);
        formData.append('language', 'eng');
        formData.append('isTable', 'false');

        const ocrResponse = await fetch(
          'https://app-9op2p3o5hfy9-api-W9z3M6eONl3L.gateway.appmedo.com/parse/image',
          {
            method: 'POST',
            headers: {
              'X-Gateway-Authorization': `Bearer ${ocrApiKey}`,
            },
            body: formData,
          }
        );

        if (!ocrResponse.ok) {
          console.error(`OCR failed for expense ${expense.id}`);
          continue;
        }

        const ocrResult = await ocrResponse.json();
        
        if (ocrResult.OCRExitCode === 1 && ocrResult.ParsedResults?.[0]?.ParsedText) {
          invoiceDataList.push({
            text: ocrResult.ParsedResults[0].ParsedText,
            expenseId: expense.id,
            vendorName: expense.vendor_name,
            amount: expense.allocated_amount,
            date: expense.expense_date,
          });
        }
      } catch (error) {
        console.error(`Error processing invoice for expense ${expense.id}:`, error);
      }
    }

    // Fraud detection logic
    const alerts: any[] = [];

    // 1. Duplicate Invoice Detection
    const invoiceHashes = new Map<string, string[]>();
    for (const invoice of invoiceDataList) {
      const normalizedText = invoice.text.toLowerCase().replace(/\s+/g, '');
      const hash = normalizedText.substring(0, 100);
      
      if (!invoiceHashes.has(hash)) {
        invoiceHashes.set(hash, []);
      }
      invoiceHashes.get(hash)!.push(invoice.expenseId);
    }

    for (const [hash, expenseIds] of invoiceHashes.entries()) {
      if (expenseIds.length > 1) {
        alerts.push({
          alert_type: 'duplicate_invoice',
          severity: 'high',
          description: `Duplicate invoice detected across ${expenseIds.length} expenses`,
          related_expense_ids: expenseIds,
        });
      }
    }

    // 2. Suspicious Vendor Pattern Detection
    const vendorFrequency = new Map<string, number>();
    const vendorExpenses = new Map<string, string[]>();
    
    for (const invoice of invoiceDataList) {
      const vendor = invoice.vendorName.toLowerCase();
      vendorFrequency.set(vendor, (vendorFrequency.get(vendor) || 0) + 1);
      
      if (!vendorExpenses.has(vendor)) {
        vendorExpenses.set(vendor, []);
      }
      vendorExpenses.get(vendor)!.push(invoice.expenseId);
    }

    for (const [vendor, count] of vendorFrequency.entries()) {
      const percentage = (count / invoiceDataList.length) * 100;
      if (percentage > 50 && count > 3) {
        alerts.push({
          alert_type: 'suspicious_vendor',
          severity: 'medium',
          description: `Vendor "${vendor}" appears in ${percentage.toFixed(1)}% of expenses (${count} times)`,
          related_expense_ids: vendorExpenses.get(vendor),
        });
      }
    }

    // 3. Spending Spike Detection
    const monthlySpending = new Map<string, { total: number; expenseIds: string[] }>();
    
    for (const invoice of invoiceDataList) {
      const month = invoice.date.substring(0, 7);
      if (!monthlySpending.has(month)) {
        monthlySpending.set(month, { total: 0, expenseIds: [] });
      }
      const monthData = monthlySpending.get(month)!;
      monthData.total += invoice.amount;
      monthData.expenseIds.push(invoice.expenseId);
    }

    const monthlyAmounts = Array.from(monthlySpending.values()).map(m => m.total);
    if (monthlyAmounts.length >= 3) {
      const avg = monthlyAmounts.reduce((a, b) => a + b, 0) / monthlyAmounts.length;
      const stdDev = Math.sqrt(
        monthlyAmounts.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / monthlyAmounts.length
      );

      for (const [month, data] of monthlySpending.entries()) {
        if (data.total > avg + 2 * stdDev) {
          alerts.push({
            alert_type: 'spending_spike',
            severity: 'medium',
            description: `Unusual spending spike in ${month}: $${data.total.toFixed(2)} (avg: $${avg.toFixed(2)})`,
            related_expense_ids: data.expenseIds,
          });
        }
      }
    }

    // Save alerts to database
    if (alerts.length > 0) {
      const alertsToInsert = alerts.map(alert => ({
        ngo_id: ngoId,
        ...alert,
      }));

      const { error: insertError } = await supabase
        .from('fraud_detection_alerts')
        .insert(alertsToInsert);

      if (insertError) {
        console.error('Failed to insert alerts:', insertError);
      }
    }

    // Calculate transparency score
    const documentCompletenessFactor = Math.min(invoiceDataList.length / expenses.length, 1) * 30;
    const fraudPenalty = Math.min(alerts.length * 10, 50);
    const transparencyScore = Math.max(0, Math.min(100, 70 + documentCompletenessFactor - fraudPenalty));

    // Update NGO transparency score and risk category
    let riskCategory = 'low';
    const criticalAlerts = alerts.filter(a => a.severity === 'critical' || a.severity === 'high').length;
    
    if (transparencyScore < 50 || criticalAlerts >= 3) {
      riskCategory = 'high';
    } else if (transparencyScore < 80 || alerts.length > 0) {
      riskCategory = 'medium';
    }

    await supabase
      .from('ngos')
      .update({
        transparency_score: Math.round(transparencyScore),
        risk_category: riskCategory,
      })
      .eq('id', ngoId);

    return new Response(
      JSON.stringify({
        success: true,
        transparencyScore: Math.round(transparencyScore),
        riskCategory,
        alerts,
        processedInvoices: invoiceDataList.length,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in fraud detection:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
