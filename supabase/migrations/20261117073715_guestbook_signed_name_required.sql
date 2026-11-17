-- CHECK expressions accepting SQL NULL must not permit a missing signed name.
alter table public.graduation_wishes add constraint wishes_signed_name_required
 check(anonymous or display_name is not null);
