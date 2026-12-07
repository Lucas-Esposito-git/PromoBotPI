alter table public.jogos
  add column if not exists imagem_url text;

do $$
declare
  fonte_type record;
  fonte_constraint record;
begin
  select namespace.nspname as schema_name, data_type.typname as type_name,
         data_type.typtype as type_kind, attribute.attnum
    into fonte_type
    from pg_attribute as attribute
    join pg_type as data_type on data_type.oid = attribute.atttypid
    join pg_namespace as namespace on namespace.oid = data_type.typnamespace
   where attribute.attrelid = 'public.ofertas'::regclass
     and attribute.attname = 'fonte'
     and not attribute.attisdropped;

  if fonte_type.type_kind = 'e' then
    execute format(
      'alter type %I.%I add value if not exists %L',
      fonte_type.schema_name,
      fonte_type.type_name,
      'admin'
    );
  else
    for fonte_constraint in
      select constraint_row.conname
        from pg_constraint as constraint_row
       where constraint_row.conrelid = 'public.ofertas'::regclass
         and constraint_row.contype = 'c'
         and constraint_row.conkey = array[fonte_type.attnum]::smallint[]
    loop
      execute format(
        'alter table public.ofertas drop constraint %I',
        fonte_constraint.conname
      );
    end loop;

    alter table public.ofertas
      add constraint ofertas_fonte_check
      check (fonte in ('steam', 'ggdeals', 'cheapshark', 'gamerpower', 'admin'));
  end if;
end
$$;
