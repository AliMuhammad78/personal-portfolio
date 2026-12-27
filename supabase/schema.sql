-- ============================================================
-- PERSONAL PORTFOLIO DATABASE
-- Muhammad Ali Saagar
-- ============================================================

begin;

-- ============================================================
-- 01. PRIVATE SCHEMA
-- ============================================================

create schema if not exists portfolio_private;

revoke all on schema portfolio_private
from public, anon, authenticated;


-- ============================================================
-- 02. ADMINISTRATOR ACCOUNTS
-- ============================================================

create table if not exists
portfolio_private.portfolio_admins (

    user_id uuid primary key
        references auth.users(id)
        on delete cascade,

    created_at timestamptz not null
        default now()

);

alter table portfolio_private.portfolio_admins
enable row level security;

revoke all on table
portfolio_private.portfolio_admins
from public, anon, authenticated;


-- ============================================================
-- 03. PRIVATE ADMINISTRATOR AUTHORIZATION FUNCTION
-- ============================================================

create or replace function
portfolio_private.is_admin()

returns boolean

language sql

stable

security definer

set search_path = ''

as $$

    select exists (

        select 1

        from portfolio_private.portfolio_admins as admin

        where admin.user_id = (
            select auth.uid()
        )

    );

$$;

-- Restrict access to the function.

revoke all on function
portfolio_private.is_admin()
from public, anon, authenticated;

grant usage on schema portfolio_private
to authenticated;

grant execute on function
portfolio_private.is_admin()
to authenticated;


-- ============================================================
-- 04. PUBLIC ADMINISTRATOR CHECK
-- ============================================================

-- This function only returns whether the current user
-- is an authorized portfolio administrator.

create or replace function
public.is_portfolio_admin()

returns boolean

language sql

stable

security invoker

set search_path = ''

as $$

    select portfolio_private.is_admin();

$$;

revoke all on function
public.is_portfolio_admin()
from public, anon, authenticated;

grant execute on function
public.is_portfolio_admin()
to authenticated;


-- ============================================================
-- 05. PORTFOLIO CONTENT TABLE
-- ============================================================

create table if not exists
public.portfolio_content (

    -- Unique record identifier.

    id uuid primary key
        default gen_random_uuid(),


    -- Type of portfolio content.

    collection text not null

        check (
            collection in (

                'profile',

                'projects',

                'certifications',

                'playlists',

                'skills',

                'education',

                'experience',

                'documents',

                'settings'

            )
        ),


    -- Stable identifier within a collection.
    -- Example: railguard-ai

    entry_key text not null

        check (
            char_length(entry_key)
            between 1 and 200

            and entry_key = btrim(entry_key)

            and entry_key <> ''
        ),


    -- Draft and published versions are separate rows.

    state text not null

        default 'draft'

        check (
            state in (
                'draft',
                'published'
            )
        ),


    -- Flexible content structure.

    data jsonb not null

        default '{}'::jsonb

        check (
            jsonb_typeof(data) = 'object'
        ),


    -- Controls ordering on the website.

    sort_order integer not null
        default 0,


    -- Creation and update timestamps.

    created_at timestamptz not null
        default now(),

    updated_at timestamptz not null
        default now(),


    -- Publication timestamp.

    published_at timestamptz,


    -- Only one draft and one published version
    -- per item in each collection.

    constraint portfolio_content_unique_version

        unique (
            collection,
            entry_key,
            state
        )

);


-- ============================================================
-- 06. DATABASE INDEXES
-- ============================================================

create index if not exists
portfolio_content_collection_state_idx

on public.portfolio_content (
    collection,
    state,
    sort_order
);


create index if not exists
portfolio_content_updated_at_idx

on public.portfolio_content (
    updated_at desc
);


-- ============================================================
-- 07. AUTOMATIC UPDATE TIMESTAMP
-- ============================================================

create or replace function
portfolio_private.set_updated_at()

returns trigger

language plpgsql

security invoker

set search_path = ''

as $$

begin

    new.updated_at = now();

    return new;

end;

$$;


drop trigger if exists
portfolio_content_set_updated_at

on public.portfolio_content;


create trigger portfolio_content_set_updated_at

before update

on public.portfolio_content

for each row

execute function
portfolio_private.set_updated_at();


-- ============================================================
-- 08. ENABLE ROW LEVEL SECURITY
-- ============================================================

alter table public.portfolio_content

enable row level security;


-- Remove unnecessary default permissions.

revoke all on table
public.portfolio_content

from public, anon, authenticated;


-- Anonymous visitors must use the filtered public view.
-- Direct anonymous access to this table is not granted.


-- Authenticated users may request these operations.
-- Actual access depends on the administrator policies.

grant select, insert, update, delete

on table public.portfolio_content

to authenticated;


-- ============================================================
-- 09. REMOVE LEGACY PUBLIC READ POLICIES
-- ============================================================

drop policy if exists
"Portfolio visitors can read published content"
on public.portfolio_content;

drop policy if exists
"Authenticated users can read allowed portfolio content"
on public.portfolio_content;

-- ============================================================
-- 10. ADMINISTRATOR-ONLY TABLE READ POLICY
-- ============================================================

drop policy if exists
"Portfolio administrators can read content"
on public.portfolio_content;

create policy
"Portfolio administrators can read content"

on public.portfolio_content

for select

to authenticated

using (
    (select portfolio_private.is_admin())
);


-- ============================================================
-- 11. ADMINISTRATOR INSERT POLICY
-- ============================================================

drop policy if exists
"Portfolio administrators can insert content"

on public.portfolio_content;


create policy
"Portfolio administrators can insert content"

on public.portfolio_content

for insert

to authenticated

with check (

    (
        select portfolio_private.is_admin()
    )

);


-- ============================================================
-- 12. ADMINISTRATOR UPDATE POLICY
-- ============================================================

drop policy if exists
"Portfolio administrators can update content"

on public.portfolio_content;


create policy
"Portfolio administrators can update content"

on public.portfolio_content

for update

to authenticated

using (

    (
        select portfolio_private.is_admin()
    )

)

with check (

    (
        select portfolio_private.is_admin()
    )

);


-- ============================================================
-- 13. ADMINISTRATOR DELETE POLICY
-- ============================================================

drop policy if exists
"Portfolio administrators can delete content"

on public.portfolio_content;


create policy
"Portfolio administrators can delete content"

on public.portfolio_content

for delete

to authenticated

using (

    (
        select portfolio_private.is_admin()
    )

);


-- ============================================================
-- 14. PUBLISH CONTENT FUNCTION
-- ============================================================

-- Copies a draft into its published version.
-- The original draft remains available for further editing.

create or replace function
public.publish_portfolio_entry (

    p_collection text,

    p_entry_key text

)

returns uuid

language plpgsql

security invoker

set search_path = ''

as $$

declare

    published_id uuid;

begin

    -- Verify administrator authorization.

    if not portfolio_private.is_admin() then

        raise exception
            'Administrator authorization required'

            using errcode = '42501';

    end if;


    -- Copy the requested draft into the published version.

    insert into public.portfolio_content (

        collection,

        entry_key,

        state,

        data,

        sort_order,

        published_at

    )

    select

        draft.collection,

        draft.entry_key,

        'published',

        draft.data,

        draft.sort_order,

        now()

    from public.portfolio_content as draft

    where draft.collection = p_collection

        and draft.entry_key = p_entry_key

        and draft.state = 'draft'


    -- Update an existing published record if available.

    on conflict (

        collection,

        entry_key,

        state

    )

    do update set

        data = excluded.data,

        sort_order = excluded.sort_order,

        published_at = excluded.published_at,

        updated_at = now()

    returning id into published_id;


    -- Ensure the requested draft exists.

    if published_id is null then

        raise exception
            'Draft record not found';

    end if;


    return published_id;

end;

$$;


revoke all on function
public.publish_portfolio_entry(text, text)

from public, anon, authenticated;


grant execute on function
public.publish_portfolio_entry(text, text)

to authenticated;


-- ============================================================
-- 15. UNPUBLISH CONTENT FUNCTION
-- ============================================================

-- Removes only the published version.
-- The draft remains in the database.

create or replace function
public.unpublish_portfolio_entry (

    p_collection text,

    p_entry_key text

)

returns void

language plpgsql

security invoker

set search_path = ''

as $$

begin

    if not portfolio_private.is_admin() then

        raise exception
            'Administrator authorization required'

            using errcode = '42501';

    end if;


    delete from public.portfolio_content

    where collection = p_collection

        and entry_key = p_entry_key

        and state = 'published';

end;

$$;


revoke all on function
public.unpublish_portfolio_entry(text, text)

from public, anon, authenticated;


grant execute on function
public.unpublish_portfolio_entry(text, text)

to authenticated;


-- ============================================================
-- 16. STORAGE ACCESS POLICIES
-- ============================================================

-- We will create two storage buckets separately:
--
-- portfolio-private:
--     Draft images and private documents.
--
-- portfolio-public:
--     Approved public images, certificates and documents.
--
-- Only administrators can manage files in either bucket.

drop policy if exists
"Portfolio administrators manage storage"

on storage.objects;


create policy
"Portfolio administrators manage storage"

on storage.objects

for all

to authenticated

using (

    bucket_id in (

        'portfolio-private',

        'portfolio-public'

    )

    and

    (
        select portfolio_private.is_admin()
    )

)

with check (

    bucket_id in (

        'portfolio-private',

        'portfolio-public'

    )

    and

    (
        select portfolio_private.is_admin()
    )

);


-- ============================================================
-- 17. FILTERED PUBLIC PORTFOLIO VIEW
-- ============================================================

-- This view deliberately uses its owner's access to the
-- original table while exposing only selected published data.
-- Public API users receive SELECT permission on the view,
-- not anonymous access to the underlying table.

create or replace view public.portfolio_public_content

with (
    security_barrier = true,
    security_invoker = false
)

as

with site_settings as (

    select coalesce(
        (
            select data
            from public.portfolio_content
            where collection = 'settings'
              and entry_key = 'site-settings'
              and state = 'published'
            limit 1
        ),
        '{}'::jsonb
    ) as data

),

projected_content as (

    select

        content.id,
        content.collection,
        content.entry_key,
        content.state,

        case

            when content.collection = 'profile'

            then (

                select coalesce(
                    jsonb_object_agg(
                        field.key,
                        field.value
                    ),
                    '{}'::jsonb
                )

                from jsonb_each(content.data)
                    as field(key, value)

                where field.key in (
                    'name',
                    'title',
                    'professionalTitles',
                    'headline',
                    'email',
                    'phone',
                    'location',
                    'links',
                    'photograph',
                    'resumeUrl',
                    'transcriptUrl',
                    'technicalDomains',
                    'journeyStages',
                    'selectedCredentialNames',
                    'currentLearning',
                    'professionalApproach',
                    'socialPlatforms',
                    'availability'
                )

                and case

                    when field.key = 'email'

                    then (
                        settings.data -> 'contactEnabled'
                        = 'true'::jsonb
                    )

                    when field.key = 'phone'

                    then (
                        settings.data -> 'contactEnabled'
                        = 'true'::jsonb

                        and

                        settings.data -> 'showPhoneNumber'
                        = 'true'::jsonb
                    )

                    when field.key = 'resumeUrl'

                    then (
                        settings.data -> 'showResume'
                        = 'true'::jsonb
                    )

                    when field.key = 'transcriptUrl'

                    then (
                        settings.data -> 'showTranscript'
                        = 'true'::jsonb
                    )

                    when field.key = 'availability'

                    then (
                        settings.data -> 'showAvailability'
                        = 'true'::jsonb
                    )

                    else true

                end

            )

            when content.collection = 'settings'

            then (

                select coalesce(
                    jsonb_object_agg(
                        field.key,
                        field.value
                    ),
                    '{}'::jsonb
                )

                from jsonb_each(content.data)
                    as field(key, value)

                where field.key in (
                    'contactEnabled',
                    'showPhoneNumber',
                    'showResume',
                    'showTranscript',
                    'showAvailability',
                    'inquiryTopics'
                )

            )

            else content.data

        end as data,

        content.sort_order,
        content.created_at,
        content.updated_at,
        content.published_at

    from public.portfolio_content as content

    cross join site_settings as settings

    where content.state = 'published'

      and jsonb_typeof(content.data) = 'object'

      and content.collection in (
          'projects',
          'certifications',
          'skills',
          'education',
          'experience',
          'playlists',
          'profile',
          'settings'
      )

)

select

    id,
    collection,
    entry_key,
    state,
    data,
    sort_order,
    created_at,
    updated_at,
    published_at

from projected_content

where replace(
          replace(
              lower(data::text),
              '%25',
              '%'
          ),
          '%25',
          '%'
      )

      !~ 'portfolio(-|%2d)private|storage(/|%2f)v1(/|%2f)(object|render(/|%2f)image)(/|%2f)(sign|authenticated)(/|%2f)';


-- Read-only access to filtered public records.

revoke all
on public.portfolio_public_content
from public, anon, authenticated;

grant select
on public.portfolio_public_content
to anon, authenticated;


-- ============================================================
-- 18. DATABASE SCHEMA COMPLETED
-- ============================================================

commit;

notify pgrst, 'reload schema';