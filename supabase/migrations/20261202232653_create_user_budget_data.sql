create table public.user_budget_data (
    user_id uuid primary key references auth.users (id) on delete cascade,
    data jsonb not null,
    updated_at timestamptz not null default now(),
    constraint user_budget_data_payload_check check (
        jsonb_typeof(data) = 'object'
        and data ->> 'schemaVersion' = '2'
        and jsonb_typeof(data -> 'incomeItems') = 'array'
        and jsonb_typeof(data -> 'expenseItems') = 'array'
        and jsonb_typeof(data -> 'incomeCategories') = 'array'
        and jsonb_typeof(data -> 'expenseCategories') = 'array'
        and jsonb_typeof(data -> 'monthlyBudgets') = 'object'
        and jsonb_typeof(data -> 'savingsGoals') = 'object'
    )
);

alter table public.user_budget_data enable row level security;

revoke all on table public.user_budget_data from public, anon;
grant select, insert, update, delete on table public.user_budget_data to authenticated;

create policy user_budget_data_select_own
    on public.user_budget_data
    for select
    to authenticated
    using ((select auth.uid()) = user_id);

create policy user_budget_data_insert_own
    on public.user_budget_data
    for insert
    to authenticated
    with check ((select auth.uid()) = user_id);

create policy user_budget_data_update_own
    on public.user_budget_data
    for update
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);

create policy user_budget_data_delete_own
    on public.user_budget_data
    for delete
    to authenticated
    using ((select auth.uid()) = user_id);