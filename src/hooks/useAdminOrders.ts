import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Order {
  id: string;
  customer_name: string;
  customer_email: string | null;
  customer_phone: string;
  customer_cpf: string;
  address_cep: string | null;
  address_street: string | null;
  address_number: string | null;
  address_complement: string | null;
  address_neighborhood: string | null;
  address_city: string | null;
  address_state: string | null;
  product_name: string;
  product_slug: string | null;
  product_price: number;
  product_quantity: number;
  payment_method: string;
  payment_status: string;
  payment_id: string | null;
  ip_address: string | null;
  location_city: string | null;
  location_state: string | null;
  location_country: string | null;
  created_at: string;
  paid_at: string | null;
}

export interface OrderStats {
  totalOrders: number;
  pendingOrders: number;
  paidOrders: number;
  totalRevenue: number;
  todayOrders: number;
  todayRevenue: number;
}

export function useAdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<OrderStats>({
    totalOrders: 0,
    pendingOrders: 0,
    paidOrders: 0,
    totalRevenue: 0,
    todayOrders: 0,
    todayRevenue: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      const ordersData = data || [];
      setOrders(ordersData);

      // Calculate stats
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const pending = ordersData.filter(o => o.payment_status === 'pending');
      const paid = ordersData.filter(o => o.payment_status === 'paid');
      const todayOrders = ordersData.filter(o => new Date(o.created_at) >= today);
      const todayPaid = todayOrders.filter(o => o.payment_status === 'paid');

      setStats({
        totalOrders: ordersData.length,
        pendingOrders: pending.length,
        paidOrders: paid.length,
        totalRevenue: paid.reduce((sum, o) => sum + Number(o.product_price) * (o.product_quantity || 1), 0),
        todayOrders: todayOrders.length,
        todayRevenue: todayPaid.reduce((sum, o) => sum + Number(o.product_price) * (o.product_quantity || 1), 0),
      });

      setError(null);
    } catch (e) {
      console.error('Error fetching orders:', e);
      setError('Erro ao carregar pedidos');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('orders_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        () => {
          // Refetch all orders on any change
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { orders, stats, isLoading, error, refetch: fetchOrders };
}
