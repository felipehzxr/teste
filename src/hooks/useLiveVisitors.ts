import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { RealtimeChannel } from '@supabase/supabase-js';

export interface LiveVisitor {
  id: string;
  session_id: string;
  customer_name: string | null;
  customer_phone: string | null;
  product_name: string | null;
  product_slug: string | null;
  ip_address: string | null;
  location_city: string | null;
  location_state: string | null;
  location_country: string | null;
  latitude: number | null;
  longitude: number | null;
  current_step: string | null;
  page: string | null;
  is_active: boolean;
  last_seen_at: string;
  created_at: string;
}

export function useLiveVisitors() {
  const [visitors, setVisitors] = useState<LiveVisitor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let channel: RealtimeChannel | null = null;

    const fetchVisitors = async () => {
      try {
        // Fetch active visitors (last seen within 30 seconds)
        const thirtySecondsAgo = new Date(Date.now() - 30000).toISOString();
        
        const { data, error: fetchError } = await supabase
          .from('checkout_sessions')
          .select('*')
          .eq('is_active', true)
          .gte('last_seen_at', thirtySecondsAgo)
          .order('last_seen_at', { ascending: false });

        if (fetchError) throw fetchError;
        setVisitors(data || []);
        setError(null);
      } catch (e) {
        console.error('Error fetching visitors:', e);
        setError('Erro ao carregar visitantes');
      } finally {
        setIsLoading(false);
      }
    };

    // Initial fetch
    fetchVisitors();

    // Subscribe to realtime changes
    channel = supabase
      .channel('checkout_sessions_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'checkout_sessions',
        },
        (payload) => {
          console.log('Realtime update:', payload);
          
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const newVisitor = payload.new as LiveVisitor;
            
            // Only show if active and recently seen
            const thirtySecondsAgo = new Date(Date.now() - 30000).toISOString();
            if (newVisitor.is_active && newVisitor.last_seen_at >= thirtySecondsAgo) {
              setVisitors(prev => {
                const existing = prev.findIndex(v => v.id === newVisitor.id);
                if (existing >= 0) {
                  const updated = [...prev];
                  updated[existing] = newVisitor;
                  return updated;
                }
                return [newVisitor, ...prev];
              });
            } else {
              // Remove if inactive
              setVisitors(prev => prev.filter(v => v.id !== newVisitor.id));
            }
          } else if (payload.eventType === 'DELETE') {
            setVisitors(prev => prev.filter(v => v.id !== (payload.old as LiveVisitor).id));
          }
        }
      )
      .subscribe();

    // Refresh every 15 seconds to clean stale sessions
    const refreshInterval = setInterval(fetchVisitors, 15000);

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
      clearInterval(refreshInterval);
    };
  }, []);

  return { visitors, isLoading, error };
}
