import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version, x-forwarded-for, x-real-ip',
};

const SIGMAPAY_API_URL = "https://api.sigmapay.com.br/api/public/v1/transactions";
const OFFER_HASH = "zq5do9brqq";

const customerSchema = z.object({
  name: z.string().trim().min(3).max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().regex(/^\(?\d{2}\)?[\s.-]?\d{4,5}[\s.-]?\d{4}$/),
  document: z.string().regex(/^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/),
});

const shippingSchema = z.object({
  street: z.string().trim().min(3).max(200),
  streetNumber: z.string().trim().min(1).max(10),
  complement: z.string().trim().max(100).optional(),
  zipCode: z.string().regex(/^\d{5}-?\d{3}$/),
  neighborhood: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100),
  state: z.string().length(2).toUpperCase(),
});

const itemSchema = z.object({
  title: z.string().trim().min(1).max(200),
  quantity: z.number().int().positive().max(100),
  unitPrice: z.number().positive(),
});

const paymentRequestSchema = z.object({
  amount: z.number().int().positive().max(100000000),
  customer: customerSchema,
  shipping: shippingSchema.optional(),
  items: z.array(itemSchema).min(1).max(50),
  description: z.string().trim().max(500).optional(),
  location: z.object({
    ip: z.string().max(50).optional(),
    city: z.string().max(100).optional(),
    state: z.string().max(100).optional(),
    country: z.string().max(100).optional(),
  }).optional(),
});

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

    const rawBody = await req.json();
    const validationResult = paymentRequestSchema.safeParse(rawBody);

    if (!validationResult.success) {
      console.error('Validation failed:', validationResult.error.flatten());
      return new Response(
        JSON.stringify({ error: 'Dados inválidos', details: validationResult.error.flatten().fieldErrors }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body = validationResult.data;
    console.log('Payment request validated successfully');

    // Build SigmaPay request body
    const sigmapayBody: Record<string, unknown> = {
      amount: body.amount,
      offer_hash: OFFER_HASH,
      payment_method: "pix",
      customer: {
        name: body.customer.name,
        email: body.customer.email,
        phone_number: body.customer.phone.replace(/\D/g, ''),
        document: body.customer.document.replace(/\D/g, ''),
        ...(body.shipping ? {
          street_name: body.shipping.street,
          number: body.shipping.streetNumber,
          complement: body.shipping.complement || "",
          neighborhood: body.shipping.neighborhood,
          city: body.shipping.city,
          state: body.shipping.state,
          zip_code: body.shipping.zipCode.replace(/\D/g, ''),
        } : {}),
      },
      cart: body.items.map(item => ({
        product_hash: OFFER_HASH,
        title: item.title,
        price: item.unitPrice,
        quantity: item.quantity,
        operation_type: 1,
        tangible: true,
      })),
    };

    console.log('Sending to SigmaPay:', JSON.stringify(sigmapayBody, null, 2));

    const response = await fetch(`${SIGMAPAY_API_URL}?api_token=${SIGMAPAY_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(sigmapayBody),
    });

    const responseText = await response.text();
    console.log('SigmaPay response status:', response.status);
    console.log('SigmaPay response body:', responseText);

    if (!response.ok) {
      console.error('SigmaPay API error:', response.status, responseText);
      return new Response(
        JSON.stringify({ error: 'Erro ao criar cobrança PIX', details: responseText, status: response.status }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const sigmapayResponse = JSON.parse(responseText);

    // Save order to database
    if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

        const orderData = {
          customer_name: body.customer.name,
          customer_email: body.customer.email,
          customer_phone: body.customer.phone,
          customer_cpf: body.customer.document,
          address_cep: body.shipping?.zipCode,
          address_street: body.shipping?.street,
          address_number: body.shipping?.streetNumber,
          address_complement: body.shipping?.complement,
          address_neighborhood: body.shipping?.neighborhood,
          address_city: body.shipping?.city,
          address_state: body.shipping?.state,
          product_name: body.items[0]?.title || 'Produto',
          product_price: body.amount / 100,
          product_quantity: body.items.reduce((sum, item) => sum + item.quantity, 0),
          payment_method: 'pix',
          payment_status: 'pending',
          payment_id: sigmapayResponse.hash || sigmapayResponse.id,
          pix_code: sigmapayResponse.pix?.pix_qr_code || sigmapayResponse.pix?.qrcode || sigmapayResponse.pix_qr_code,
          ip_address: body.location?.ip || null,
          location_city: body.location?.city || null,
          location_state: body.location?.state || null,
          location_country: body.location?.country || null,
        };

        console.log('Saving order to database');

        const { error: orderError } = await supabase
          .from('orders')
          .insert(orderData)
          .select()
          .single();

        if (orderError) {
          console.error('Error saving order:', orderError);
        } else {
          console.log('Order saved successfully');
        }
      } catch (dbError) {
        console.error('Database error:', dbError);
      }
    }

    // Return PIX data - adapt to SigmaPay response format
    return new Response(
      JSON.stringify({
        success: true,
        transactionId: sigmapayResponse.hash || sigmapayResponse.id,
        status: sigmapayResponse.status,
        pix: {
          qrcode: sigmapayResponse.pix?.pix_qr_code || sigmapayResponse.pix?.qrcode || sigmapayResponse.pix_qr_code,
          expirationDate: sigmapayResponse.pix?.expirationDate || sigmapayResponse.pix_expiration_date,
        },
        amount: sigmapayResponse.amount,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error creating PIX payment:', error);
    return new Response(
      JSON.stringify({ error: 'Erro interno ao processar pagamento', details: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
