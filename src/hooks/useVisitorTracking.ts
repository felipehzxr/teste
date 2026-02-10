import { useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface VisitorData {
  customerName?: string;
  customerPhone?: string;
  productName?: string;
  productSlug?: string;
  currentStep?: string;
  page?: string;
}

// Generate or get session ID
const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem('visitor_session_id');
  if (!sessionId) {
    sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    sessionStorage.setItem('visitor_session_id', sessionId);
  }
  return sessionId;
};

export function useVisitorTracking(page: string, data?: VisitorData) {
  const sessionId = useRef(getSessionId());
  const locationFetched = useRef(false);
  const lastUpdate = useRef<VisitorData | null>(null);

  // Initial tracking on mount
  useEffect(() => {
    const initTracking = async () => {
      try {
        // Get location if not already fetched
        let location = {
          ip_address: null as string | null,
          location_city: null as string | null,
          location_state: null as string | null,
          location_country: null as string | null,
          latitude: null as number | null,
          longitude: null as number | null,
        };

        if (!locationFetched.current) {
          try {
            const { data: locationData, error } = await supabase.functions.invoke('get-visitor-location');
            if (!error && locationData) {
              location = {
                ip_address: locationData.ip,
                location_city: locationData.city,
                location_state: locationData.state,
                location_country: locationData.country,
                latitude: locationData.latitude,
                longitude: locationData.longitude,
              };
              locationFetched.current = true;
            }
          } catch (e) {
            console.log('Could not get location:', e);
          }
        }

        // Upsert session
        const { error } = await supabase
          .from('checkout_sessions')
          .upsert({
            session_id: sessionId.current,
            page,
            current_step: data?.currentStep || 'viewing',
            customer_name: data?.customerName || null,
            customer_phone: data?.customerPhone || null,
            product_name: data?.productName || null,
            product_slug: data?.productSlug || null,
            is_active: true,
            last_seen_at: new Date().toISOString(),
            ...location,
          }, {
            onConflict: 'session_id',
          });

        if (error) {
          console.error('Error tracking visitor:', error);
        }
      } catch (e) {
        console.error('Error in visitor tracking:', e);
      }
    };

    initTracking();

    // Heartbeat every 10 seconds
    const heartbeat = setInterval(async () => {
      try {
        await supabase
          .from('checkout_sessions')
          .update({ 
            last_seen_at: new Date().toISOString(),
            is_active: true 
          })
          .eq('session_id', sessionId.current);
      } catch (e) {
        console.log('Heartbeat error:', e);
      }
    }, 10000);

    // Mark as inactive on unmount
    return () => {
      clearInterval(heartbeat);
    };
  }, [page]);

  // Update when data changes
  useEffect(() => {
    if (!data) return;
    
    // Avoid duplicate updates
    const dataStr = JSON.stringify(data);
    if (lastUpdate.current && JSON.stringify(lastUpdate.current) === dataStr) {
      return;
    }
    lastUpdate.current = data;

    const updateSession = async () => {
      try {
        const updateData: Record<string, unknown> = {
          last_seen_at: new Date().toISOString(),
          is_active: true,
        };

        if (data.currentStep) updateData.current_step = data.currentStep;
        if (data.customerName) updateData.customer_name = data.customerName;
        if (data.customerPhone) updateData.customer_phone = data.customerPhone;
        if (data.productName) updateData.product_name = data.productName;
        if (data.productSlug) updateData.product_slug = data.productSlug;
        if (data.page) updateData.page = data.page;

        await supabase
          .from('checkout_sessions')
          .update(updateData)
          .eq('session_id', sessionId.current);
      } catch (e) {
        console.log('Update session error:', e);
      }
    };

    updateSession();
  }, [data?.currentStep, data?.customerName, data?.customerPhone, data?.productName, data?.productSlug]);

  // Mark inactive on page unload
  useEffect(() => {
    const handleUnload = () => {
      // Use sendBeacon with proper Supabase headers
      const url = `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/checkout_sessions?session_id=eq.${sessionId.current}`;
      const body = JSON.stringify({ is_active: false, last_seen_at: new Date().toISOString() });
      const headers = {
        'Content-Type': 'application/json',
        'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        'Prefer': 'return=minimal',
      };
      
      // sendBeacon doesn't support custom headers, so use fetch with keepalive
      fetch(url, {
        method: 'PATCH',
        headers,
        body,
        keepalive: true,
      }).catch(() => {});
    };

    window.addEventListener('beforeunload', handleUnload);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') handleUnload();
    });
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, []);

  return sessionId.current;
}
