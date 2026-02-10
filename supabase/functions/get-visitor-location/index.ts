import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-forwarded-for, x-real-ip',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Get IP from headers (Cloudflare/proxy) or request
    let ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
             req.headers.get('x-real-ip') ||
             req.headers.get('cf-connecting-ip') ||
             '';
    
    // Remove IPv6 prefix if present
    if (ip.startsWith('::ffff:')) {
      ip = ip.substring(7);
    }

    console.log('Getting location for IP:', ip);

    // If localhost or private IP, return mock data
    if (!ip || ip === '127.0.0.1' || ip.startsWith('192.168.') || ip.startsWith('10.') || ip === '::1') {
      console.log('Private/local IP detected, returning mock location');
      return new Response(JSON.stringify({
        ip: ip || 'unknown',
        city: 'São Paulo',
        state: 'SP',
        country: 'Brasil',
        latitude: -23.5505,
        longitude: -46.6333,
        isMock: true
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Use ip-api.com (free, no API key needed, 45 requests/minute)
    const response = await fetch(`http://ip-api.com/json/${ip}?fields=status,message,country,regionName,city,lat,lon,query`);
    const data = await response.json();

    console.log('IP API response:', data);

    if (data.status === 'fail') {
      console.error('IP API failed:', data.message);
      return new Response(JSON.stringify({
        ip: ip,
        city: 'Desconhecido',
        state: 'Desconhecido',
        country: 'Desconhecido',
        latitude: null,
        longitude: null,
        error: data.message
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({
      ip: data.query || ip,
      city: data.city || 'Desconhecido',
      state: data.regionName || 'Desconhecido',
      country: data.country || 'Desconhecido',
      latitude: data.lat || null,
      longitude: data.lon || null
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error getting location:', error);
    return new Response(JSON.stringify({
      error: 'Failed to get location',
      details: error.message
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
