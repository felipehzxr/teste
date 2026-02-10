-- Drop existing INSERT policy for checkout_sessions
DROP POLICY IF EXISTS "Anyone can insert checkout sessions" ON checkout_sessions;

-- Create a more permissive INSERT policy that works for both anon and authenticated
CREATE POLICY "Anyone can insert checkout sessions"
ON checkout_sessions
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Drop and recreate UPDATE policy
DROP POLICY IF EXISTS "Anyone can update their own session" ON checkout_sessions;

CREATE POLICY "Anyone can update their own session"
ON checkout_sessions
FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

-- Ensure SELECT works for admins only
DROP POLICY IF EXISTS "Admins can view all checkout sessions" ON checkout_sessions;

CREATE POLICY "Admins can view all checkout sessions"
ON checkout_sessions
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));