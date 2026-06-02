
-- Enums
create type public.app_role as enum ('admin', 'student');

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- User roles
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "Roles viewable by everyone"
  on public.user_roles for select using (true);
create policy "Admins manage roles"
  on public.user_roles for all using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- Signup trigger: create profile + assign role (first user = admin, rest = student)
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  user_count int;
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)), new.raw_user_meta_data->>'avatar_url');

  select count(*) into user_count from public.user_roles;
  if user_count = 0 then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  else
    insert into public.user_roles (user_id, role) values (new.id, 'student');
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Categories
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  icon text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.categories enable row level security;
create policy "Categories public read" on public.categories for select using (true);
create policy "Admins manage categories" on public.categories for all
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- Courses
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  slug text not null unique,
  title text not null,
  subtitle text,
  description text,
  thumbnail_url text,
  level text not null default 'Beginner',
  instructor text,
  duration_minutes int default 0,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.courses enable row level security;
create policy "Courses public read" on public.courses for select using (true);
create policy "Admins manage courses" on public.courses for all
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- Lessons
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  description text,
  youtube_id text not null,
  duration_seconds int default 0,
  position int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.lessons enable row level security;
create policy "Lessons public read" on public.lessons for select using (true);
create policy "Admins manage lessons" on public.lessons for all
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- Enrollments
create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (user_id, course_id)
);
alter table public.enrollments enable row level security;
create policy "Users view own enrollments" on public.enrollments for select
  using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));
create policy "Users insert own enrollments" on public.enrollments for insert
  with check (auth.uid() = user_id);
create policy "Users update own enrollments" on public.enrollments for update
  using (auth.uid() = user_id);
create policy "Users delete own enrollments" on public.enrollments for delete
  using (auth.uid() = user_id);

-- Lesson progress
create table public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  completed boolean not null default false,
  completed_at timestamptz,
  unique (user_id, lesson_id)
);
alter table public.lesson_progress enable row level security;
create policy "Users view own progress" on public.lesson_progress for select
  using (auth.uid() = user_id);
create policy "Users insert own progress" on public.lesson_progress for insert
  with check (auth.uid() = user_id);
create policy "Users update own progress" on public.lesson_progress for update
  using (auth.uid() = user_id);
create policy "Users delete own progress" on public.lesson_progress for delete
  using (auth.uid() = user_id);

-- Reviews
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (user_id, course_id)
);
alter table public.reviews enable row level security;
create policy "Reviews public read" on public.reviews for select using (true);
create policy "Users insert own review" on public.reviews for insert
  with check (auth.uid() = user_id);
create policy "Users update own review" on public.reviews for update
  using (auth.uid() = user_id);
create policy "Users delete own review" on public.reviews for delete
  using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));

-- Certificates
create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  issued_at timestamptz not null default now(),
  unique (user_id, course_id)
);
alter table public.certificates enable row level security;
create policy "Certificates public read" on public.certificates for select using (true);
create policy "Users insert own certificate" on public.certificates for insert
  with check (auth.uid() = user_id);
