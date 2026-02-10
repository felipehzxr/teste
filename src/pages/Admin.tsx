import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { 
  ShieldCheck, 
  LogOut, 
  LayoutDashboard, 
  ShoppingBag,
  Users,
  Radio,
  Moon,
  Sun
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminOrders } from "@/components/admin/AdminOrders";
import { AdminLiveVisitors } from "@/components/admin/AdminLiveVisitors";
import boticarioLogo from "@/assets/boticario-wordmark-black.png";
import boticarioLogoWhite from "@/assets/boticario-wordmark.png";

type AdminTab = 'dashboard' | 'orders' | 'visitors';

export default function Admin() {
  const navigate = useNavigate();
  const { user, isAdmin, isLoading, signOut } = useAdminAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const { theme, setTheme } = useTheme();

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) {
      navigate("/admin/login", { replace: true });
    }
  }, [user, isAdmin, isLoading, navigate]);

  // Show loading state - never show admin content until verified
  if (isLoading || !user || !isAdmin) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 border-2 border-brand/30 border-t-brand rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">Verificando acesso...</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'dashboard' as const, icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'orders' as const, icon: ShoppingBag, label: 'Pedidos' },
    { id: 'visitors' as const, icon: Radio, label: 'Ao Vivo' },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background">
        <div className="flex h-14 items-center justify-between px-4 max-w-screen-xl mx-auto">
          <div className="flex items-center gap-3">
            <img
              src={theme === "dark" ? boticarioLogoWhite : boticarioLogo}
              alt="O Boticário"
              className="h-5 object-contain"
            />
            <div className="h-5 w-px bg-border" />
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-brand" />
              <span className="text-sm font-semibold text-foreground">Admin</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="text-muted-foreground hover:text-foreground"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={signOut}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="sticky top-14 z-40 w-full border-b bg-background/95 backdrop-blur">
        <div className="flex max-w-screen-xl mx-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'border-brand text-brand'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-screen-xl mx-auto px-4 py-6">
        {/* User Info */}
        <div className="rounded-2xl bg-brand/5 border border-brand/10 p-3 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-brand" />
            <span className="text-sm text-brand">
              Logado como: <strong>{user.email}</strong>
            </span>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'dashboard' && <AdminDashboard />}
        {activeTab === 'orders' && <AdminOrders />}
        {activeTab === 'visitors' && <AdminLiveVisitors />}
      </main>
    </div>
  );
}
