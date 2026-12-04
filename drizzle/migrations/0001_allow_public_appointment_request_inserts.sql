GRANT INSERT ON public.appointment_requests TO anon;

CREATE POLICY "Visitors can submit appointment requests"
ON public.appointment_requests
FOR INSERT
TO anon
WITH CHECK (true);