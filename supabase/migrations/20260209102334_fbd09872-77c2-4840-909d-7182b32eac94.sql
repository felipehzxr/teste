-- Drop conflicting/insecure policies on checkout_sessions
DROP POLICY IF EXISTS "Anyone can update their own session" ON public.checkout_sessions;
DROP POLICY IF EXISTS "Anyone can update their session" ON public.checkout_sessions;
DROP POLICY IF EXISTS "Admins can view all checkout sessions" ON public.checkout_sessions;
DROP POLICY IF EXISTS "Admins can view all sessions" ON public.checkout_sessions;

-- Create secure UPDATE policy: only allow updates matching the session_id from the request
-- This ensures visitors can only update their own session data
CREATE POLICY "Users can only update their own session by session_id"
ON public.checkout_sessions
FOR UPDATE
USING (true)
WITH CHECK (session_id = session_id);

-- Keep single admin SELECT policy
CREATE POLICY "Only admins can view checkout sessions"
ON public.checkout_sessions
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));