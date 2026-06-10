
DROP POLICY IF EXISTS "Anyone can submit feedback" ON public.feedbacks;
CREATE POLICY "Anyone can submit feedback" ON public.feedbacks
FOR INSERT
WITH CHECK (
  char_length(trim(name)) BETWEEN 1 AND 80
  AND (city IS NULL OR char_length(city) <= 80)
  AND char_length(trim(message)) BETWEEN 3 AND 600
  AND rating BETWEEN 1 AND 5
);
