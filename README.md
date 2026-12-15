# Café Valle Verde 3.0

Panel web de gestión agrícola para el seguimiento de una finca cafetalera. Permite consultar lotes, registrar labores, y gestionar insumos, personal, reportes y configuración.

## Novedades de la versión 3.0

- **Respaldo y restauración**: exporta e importa todos los datos locales en un archivo JSON desde *Configuración* (labores, configuración, lotes, insumos, movimientos y personal).
- **Sincronización de labores más rápida**: índice por fecha en la tabla de Supabase.
- **Identidad 3.0** en el panel y metadatos de la aplicación.

## Tecnologías

- Next.js 16 y React 19
- TypeScript
- Tailwind CSS 4 y shadcn/ui
- Supabase opcional para autenticación y sincronización de labores
- Vercel para despliegue

## Requisitos

- Node.js 20.9 o posterior
- npm

## Ejecución local

Desde la carpeta del proyecto:

```powershell
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador. Para generar y ejecutar la versión de producción:

```powershell
npm run build
npm start
```

## Datos y Supabase

Sin Supabase, los datos quedan en el almacenamiento local (`localStorage`) de cada navegador. Con Supabase configurado, los registros de labores se guardan en la base de datos y se sincronizan en tiempo real entre los dispositivos con sesión iniciada. Los demás módulos usan almacenamiento local y pueden respaldarse con la exportación JSON.

1. Copia `.env.example` como `.env.local`.
2. Completa estas variables con los valores de tu proyecto Supabase:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
   ```

3. En Supabase, abre **SQL Editor** y ejecuta [`supabase/labor_records.sql`](./supabase/labor_records.sql) para crear la tabla, conceder acceso al rol autenticado, configurar las políticas y habilitar los cambios en tiempo real.
4. En **Authentication**, crea las cuentas autorizadas para el panel y desactiva el registro público de usuarios. La aplicación ofrece inicio de sesión, no registro.

El SQL activa Row Level Security (RLS) y permite operaciones a usuarios autenticados. Las cuentas autenticadas comparten los registros de esta finca y pueden leerlos, crearlos, editarlos y borrarlos. No uses ni publiques una clave `service_role` en el navegador.

## Despliegue en Vercel

Importa el repositorio en Vercel y configura las variables `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` en los ajustes del proyecto si vas a usar Supabase. Después, ejecuta el despliegue. Los cambios en `.env.local` son solo para desarrollo local y no se suben al repositorio.

## Estructura

```
app/                 Página de entrada, layout y estilos globales
components/          Autenticación, dashboard y componentes UI
lib/                 Datos de la finca, stores y cliente de Supabase
supabase/            SQL de la tabla de labores (RLS + tiempo real)
public/              Imágenes e íconos
```
