import { useState } from "react";
import { format, startOfDay, endOfDay, subDays, isWithinInterval } from "date-fns";
import { ptBR } from "date-fns/locale";
import { TrendingUp, ShoppingBag, Users, DollarSign, Clock, CheckCircle2, CalendarIcon, X, Eye, MapPin } from "lucide-react";
import { useAdminOrders } from "@/hooks/useAdminOrders";
import { useLiveVisitors } from "@/hooks/useLiveVisitors";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type DatePreset = 'today' | '7days' | '30days' | 'all' | 'custom';

export function AdminDashboard() {
  const { orders, stats, isLoading: ordersLoading } = useAdminOrders();
  const { visitors, isLoading: visitorsLoading } = useLiveVisitors();
  const [datePreset, setDatePreset] = useState<DatePreset>('today');
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  // Get date range based on preset
  const getDateRange = () => {
    const now = new Date();
    switch (datePreset) {
      case 'today':
        return { from: startOfDay(now), to: endOfDay(now) };
      case '7days':
        return { from: startOfDay(subDays(now, 7)), to: endOfDay(now) };
      case '30days':
        return { from: startOfDay(subDays(now, 30)), to: endOfDay(now) };
      case 'custom':
        return dateRange;
      default:
        return { from: undefined, to: undefined };
    }
  };

  const activeDateRange = getDateRange();

  // Filter orders by date
  const filteredOrders = orders.filter(order => {
    if (!activeDateRange.from && !activeDateRange.to) return true;
    
    const orderDate = new Date(order.created_at);
    if (activeDateRange.from && activeDateRange.to) {
      return isWithinInterval(orderDate, { start: activeDateRange.from, end: activeDateRange.to });
    } else if (activeDateRange.from) {
      return orderDate >= activeDateRange.from;
    } else if (activeDateRange.to) {
      return orderDate <= activeDateRange.to;
    }
    return true;
  });

  // Calculate filtered stats
  const filteredStats = {
    totalOrders: filteredOrders.length,
    paidOrders: filteredOrders.filter(o => o.payment_status === 'paid').length,
    pendingOrders: filteredOrders.filter(o => o.payment_status === 'pending').length,
    revenue: filteredOrders
      .filter(o => o.payment_status === 'paid')
      .reduce((sum, o) => sum + Number(o.product_price), 0),
  };

  const conversionRate = filteredStats.totalOrders > 0 
    ? Math.round((filteredStats.paidOrders / filteredStats.totalOrders) * 100) 
    : 0;

  const handleDatePreset = (preset: DatePreset) => {
    setDatePreset(preset);
    if (preset !== 'custom') {
      setDateRange({ from: undefined, to: undefined });
    }
  };

  const handleCustomDateSelect = (range: { from: Date | undefined; to: Date | undefined } | undefined) => {
    if (range) {
      setDateRange(range);
      setDatePreset('custom');
    }
  };

  const getDateLabel = () => {
    switch (datePreset) {
      case 'today': return 'Hoje';
      case '7days': return 'Últimos 7 dias';
      case '30days': return 'Últimos 30 dias';
      case 'all': return 'Todo período';
      case 'custom': 
        if (dateRange.from && dateRange.to) {
          return `${format(dateRange.from, "dd/MM", { locale: ptBR })} - ${format(dateRange.to, "dd/MM", { locale: ptBR })}`;
        }
        return 'Período personalizado';
      default: return '';
    }
  };

  const statsCards = [
    {
      icon: Users,
      label: "Visitantes ao Vivo",
      value: visitorsLoading ? "..." : visitors.length,
      description: "Na loja agora",
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-50 dark:bg-green-900/20",
      live: true,
    },
    {
      icon: ShoppingBag,
      label: "Pedidos",
      value: ordersLoading ? "..." : filteredStats.totalOrders,
      description: getDateLabel(),
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-50 dark:bg-blue-900/20",
    },
    {
      icon: DollarSign,
      label: "Faturamento",
      value: ordersLoading ? "..." : formatCurrency(filteredStats.revenue),
      description: `${filteredStats.paidOrders} pagos`,
      color: "text-emerald-600 dark:text-emerald-400",
      bgColor: "bg-emerald-50 dark:bg-emerald-900/20",
    },
    {
      icon: TrendingUp,
      label: "Total Histórico",
      value: ordersLoading ? "..." : formatCurrency(stats.totalRevenue),
      description: `${stats.paidOrders} pedidos pagos`,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-50 dark:bg-purple-900/20",
    },
    {
      icon: Clock,
      label: "Aguardando Pagamento",
      value: ordersLoading ? "..." : filteredStats.pendingOrders,
      description: "PIX pendente",
      color: "text-amber-600 dark:text-amber-400",
      bgColor: "bg-amber-50 dark:bg-amber-900/20",
    },
    {
      icon: CheckCircle2,
      label: "Taxa de Conversão",
      value: ordersLoading || filteredStats.totalOrders === 0 ? "..." : `${conversionRate}%`,
      description: "Pedidos pagos",
      color: "text-teal-600 dark:text-teal-400",
      bgColor: "bg-teal-50 dark:bg-teal-900/20",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-lg font-bold text-foreground mb-1">Dashboard</h2>
          <p className="text-sm text-muted-foreground">Visão geral do seu negócio</p>
        </div>
      </div>

      {/* Date filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <CalendarIcon className="h-4 w-4 text-muted-foreground shrink-0" />
        {[
          { id: 'today' as const, label: 'Hoje' },
          { id: '7days' as const, label: '7 dias' },
          { id: '30days' as const, label: '30 dias' },
          { id: 'all' as const, label: 'Tudo' },
        ].map(preset => (
          <button
            key={preset.id}
            onClick={() => handleDatePreset(preset.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              datePreset === preset.id
                ? 'bg-brand text-brand-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {preset.label}
          </button>
        ))}
        
        {/* Custom date range picker */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant={datePreset === 'custom' ? 'default' : 'outline'}
              size="sm"
              className={cn(
                "h-7 text-xs rounded-full",
                datePreset === 'custom' && "bg-brand text-brand-foreground hover:bg-brand/90"
              )}
            >
              <CalendarIcon className="h-3 w-3 mr-1" />
              {datePreset === 'custom' && dateRange.from ? (
                dateRange.to ? (
                  <>
                    {format(dateRange.from, "dd/MM", { locale: ptBR })} - {format(dateRange.to, "dd/MM", { locale: ptBR })}
                  </>
                ) : (
                  format(dateRange.from, "dd/MM/yyyy", { locale: ptBR })
                )
              ) : (
                "Personalizado"
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="range"
              selected={dateRange}
              onSelect={handleCustomDateSelect}
              numberOfMonths={1}
              locale={ptBR}
              className="p-3 pointer-events-auto"
            />
          </PopoverContent>
        </Popover>

        {datePreset !== 'today' && (
          <button
            onClick={() => handleDatePreset('today')}
            className="p-1.5 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title="Voltar para hoje"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {statsCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border bg-card p-4 transition-all hover:shadow-sm relative"
          >
            {card.live && (
              <span className="absolute top-3 right-3 relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
            )}
            <div className="flex items-start gap-3">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.bgColor}`}>
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground truncate">{card.label}</p>
                <p className="text-lg font-bold text-foreground truncate">{card.value}</p>
                <p className="text-xs text-muted-foreground truncate">{card.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
