import { useState } from "react";
import { format, startOfDay, endOfDay, isWithinInterval, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ShoppingBag, Clock, CheckCircle2, XCircle, Eye, MapPin, Phone, Mail, User, Timer, CreditCard, Filter, Copy, Check, CalendarIcon, X } from "lucide-react";
import { useAdminOrders, type Order } from "@/hooks/useAdminOrders";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type StatusFilter = 'all' | 'paid' | 'pending' | 'cancelled';
type DatePreset = 'all' | 'today' | '7days' | '30days' | 'custom';

export function AdminOrders() {
  const { orders, stats, isLoading, error } = useAdminOrders();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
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

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  const formatTimeToPayment = (createdAt: string, paidAt: string | null) => {
    if (!paidAt) return null;
    const created = new Date(createdAt).getTime();
    const paid = new Date(paidAt).getTime();
    const diffSeconds = Math.floor((paid - created) / 1000);
    
    if (diffSeconds < 60) return `${diffSeconds}s`;
    const minutes = Math.floor(diffSeconds / 60);
    if (minutes < 60) return `${minutes}min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}min`;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
            <CheckCircle2 className="h-3 w-3" />
            Pago
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
            <Clock className="h-3 w-3" />
            Pendente
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
            <XCircle className="h-3 w-3" />
            Cancelado
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
            {status}
          </span>
        );
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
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

  const filteredOrders = orders.filter(order => {
    // Status filter
    if (statusFilter !== 'all' && order.payment_status !== statusFilter) {
      return false;
    }
    
    // Date filter
    if (activeDateRange.from || activeDateRange.to) {
      const orderDate = new Date(order.created_at);
      if (activeDateRange.from && activeDateRange.to) {
        if (!isWithinInterval(orderDate, { start: activeDateRange.from, end: activeDateRange.to })) {
          return false;
        }
      } else if (activeDateRange.from && orderDate < activeDateRange.from) {
        return false;
      } else if (activeDateRange.to && orderDate > activeDateRange.to) {
        return false;
      }
    }
    
    return true;
  });

  // Calculate filtered stats
  const filteredStats = {
    total: filteredOrders.length,
    paid: filteredOrders.filter(o => o.payment_status === 'paid').length,
    pending: filteredOrders.filter(o => o.payment_status === 'pending').length,
    revenue: filteredOrders
      .filter(o => o.payment_status === 'paid')
      .reduce((sum, o) => sum + Number(o.product_price), 0),
  };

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

  const clearDateFilter = () => {
    setDatePreset('all');
    setDateRange({ from: undefined, to: undefined });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 border-2 border-brand/30 border-t-brand rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with stats */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-lg font-bold text-foreground mb-1">Pedidos</h2>
          <p className="text-sm text-muted-foreground">
            {filteredStats.total} pedidos {datePreset !== 'all' && '(filtrado)'}
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm flex-wrap">
          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-lg dark:bg-green-900/30 dark:text-green-400">
            {filteredStats.paid} pagos
          </span>
          <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-lg dark:bg-amber-900/30 dark:text-amber-400">
            {filteredStats.pending} pendentes
          </span>
          {filteredStats.revenue > 0 && (
            <span className="px-2 py-1 bg-brand/10 text-brand rounded-lg font-semibold">
              {formatCurrency(filteredStats.revenue)}
            </span>
          )}
        </div>
      </div>

      {/* Date filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <CalendarIcon className="h-4 w-4 text-muted-foreground shrink-0" />
        {[
          { id: 'all' as const, label: 'Todo período' },
          { id: 'today' as const, label: 'Hoje' },
          { id: '7days' as const, label: '7 dias' },
          { id: '30days' as const, label: '30 dias' },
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

        {datePreset !== 'all' && (
          <button
            onClick={clearDateFilter}
            className="p-1.5 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title="Limpar filtro de data"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Status filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
        {[
          { id: 'all' as const, label: 'Todos' },
          { id: 'paid' as const, label: 'Pagos' },
          { id: 'pending' as const, label: 'Pendentes' },
          { id: 'cancelled' as const, label: 'Cancelados' },
        ].map(filter => (
          <button
            key={filter.id}
            onClick={() => setStatusFilter(filter.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              statusFilter === filter.id
                ? 'bg-brand text-brand-foreground'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border bg-card p-8 text-center">
          <ShoppingBag className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">
            {statusFilter === 'all' ? 'Nenhum pedido ainda' : `Nenhum pedido ${statusFilter === 'paid' ? 'pago' : statusFilter === 'pending' ? 'pendente' : 'cancelado'}`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border bg-card p-4 transition-all hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <p className="font-semibold text-foreground">
                      {order.customer_name}
                    </p>
                    {getStatusBadge(order.payment_status)}
                    {order.paid_at && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                        <Timer className="h-3 w-3" />
                        Pagou em {formatTimeToPayment(order.created_at, order.paid_at)}
                      </span>
                    )}
                  </div>
                  
                  <p className="text-sm text-foreground mb-1">
                    {order.product_name}
                  </p>
                  
                  <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDate(order.created_at)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {order.customer_phone}
                    </span>
                    {order.location_city && order.location_state && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {order.location_city}, {order.location_state}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-lg text-brand">
                    {formatCurrency(Number(order.product_price))}
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 h-8 text-xs"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    Ver tudo
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detalhes do Pedido</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              {/* Status and Time */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                {getStatusBadge(selectedOrder.payment_status)}
                <span className="text-sm text-muted-foreground">
                  {formatDate(selectedOrder.created_at)}
                </span>
              </div>

              {/* Payment time */}
              {selectedOrder.paid_at && (
                <div className="rounded-xl bg-green-50 dark:bg-green-900/20 p-4 space-y-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <p className="font-semibold text-green-700 dark:text-green-400">Pagamento Confirmado</p>
                  </div>
                  <p className="text-sm text-green-600 dark:text-green-400">
                    {formatDate(selectedOrder.paid_at)}
                  </p>
                  <p className="text-xs text-green-600/80 dark:text-green-400/80 flex items-center gap-1">
                    <Timer className="h-3 w-3" />
                    Tempo para pagar: {formatTimeToPayment(selectedOrder.created_at, selectedOrder.paid_at)}
                  </p>
                </div>
              )}

              {/* Customer */}
              <div className="rounded-xl bg-muted/50 p-4 space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Cliente</p>
                <div className="space-y-2">
                  <p className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="font-medium">{selectedOrder.customer_name}</span>
                  </p>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span>{selectedOrder.customer_phone}</span>
                    <button
                      onClick={() => copyToClipboard(selectedOrder.customer_phone, 'phone')}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {copiedId === 'phone' ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
                    </button>
                  </div>
                  {selectedOrder.customer_email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="truncate">{selectedOrder.customer_email}</span>
                      <button
                        onClick={() => copyToClipboard(selectedOrder.customer_email!, 'email')}
                        className="text-muted-foreground hover:text-foreground shrink-0"
                      >
                        {copiedId === 'email' ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
                      </button>
                    </div>
                  )}
                  <p className="text-sm text-muted-foreground">
                    CPF: {selectedOrder.customer_cpf}
                  </p>
                </div>
              </div>

              {/* Address */}
              {selectedOrder.address_street && (
                <div className="rounded-xl bg-muted/50 p-4 space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Endereço de Entrega</p>
                  <p className="text-sm font-medium">
                    {selectedOrder.address_street}, {selectedOrder.address_number}
                    {selectedOrder.address_complement && ` - ${selectedOrder.address_complement}`}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedOrder.address_neighborhood} - {selectedOrder.address_city}/{selectedOrder.address_state}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    CEP: {selectedOrder.address_cep}
                  </p>
                </div>
              )}

              {/* Product */}
              <div className="rounded-xl bg-muted/50 p-4 space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Produto</p>
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <p className="text-sm font-medium">{selectedOrder.product_name}</p>
                    <p className="text-xs text-muted-foreground">
                      Quantidade: {selectedOrder.product_quantity || 1}
                    </p>
                  </div>
                  <p className="font-bold text-lg text-brand shrink-0">
                    {formatCurrency(Number(selectedOrder.product_price))}
                  </p>
                </div>
              </div>

              {/* Location */}
              {selectedOrder.ip_address && (
                <div className="rounded-xl bg-muted/50 p-4 space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Localização do Cliente</p>
                  <p className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                    {selectedOrder.location_city && `${selectedOrder.location_city}, `}
                    {selectedOrder.location_state && `${selectedOrder.location_state}, `}
                    {selectedOrder.location_country}
                  </p>
                  <p className="text-xs text-muted-foreground font-mono">
                    IP: {selectedOrder.ip_address}
                  </p>
                </div>
              )}

              {/* Payment Info */}
              <div className="rounded-xl bg-muted/50 p-4 space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Pagamento</p>
                <div className="flex items-center gap-2 text-sm">
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                  <span className="uppercase">{selectedOrder.payment_method || 'PIX'}</span>
                </div>
                {selectedOrder.payment_id && (
                  <p className="text-xs text-muted-foreground font-mono break-all">
                    ID: {selectedOrder.payment_id}
                  </p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
