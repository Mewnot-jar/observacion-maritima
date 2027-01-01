-- Evita que una persona se asigne a sí misma el rol de moderador.
-- La política "Cada usuario edita su propio perfil" permite actualizar la fila propia;
-- sin este límite, también permitía cambiar la columna "role" desde la API pública.
-- Ninguna pantalla edita el perfil desde el navegador, así que se limita a estas columnas.
revoke update on public.profiles from anon, authenticated;
grant update (display_name, avatar_url) on public.profiles to authenticated;