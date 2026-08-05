-- Repair the authenticated-user policies required by the HEAL+ frontend.
-- This migration changes authorization metadata only; it does not mutate clinical rows.

begin;

alter table public.users enable row level security;
alter table public.patients enable row level security;
alter table public.evaluations enable row level security;
alter table public.appointments enable row level security;

drop policy if exists users_own_profile on public.users;
create policy users_own_profile on public.users
for all to authenticated
using ((select auth.uid())::text = uid::text)
with check ((select auth.uid())::text = uid::text);

drop policy if exists patients_owned_by_professional on public.patients;
create policy patients_owned_by_professional on public.patients
for all to authenticated
using ((select auth.uid())::text = user_id::text)
with check ((select auth.uid())::text = user_id::text);

drop policy if exists evaluations_owned_by_professional on public.evaluations;
create policy evaluations_owned_by_professional on public.evaluations
for all to authenticated
using (
  (select auth.uid())::text = user_id::text
  and exists (
    select 1
    from public.patients patient
    where patient.id::text = evaluations.patient_id::text
      and patient.user_id::text = (select auth.uid())::text
  )
)
with check (
  (select auth.uid())::text = user_id::text
  and exists (
    select 1
    from public.patients patient
    where patient.id::text = evaluations.patient_id::text
      and patient.user_id::text = (select auth.uid())::text
  )
);

drop policy if exists appointments_owned_by_professional on public.appointments;
create policy appointments_owned_by_professional on public.appointments
for all to authenticated
using (
  (select auth.uid())::text = user_id::text
  and exists (
    select 1
    from public.patients patient
    where patient.id::text = appointments.patient_id::text
      and patient.user_id::text = (select auth.uid())::text
  )
)
with check (
  (select auth.uid())::text = user_id::text
  and exists (
    select 1
    from public.patients patient
    where patient.id::text = appointments.patient_id::text
      and patient.user_id::text = (select auth.uid())::text
  )
);

commit;
