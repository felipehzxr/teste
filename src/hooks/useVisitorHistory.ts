import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { LiveVisitor } from './useLiveVisitors';

interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

export function useVisitorHistory(dateRange: DateRange) {
  const [visitors, setVisitors] = useState<LiveVisitor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVisitors = async () => {
      try {
        setIsLoading(true);
        
        let query = supabase
          .from('checkout_sessions')
          .select('*')
          .order('created_at', { ascending: false });

        // Apply date filters
        if (dateRange.from) {
          query = query.gte('created_at', dateRange.from.toISOString());
        }
        if (dateRange.to) {
          // Add 1 day to include the entire end date
          const endDate = new Date(dateRange.to);
          endDate.setDate(endDate.getDate() + 1);
          query = query.lt('created_at', endDate.toISOString());
        }

        const { data, error: fetchError } = await query.limit(100);

        if (fetchError) throw fetchError;
        setVisitors(data || []);
        setError(null);
      } catch (e) {
        console.error('Error fetching visitor history:', e);
        setError('Erro ao carregar histórico');
      } finally {
        setIsLoading(false);
      }
    };

    fetchVisitors();
  }, [dateRange.from?.getTime(), dateRange.to?.getTime()]);

  // Calculate stats
  const stats = {
    total: visitors.length,
    inCheckout: visitors.filter(v => v.page === 'checkout' || v.page === 'pix-payment').length,
    inProduct: visitors.filter(v => v.page === 'product').length,
    withName: visitors.filter(v => v.customer_name).length,
    uniqueCities: [...new Set(visitors.filter(v => v.location_city).map(v => v.location_city))].length,
  };

  return { visitors, stats, isLoading, error };
}
