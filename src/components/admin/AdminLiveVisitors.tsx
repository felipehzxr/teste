import { useState } from "react";
import { format, startOfDay, endOfDay, subDays, isWithinInterval } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Users, MapPin, ShoppingCart, Eye, Clock, Smartphone, Phone, Globe, Timer, ExternalLink, CalendarIcon, X, History } from "lucide-react";
import { useLiveVisitors, type LiveVisitor } from "@/hooks/useLiveVisitors";
import { useVisitorHistory } from "@/hooks/useVisitorHistory";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type ViewMode = 'live' | 'history';
type DatePreset = 'today' | '7days' | '30days' | 'all' | 'custom';

export function AdminLiveVisitors() {
  const { visitors: liveVisitors, isLoading: liveLoading, error: liveError } = useLiveVisitors();
  const [viewMode, setViewMode] = useState<ViewMode>('live');
  const [datePreset, setDatePreset] = useState<DatePreset>('today');
  const [dateRange, setDateRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: startOfDay(new Date()),
    to: endOfDay(new Date()),
  });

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
  const { visitors: historyVisitors, stats: historyStats, isLoading: historyLoading, error: historyError } = useVisitorHistory(
    viewMode === 'history' ? activeDateRange : { from: undefined, to: undefined }
  );

  const visitors = viewMode === 'live' ? liveVisitors : historyVisitors;
  const isLoading = viewMode === 'live' ? liveLoading : historyLoading;
  const error = viewMode === 'live' ? liveError : historyError;

  const formatTimeAgo = (date: string) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (seconds < 10) return "agora";
    if (seconds < 60) return `${seconds}s atrás`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m atrás`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h atrás`;
    const days = Math.floor(hours / 24);
    return `${days}d atrás`;
  };

  const formatSessionDuration = (createdAt: string) => {
    const seconds = Math.floor((Date.now() - new Date(createdAt).getTime()) / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}min`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes}min`;
  };

  const formatDateTime = (date: string) => {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(date));
  };

  const getStepLabel = (step: string | null, page: string | null) => {
    if (page === 'checkout') {
      switch (step) {
        case 'personal': return 'Preenchendo dados';
        case 'address': return 'Preenchendo endereço';
        case 'shipping': return 'Escolhendo frete';
        case 'payment': return 'Finalizando pagamento';
        default: return 'No checkout';
      }
    }
    if (page === 'product') return 'Vendo produto';
    if (page === 'pix-payment') return 'Pagando PIX';
    if (page === 'index') return 'Na vitrine';
    return 'Navegando';
  };

  const getStepColor = (step: string | null, page: string | null, isActive: boolean) => {
    if (!isActive) return 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400';
    if (page === 'pix-payment') return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
    if (page === 'checkout') {
      if (step === 'payment') return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
      return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400';
    }
    if (page === 'product') return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
    return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
  };

  const handleDatePreset = (preset: DatePreset) => {
    setDatePreset(preset);
    if (preset !== 'custom') {
      const now = new Date();
      switch (preset) {
        case 'today':
          setDateRange({ from: startOfDay(now), to: endOfDay(now) });
          break;
        case '7days':
          setDateRange({ from: startOfDay(subDays(now, 7)), to: endOfDay(now) });
          break;
        case '30days':
          setDateRange({ from: startOfDay(subDays(now, 30)), to: endOfDay(now) });
          break;
        default:
          setDateRange({ from: undefined, to: undefined });
      }
    }
  };

  const handleCustomDateSelect = (range: { from: Date | undefined; to: Date | undefined } | undefined) => {
    if (range) {
      setDateRange(range);
      setDatePreset('custom');
    }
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

  // Group by page
  const inCheckout = visitors.filter(v => v.page === 'checkout' || v.page === 'pix-payment');
  const inProduct = visitors.filter(v => v.page === 'product');
  const inStore = visitors.filter(v => v.page !== 'checkout' && v.page !== 'pix-payment' && v.page !== 'product');

  return (
    <div className="space-y-6">
      {/* View mode toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setViewMode('live')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            viewMode === 'live'
              ? 'bg-brand text-brand-foreground'
              : 'bg-muted text-muted-foreground hover:bg-muted/80'
          }`}
        >
          <span className="relative flex h-2 w-2">
            <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${viewMode === 'live' ? 'animate-ping bg-white' : 'bg-current'}`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${viewMode === 'live' ? 'bg-white' : 'bg-current'}`}></span>
          </span>
          Ao Vivo
        </button>
        <button
          onClick={() => setViewMode('history')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            viewMode === 'history'
              ? 'bg-brand text-brand-foreground'
              : 'bg-muted text-muted-foreground hover:bg-muted/80'
          }`}
        >
          <History className="h-4 w-4" />
          Histórico
        </button>
      </div>

      {/* Date filters (only for history mode) */}
      {viewMode === 'history' && (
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
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-foreground mb-1">
            {viewMode === 'live' ? 'Visitantes ao Vivo' : 'Histórico de Visitantes'}
          </h2>
          <p className="text-sm text-muted-foreground">
            {visitors.length} {viewMode === 'live' ? 'pessoas na loja agora' : 'sessões registradas'}
          </p>
        </div>
        {viewMode === 'live' && (
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <span className="text-sm font-medium text-green-600">Ao vivo</span>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border bg-card p-3 text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <ShoppingCart className="h-4 w-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold text-foreground">{inCheckout.length}</p>
          <p className="text-xs text-muted-foreground">No Checkout</p>
        </div>
        <div className="rounded-xl border bg-card p-3 text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <Eye className="h-4 w-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-foreground">{inProduct.length}</p>
          <p className="text-xs text-muted-foreground">Vendo Produto</p>
        </div>
        <div className="rounded-xl border bg-card p-3 text-center">
          <div className="flex items-center justify-center gap-1 mb-1">
            <Users className="h-4 w-4 text-gray-600" />
          </div>
          <p className="text-2xl font-bold text-foreground">{inStore.length}</p>
          <p className="text-xs text-muted-foreground">Na Loja</p>
        </div>
      </div>

      {visitors.length === 0 ? (
        <div className="rounded-2xl border bg-card p-8 text-center">
          <Users className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">
            {viewMode === 'live' ? 'Nenhum visitante no momento' : 'Nenhuma sessão encontrada'}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {viewMode === 'live' ? 'Os visitantes aparecerão aqui em tempo real' : 'Tente outro período'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visitors.map((visitor) => (
            <VisitorCard 
              key={visitor.id} 
              visitor={visitor} 
              viewMode={viewMode}
              formatTimeAgo={formatTimeAgo} 
              formatSessionDuration={formatSessionDuration}
              formatDateTime={formatDateTime}
              getStepLabel={getStepLabel} 
              getStepColor={getStepColor} 
            />
          ))}
        </div>
      )}
    </div>
  );
}

function VisitorCard({ 
  visitor, 
  viewMode,
  formatTimeAgo, 
  formatSessionDuration,
  formatDateTime,
  getStepLabel, 
  getStepColor 
}: { 
  visitor: LiveVisitor; 
  viewMode: ViewMode;
  formatTimeAgo: (date: string) => string;
  formatSessionDuration: (date: string) => string;
  formatDateTime: (date: string) => string;
  getStepLabel: (step: string | null, page: string | null) => string;
  getStepColor: (step: string | null, page: string | null, isActive: boolean) => string;
}) {
  const isActive = visitor.is_active && viewMode === 'live';
  
  return (
    <div className={cn(
      "rounded-2xl border bg-card p-4 transition-all hover:shadow-md",
      !isActive && viewMode === 'history' && "opacity-80"
    )}>
      {/* Header with status and live indicator */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${getStepColor(visitor.current_step, visitor.page, isActive)}`}>
            {getStepLabel(visitor.current_step, visitor.page)}
          </span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {viewMode === 'live' ? formatTimeAgo(visitor.last_seen_at) : formatDateTime(visitor.created_at)}
          </span>
        </div>
        {isActive && (
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
          </span>
        )}
        {!isActive && viewMode === 'history' && (
          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
            Saiu
          </span>
        )}
      </div>

      {/* Customer info */}
      <div className="space-y-2">
        {visitor.customer_name ? (
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-brand shrink-0" />
            <span className="font-semibold text-foreground">{visitor.customer_name}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-muted-foreground italic">Visitante anônimo</span>
          </div>
        )}
        
        {visitor.customer_phone && (
          <div className="flex items-center gap-2 text-sm">
            <Phone className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <span className="text-foreground">{visitor.customer_phone}</span>
          </div>
        )}

        {visitor.product_name && (
          <div className="flex items-center gap-2 text-sm">
            <Smartphone className="h-3.5 w-3.5 text-blue-500 shrink-0" />
            <span className="text-foreground">{visitor.product_name}</span>
            {visitor.product_slug && (
              <Link 
                to={`/produto/${visitor.product_slug}`} 
                target="_blank"
                className="text-brand hover:underline"
              >
                <ExternalLink className="h-3 w-3" />
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Location and session info */}
      <div className="mt-3 pt-3 border-t border-border/50 grid grid-cols-2 gap-2 text-xs">
        {/* Location */}
        <div className="space-y-1">
          {(visitor.location_city || visitor.location_state) && (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <MapPin className="h-3 w-3 shrink-0" />
              <span>
                {visitor.location_city}
                {visitor.location_city && visitor.location_state && ', '}
                {visitor.location_state}
              </span>
            </div>
          )}
          {visitor.location_country && (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Globe className="h-3 w-3 shrink-0" />
              <span>{visitor.location_country}</span>
            </div>
          )}
        </div>

        {/* Session info */}
        <div className="space-y-1 text-right">
          <div className="flex items-center gap-1.5 text-muted-foreground justify-end">
            <Timer className="h-3 w-3 shrink-0" />
            <span>Sessão: {formatSessionDuration(visitor.created_at)}</span>
          </div>
          {visitor.ip_address && (
            <div className="text-muted-foreground/60 font-mono text-[10px]">
              IP: {visitor.ip_address}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
