ALTER TABLE public.test_attempts DROP CONSTRAINT IF EXISTS test_attempts_nonneg;
ALTER TABLE public.test_attempts ADD CONSTRAINT test_attempts_nonneg CHECK (
  total_questions >= 0 AND attempted >= 0 AND correct >= 0 AND wrong >= 0
  AND max_score >= 0 AND duration_seconds >= 0 AND score >= -max_score
) NOT VALID;