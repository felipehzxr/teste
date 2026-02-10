import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const UTMIFY_WEBHOOK_URL = "https://api.utmify.com.br/webhooks/sigma-pay?id=6989d7f8e49cf91aed0d70e0";

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    console.log('SigmaPay webhook received:', JSON.stringify(body));

    const transactionHash = body.hash || body.transaction?.id || body.id || body.transaction_hash;
    const status = body.payment_status || body.status || body.transaction?.status;

    if (!transactionHash || !status) {
      console.error('Missing transaction hash or status');
      return new Response(JSON.stringify({ error: 'Missing data' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Update order in database
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

      const updateData: Record<string, unknown> = {
        payment_status: status,
      };

      if (status === 'paid') {
        updateData.paid_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('orders')
        .update(updateData)
        .eq('payment_id', transactionHash);

      if (error) {
        console.error('Error updating order:', error);
      } else {
        console.log(`Order ${transactionHash} updated to ${status}`);
      }
    }

    // Forward to UTMify
    try {
      const utmifyResponse = await fetch(UTMIFY_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      console.log('UTMify forward status:', utmifyResponse.status);
      await utmifyResponse.text();
    } catch (forwardError) {
      console.error('Error forwarding to UTMify:', forwardError);
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(JSON.stringify({ error: 'Internal error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
