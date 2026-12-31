-- Llave que genera el frontend una vez por borrador de avistamiento.
-- Si el envío se repite (doble clic, reintento por mala señal), la llave
-- permite reconocerlo y no crear un segundo avistamiento.
alter table public.observations
  add column idempotency_key uuid;

-- Un usuario no puede tener dos avistamientos con la misma llave.
-- El índice es parcial: los avistamientos antiguos (sin llave) no cuentan.
create unique index observations_user_idempotency_key_idx
  on public.observations (user_id, idempotency_key)
  where idempotency_key is not null;