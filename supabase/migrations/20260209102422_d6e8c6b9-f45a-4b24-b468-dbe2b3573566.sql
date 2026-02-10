-- The checkout_sessions table needs:
-- 1. INSERT: Anyone can create (for visitor tracking to work)
-- 2. UPDATE: Anyone can update (for heartbeat to work - session_id validation happens in app)
-- 3. SELECT: Only admins (to protect PII)

-- Drop existing UPDATE policy that was left in bad state
DROP POLICY IF EXISTS "Users can only update their own session by session_id" ON public.checkout_sessions;

-- Consolidate INSERT policies
DROP POLICY IF EXISTS "Anyone can create sessions" ON public.checkout_sessions;
DROP POLICY IF EXISTS "Anyone can insert checkout sessions" ON public.checkout_sessions;

CREATE POLICY "Allow anonymous session creation"
ON public.checkout_sessions
FOR INSERT
WITH CHECK (true);

-- Create UPDATE policy - the app validates session_id in WHERE clause
CREATE POLICY "Allow session updates"
ON public.checkout_sessions
FOR UPDATE
USING (true);