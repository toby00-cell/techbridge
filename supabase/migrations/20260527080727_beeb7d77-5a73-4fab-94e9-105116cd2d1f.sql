
ALTER TABLE public.enrollments
  ADD COLUMN IF NOT EXISTS paid_at timestamptz,
  ADD COLUMN IF NOT EXISTS payment_reference text,
  ADD COLUMN IF NOT EXISTS amount numeric NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX IF NOT EXISTS enrollments_payment_reference_key
  ON public.enrollments(payment_reference) WHERE payment_reference IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS enrollments_user_course_key
  ON public.enrollments(user_id, course_id);

-- Drop old permissive insert; only service role (server fn) creates paid enrollments.
DROP POLICY IF EXISTS "Users insert own enrollments" ON public.enrollments;

-- Lesson comments / reviews
CREATE TABLE public.lesson_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  lesson_id uuid NOT NULL,
  course_id uuid NOT NULL,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);

GRANT SELECT ON public.lesson_comments TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lesson_comments TO authenticated;
GRANT ALL ON public.lesson_comments TO service_role;

ALTER TABLE public.lesson_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lesson comments public read"
  ON public.lesson_comments FOR SELECT USING (true);

CREATE POLICY "Users insert own lesson comments"
  ON public.lesson_comments FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own lesson comments"
  ON public.lesson_comments FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users delete own lesson comments"
  ON public.lesson_comments FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS lesson_comments_lesson_idx ON public.lesson_comments(lesson_id);
