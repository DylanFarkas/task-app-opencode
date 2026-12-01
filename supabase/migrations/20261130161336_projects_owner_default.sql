-- El propietario se toma de la sesión si el cliente no lo envía.
alter table public.projects
  alter column owner_id set default auth.uid();
