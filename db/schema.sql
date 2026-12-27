-- MiniVerse tables. Runs before every build and is safe to run again.

-- Login (names and columns are the ones Better Auth expects)
create table if not exists "user" (
  "id" text primary key, "name" text not null, "email" text not null unique, "emailVerified" boolean not null default false,
  "image" text, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now()
);
create table if not exists "session" (
  "id" text primary key, "expiresAt" timestamptz not null, "token" text not null unique, "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(), "ipAddress" text, "userAgent" text, "userId" text not null references "user"("id") on delete cascade
);
create index if not exists session_user_id on "session"("userId");
create table if not exists "account" (
  "id" text primary key, "accountId" text not null, "providerId" text not null, "userId" text not null references "user"("id") on delete cascade,
  "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz,
  "scope" text, "password" text, "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now()
);
create index if not exists account_user on "account"("userId");
create table if not exists "verification" (
  "id" text primary key, "identifier" text not null, "value" text not null, "expiresAt" timestamptz not null,
  "createdAt" timestamptz not null default now(), "updatedAt" timestamptz not null default now()
);
create index if not exists verification_identifier on "verification"("identifier");
create table if not exists "rateLimit" ("id" text primary key, "key" text not null unique, "count" integer not null, "lastRequest" bigint not null);

-- Collectors
create table if not exists profile (
  user_id text primary key references "user"("id") on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  name text not null check (char_length(name) between 1 and 40),
  bio text not null default '' check (char_length(bio) <= 120),
  avatar text not null, wall text not null,
  is_public boolean not null default true,
  currency text not null default '৳' check (currency in ('৳', '$', '€')),
  created_at timestamptz not null default now()
);
create table if not exists series (
  id uuid primary key, owner_id text not null references profile(user_id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60), total int not null check (total between 1 and 200),
  color text not null, created_at timestamptz not null default now()
);
create index if not exists series_owner on series(owner_id);
create table if not exists photo (
  id uuid primary key default gen_random_uuid(), bytes bytea not null check (octet_length(bytes) <= 900000), created_at timestamptz not null default now()
);
create table if not exists fig (
  id uuid primary key, owner_id text not null references profile(user_id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  series_id uuid references series(id) on delete set null,
  figure text, photo_id uuid references photo(id) on delete set null,
  status text not null check (status in ('owned', 'wishlist', 'trade')),
  condition text not null check (condition in ('sealed', 'loose', 'complete')),
  price numeric(10, 2) check (price >= 0), price_public boolean not null default false,
  note text not null default '' check (char_length(note) <= 300),
  created_at timestamptz not null default now()
);
create index if not exists fig_owner on fig(owner_id);
create index if not exists fig_photo on fig(photo_id);

-- a photo goes when no figure uses it any more
create or replace function drop_unused_photo() returns trigger language plpgsql as $$
begin
  if old.photo_id is not null and (tg_op = 'DELETE' or new.photo_id is distinct from old.photo_id) then
    delete from photo p where p.id = old.photo_id and not exists (select 1 from fig f where f.photo_id = p.id);
  end if;
  return null;
end $$;
drop trigger if exists fig_photo_gone on fig;
create trigger fig_photo_gone after delete or update of photo_id on fig for each row execute function drop_unused_photo();

-- The street
create table if not exists lamp (
  user_id text not null references profile(user_id) on delete cascade, from_id text not null references profile(user_id) on delete cascade,
  created_at timestamptz not null default now(), primary key (user_id, from_id), check (user_id <> from_id)
);
create table if not exists note (
  id uuid primary key, user_id text not null references profile(user_id) on delete cascade, from_id text not null references profile(user_id) on delete cascade,
  text text not null check (char_length(text) between 1 and 120), created_at timestamptz not null default now()
);
create index if not exists note_user on note(user_id);
create table if not exists friend (
  from_id text not null references profile(user_id) on delete cascade, to_id text not null references profile(user_id) on delete cascade,
  accepted boolean not null default false, created_at timestamptz not null default now(), primary key (from_id, to_id), check (from_id <> to_id)
);
-- one row per pair, whoever knocked first
create unique index if not exists friend_pair on friend (least(from_id, to_id), greatest(from_id, to_id));
create table if not exists scene (
  id uuid primary key, user_id text not null references profile(user_id) on delete cascade,
  title text not null default '' check (char_length(title) <= 48), backdrop text not null check (backdrop in ('sunset', 'rain', 'moon', 'fire')),
  cast_list jsonb not null, created_at timestamptz not null default now()
);
create index if not exists scene_user on scene(user_id);
create table if not exists swap (
  id uuid primary key, from_id text not null references profile(user_id) on delete cascade, to_id text not null references profile(user_id) on delete cascade,
  give uuid not null references fig(id) on delete cascade, get uuid not null references fig(id) on delete cascade,
  state text not null default 'open' check (state in ('open', 'done', 'no')), created_at timestamptz not null default now(), check (from_id <> to_id)
);
create index if not exists swap_from on swap(from_id);
create index if not exists swap_to on swap(to_id);

-- Glass cases. The older tables above stay, so nothing anyone saved is lost.
create table if not exists glass_case (
  id uuid primary key default gen_random_uuid(), owner_id text not null references profile(user_id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  color text not null default 'yellow' check (color in ('coral', 'blue', 'yellow', 'lilac', 'mint', 'peach')),
  show_prices boolean not null default false, created_at timestamptz not null default now()
);
create index if not exists glass_case_owner on glass_case(owner_id);
alter table fig add column if not exists case_id uuid references glass_case(id) on delete cascade;
create index if not exists fig_case on fig(case_id, created_at desc);
alter table photo add column if not exists mime text not null default 'image/jpeg' check (mime in ('image/jpeg', 'image/png', 'image/webp'));
alter table photo add column if not exists thumb bytea check (octet_length(thumb) <= 150000);
-- true when the background was cut away
alter table photo add column if not exists cut boolean not null default false;

-- figures from before the cases move into "My collection"
insert into glass_case (owner_id, name)
  select distinct f.owner_id, 'My collection' from fig f
  where f.case_id is null and not exists (select 1 from glass_case g where g.owner_id = f.owner_id and g.name = 'My collection');
update fig f set case_id = (select g.id from glass_case g where g.owner_id = f.owner_id and g.name = 'My collection' order by g.created_at limit 1)
  where f.case_id is null;

create table if not exists fig_like (
  fig_id uuid not null references fig(id) on delete cascade, user_id text not null references profile(user_id) on delete cascade,
  created_at timestamptz not null default now(), primary key (fig_id, user_id)
);
create index if not exists fig_like_user on fig_like(user_id, created_at);
create table if not exists block (
  from_id text not null references profile(user_id) on delete cascade, to_id text not null references profile(user_id) on delete cascade,
  created_at timestamptz not null default now(), primary key (from_id, to_id), check (from_id <> to_id)
);
create index if not exists block_to on block(to_id);
create table if not exists report (
  id uuid primary key default gen_random_uuid(), from_id text not null references profile(user_id) on delete cascade,
  about_id text not null references profile(user_id) on delete cascade, fig_id uuid references fig(id) on delete cascade,
  reason text not null check (char_length(reason) between 1 and 300), closed boolean not null default false, created_at timestamptz not null default now()
);
create index if not exists report_open on report(created_at) where not closed;

-- the picture behind the shelves; null means "guess from the name of the case"
alter table glass_case add column if not exists scene text check (scene in ('plain', 'city', 'midnight', 'castle', 'space', 'forest', 'desert'));
-- where a figure stands after its owner arranged the case; null means new, at the front
alter table fig add column if not exists position int;
