# Ike-Mar

Plataforma web de avistamientos de fauna marina y costera en Iquique, Chile. Cualquier persona puede ver qué se ha visto en la costa; con una cuenta se pueden reportar avistamientos con fotos y ubicación en el mapa.

- Sitio: https://observacion-maritima.vercel.app
- API: https://observacion-maritima.onrender.com

> El nombre del repositorio sigue siendo `observacion-maritima`; Ike-Mar es el nombre público de la app.

## Qué hace

- **Feed y mapa** de avistamientos recientes, con filtros por categoría (aves, mamíferos marinos, peces).
- **Detalle** de cada observación con galería de fotos y estado: verificada, identificación dudosa o alerta.
- **Alertas** para animales varados, heridos o muertos.
- **Reportar** un avistamiento en tres pasos (foto, categoría, dónde y cuándo). Después se puede sumar lo que se sepa desde la ficha de detalles: especie del catálogo, cantidad de individuos, qué tan seguro se está, comportamiento y notas. Cada dato se guarda al elegirlo. Se puede editar o borrar lo propio.
- **Catálogo de especies** de la costa de Iquique, con búsqueda por nombre común, científico o alias, sin importar tildes ni mayúsculas.
- **Cuentas:** crear cuenta con confirmación por correo, iniciar sesión, recuperar la contraseña y ver el perfil con las observaciones propias.
- **Moderación:** las cuentas con rol de moderador pueden verificar o ocultar publicaciones.
- **App instalable** en el celular (manifest) y vista previa al compartir el enlace.

## Tecnologías

| Parte | Tecnología |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Leaflet |
| Backend | FastAPI (Python 3.12), SQLAlchemy, GeoAlchemy2 |
| Base de datos y archivos | Supabase: PostgreSQL con PostGIS, autenticación y almacenamiento de fotos |
| Mapa base | OpenStreetMap |
| Despliegue | Vercel (frontend), Render (backend), Supabase Cloud (datos) |
| Entorno local | Docker Compose y Supabase CLI |

## Estructura

```
```
observacion-maritima/
├── backend/             API en FastAPI
│   ├── app/
│   │   ├── main.py      aplicación, CORS y /health
│   │   ├── config.py    variables de entorno
│   │   ├── auth.py      validación del token de Supabase y rol de moderador
│   │   ├── models.py    tablas (SQLAlchemy)
│   │   ├── schemas.py   formas de entrada y salida de la API
│   │   ├── storage.py   fotos en Supabase Storage
│   │   └── routers/     observations.py, species.py
│   └── scripts/         armado del catálogo de especies (ver "Catálogo de especies")
├── frontend/            app en Next.js
│   ├── app/             pantallas (feed, mapa, alertas, nueva, perfil, detalle, editar, restablecer)
│   ├── components/      componentes de interfaz (wizard/ para reportar, details/ para la ficha)
│   ├── lib/             cliente de la API, Supabase y utilidades
│   └── public/          logos e íconos
├── supabase/
│   ├── config.toml      configuración del Supabase local
│   └── migrations/      esquema de la base de datos
├── .github/workflows/   revisión automática (CI)
└── docker-compose.yml   backend y frontend en local
```
```

## API

| Método | Ruta | Para qué |
| --- | --- | --- |
| GET | `/api/observations` | listar observaciones |
| POST | `/api/observations` | crear una observación (requiere sesión). Acepta `idempotency_key`: si esa persona ya creó una con la misma clave, devuelve la existente (200) en vez de duplicarla (201 la primera vez) |
| GET | `/api/observations/mine` | las observaciones propias |
| GET | `/api/observations/{id}` | detalle |
| PATCH | `/api/observations/{id}` | editar; acepta cambios parciales (la ficha guarda campo por campo) |
| DELETE | `/api/observations/{id}` | borrar |
| POST | `/api/observations/{id}/media` | subir una foto |
| PATCH | `/api/observations/{id}/moderation` | verificar u ocultar (solo moderadores) |
| GET | `/api/species` | catálogo de especies. Parámetros: `q` (nombre común, científico o alias, sin tildes) y `category` |
| GET/HEAD | `/health` | comprobar que el servidor responde |

En local, la documentación interactiva está en http://localhost:8000/docs. En producción se oculta.

## Catálogo de especies

El catálogo vive en la tabla `species` y se carga con las migraciones. Cada especie guarda de dónde viene su nombre (`source`, `source_id`) y sus alias. Los nombres científicos de animales marinos vienen de [WoRMS](https://www.marinespecies.org) y los de aves, junto con los nombres comunes en español, de [iNaturalist](https://www.inaturalist.org). Los nombres comunes se revisan a mano.

Para ampliar o corregir el catálogo (desde la raíz, fuera de Docker; los scripts solo usan la librería estándar de Python):

1. Editar `backend/scripts/species_list.txt`: una especie por línea, con el formato `categoria | nombre científico | común sugerido`.
2. Correr `python3 backend/scripts/build_species_catalog.py`. Consulta las dos fuentes y escribe `backend/scripts/species_catalog.csv` con avisos para revisar. Con `--limite 5` hace una prueba rápida.
3. Revisar el CSV a mano.
4. Crear la migración y llenarla con el script:

   ```bash
   npx supabase migration new seed_species_catalog
   python3 backend/scripts/make_species_migration.py supabase/migrations/<archivo>.sql
   ```

## Puesta en marcha local

### Requisitos

- Docker con Docker Compose
- Node.js 20 o superior (para la CLI de Supabase y para revisar el código)

### Pasos

1. Instalar la CLI de Supabase (viene como dependencia del repo):

   ```bash
   npm install
   ```

2. Crear el archivo de variables de entorno y completarlo (ver la tabla de abajo):

   ```bash
   cp .env.example .env
   ```

3. Levantar Supabase local. La primera vez aplica las migraciones y carga las especies:

   ```bash
   npx supabase start
   ```

   Al terminar imprime las direcciones y las claves que necesita el `.env`. Se pueden volver a ver con `npx supabase status`.

4. Levantar el backend y el frontend:

   ```bash
   docker compose up
   ```

5. Abrir:

   - App: http://localhost:3000
   - API: http://localhost:8000/docs
   - Supabase Studio: http://127.0.0.1:54323
   - Correos de prueba (confirmación de cuenta, recuperar contraseña): http://127.0.0.1:54324

Si cambias el `.env`, detén con `Ctrl+C` y vuelve a ejecutar `docker compose up`.

Para apagar Supabase: `npx supabase stop`. Para borrar la base local y reaplicar las migraciones: `npx supabase db reset`.

### Variables de entorno

Las lee el `.env` de la raíz, que usan los dos contenedores.

| Variable | La usa | Qué es |
| --- | --- | --- |
| `DATABASE_URL` | backend | conexión a PostgreSQL (la imprime `supabase start`; desde el contenedor el servidor es `host.docker.internal`) |
| `SUPABASE_URL` | backend | dirección de Supabase vista desde el contenedor del backend |
| `SUPABASE_PUBLIC_URL` | backend | dirección pública de Supabase, para armar los enlaces de las fotos |
| `SUPABASE_SERVICE_ROLE_KEY` | backend | clave de servicio (`service_role`). Nunca va al frontend ni al repositorio |
| `ENVIRONMENT` | backend | `production` oculta `/docs`; si no se define, es `development` |
| `CORS_ORIGINS` | backend | direcciones del frontend autorizadas, separadas por comas (por defecto `http://localhost:3000`) |
| `CORS_ORIGIN_REGEX` | backend | patrón opcional para las vistas previas de Vercel |
| `NEXT_PUBLIC_SUPABASE_URL` | frontend | dirección de Supabase vista desde el navegador |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | frontend | clave pública (`anon`) |
| `NEXT_PUBLIC_API_URL` | frontend | dirección de la API vista desde el navegador |
| `INTERNAL_API_URL` | frontend | dirección de la API vista desde el servidor de Next (por defecto `http://backend:8000`) |

El archivo `.env` está en `.gitignore`: nunca se sube al repositorio.

## Revisar el código

Desde `frontend/`:

```bash
npm run lint
npx tsc --noEmit
```

Antes de abrir un pull request también conviene probar la compilación dentro del contenedor, que es donde llegan las variables del `.env`:

```bash
docker compose exec frontend npm run build
```

La revisión automática (`.github/workflows/revision.yml`) corre en cada pull request hacia `main` y en cada push a `dev`: lint, tipos y compilación del frontend, sintaxis del backend y búsqueda de marcas `TEMPORAL` o de conflicto de Git olvidadas. Su resultado es informativo.

## Flujo de trabajo

- Se trabaja en la rama `dev`.
- Los cambios llegan a `main` con un pull request (`dev` a `main`, método *Merge*). `main` está protegida: no admite push directo.
- Al fusionar, Vercel despliega el frontend y Render despliega el backend.
- Los cambios en `supabase/migrations/` se aplican a la base de producción por separado, y **antes** de fusionar el pull request que los necesita: el backend nuevo los usa desde que Render lo despliega.

## Despliegue

| Servicio | Qué despliega | Notas |
| --- | --- | --- |
| Vercel | `frontend/` desde `main` | variables `NEXT_PUBLIC_*` e `INTERNAL_API_URL` en el panel |
| Render | `backend/` (Docker) desde `main` | plan gratuito: se duerme tras un rato sin visitas y la primera respuesta puede tardar hasta un minuto. Un monitor llama a `/health` cada 5 minutos para mantenerlo despierto |
| Supabase Cloud | base de datos, autenticación y fotos | las plantillas de correo y la URL del sitio se configuran en su panel |

Variables del backend en Render: las de la tabla anterior, con `ENVIRONMENT=production` y `CORS_ORIGINS` apuntando al dominio de Vercel.

## Créditos

Mapa base © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.

Catálogo de especies (consultado en diciembre de 2026):

- Nombres científicos de animales marinos: WoRMS Editorial Board (2026). *World Register of Marine Species*. Disponible en https://www.marinespecies.org, VLIZ. doi:10.14284/170. Licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Nombres científicos de aves y nombres comunes en español: [iNaturalist](https://www.inaturalist.org). No se usan sus fotos.
