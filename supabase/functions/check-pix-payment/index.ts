import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

const SIGMAPAY_API_URL = "https://api.sigmapay.com.br/api/public/v1/transactions";

const transactionIdSchema = z.string()
  .min(3, "Hash de transação muito curto")
  .max(100, "Hash de transação muito longo");

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const SIGMAPAY_API_KEY = Deno.env.get('SIGMAPAY_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!SIGMAPAY_API_KEY) {
      console.error('Missing SigmaPay API key');
      return new Response(
        JSON.stringify({ error: 'Chave da API SigmaPay não configurada' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { transactionId } = await req.json();

    const validationResult = transactionIdSchema.safeParse(transactionId);
    if (!validationResult.success) {
      return new Response(
        JSON.stringify({ error: 'Hash de transação inválido', details: validationResult.error.message }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Checking payment status for transaction');

    const response = await fetch(`${SIGMAPAY_API_URL}/${transactionId}?api_token=${SIGMAPAY_API_KEY}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    const responseText = await response.text();
    console.log('SigmaPay response status:', response.status);
    console.log('SigmaPay response body:', responseText);

    if (!response.ok) {
      console.error('SigmaPay API error:', response.status, responseText);
      return new Response(
        JSON.stringify({ error: 'Erro ao verificar pagamento', details: responseText, status: response.status }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const sigmapayResponse = JSON.parse(responseText);

    // SigmaPay uses "payment_status" field with values: waiting_payment, paid, canceled, refunded
    const isPaid = sigmapayResponse.payment_status === 'paid' || sigmapayResponse.status === 'paid';

    // Update order status in database if paid
    if (isPaid && SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

        console.log('Updating order status to paid for transaction:', transactionId);

        const { error: updateError } = await supabase
          .from('orders')
          .update({
            payment_status: 'paid',
            paid_at: new Date().toISOString(),
          })
          .eq('payment_id', transactionId);

        if (updateError) {
          console.error('Error updating order:', updateError);
        } else {
          console.log('Order status updated to paid');
        }
      } catch (dbError) {
        console.error('Database error:', dbError);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        transactionId: sigmapayResponse.hash || sigmapayResponse.id,
        status: sigmapayResponse.status,
        isPaid,
        paidAt: sigmapayResponse.paid_at || sigmapayResponse.paidAt,
        amount: sigmapayResponse.amount,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error checking payment:', error);
    return new Response(
      JSON.stringify({ error: 'Erro interno ao verificar pagamento', details: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
