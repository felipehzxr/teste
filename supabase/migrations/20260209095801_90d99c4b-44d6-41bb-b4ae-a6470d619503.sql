-- Tabela de pedidos para armazenar pagamentos
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  customer_phone TEXT NOT NULL,
  customer_cpf TEXT NOT NULL,
  
  -- Endereço
  address_cep TEXT,
  address_street TEXT,
  address_number TEXT,
  address_complement TEXT,
  address_neighborhood TEXT,
  address_city TEXT,
  address_state TEXT,
  
  -- Produto
  product_name TEXT NOT NULL,
  product_slug TEXT,
  product_price DECIMAL(10,2) NOT NULL,
  product_quantity INTEGER DEFAULT 1,
  
  -- Pagamento
  payment_method TEXT DEFAULT 'pix',
  payment_status TEXT DEFAULT 'pending',
  payment_id TEXT,
  pix_code TEXT,
  pix_qrcode TEXT,
  
  -- Metadados
  ip_address TEXT,
  user_agent TEXT,
  location_city TEXT,
  location_state TEXT,
  location_country TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  paid_at TIMESTAMP WITH TIME ZONE
);

-- Tabela de sessões de checkout ao vivo
CREATE TABLE public.checkout_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL UNIQUE,
  
  -- Dados do visitante
  customer_name TEXT,
  customer_phone TEXT,
  product_name TEXT,
  product_slug TEXT,
  
  -- Localização
  ip_address TEXT,
  location_city TEXT,
  location_state TEXT,
  location_country TEXT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  
  -- Status
  current_step TEXT DEFAULT 'viewing',
  page TEXT DEFAULT 'index',
  is_active BOOLEAN DEFAULT true,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_seen_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Índices para performance
CREATE INDEX idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX idx_orders_payment_status ON public.orders(payment_status);
CREATE INDEX idx_checkout_sessions_active ON public.checkout_sessions(is_active) WHERE is_active = true;
CREATE INDEX idx_checkout_sessions_last_seen ON public.checkout_sessions(last_seen_at DESC);

-- Enable RLS
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checkout_sessions ENABLE ROW LEVEL SECURITY;

-- Policies para orders (apenas admins podem ver)
CREATE POLICY "Admins can view all orders"
ON public.orders
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update orders"
ON public.orders
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Policy para inserir pedidos (público - vem do checkout)
CREATE POLICY "Anyone can create orders"
ON public.orders
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Policies para checkout_sessions
CREATE POLICY "Admins can view all sessions"
ON public.checkout_sessions
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can create sessions"
ON public.checkout_sessions
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Anyone can update their session"
ON public.checkout_sessions
FOR UPDATE
TO anon, authenticated
USING (true);

-- Enable realtime para checkout_sessions
ALTER PUBLICATION supabase_realtime ADD TABLE public.checkout_sessions;

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_orders_updated_at
BEFORE UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_checkout_sessions_updated_at
BEFORE UPDATE ON public.checkout_sessions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();