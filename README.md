# ¿Y de Postre? — web

Plataforma de una pastelera artesanal para **vender recetarios en PDF** (normales y premium).
Este repositorio contiene el **front** de la aplicación.

> **Estado: solo front, con datos de ejemplo.** No hay base de datos, backend, login ni pagos todavía.
> Se construye primero toda la parte visual (pantallas, flujos, animaciones) y los casos de uso que
> necesiten backend se van anotando como pendientes. Lo que ves desplegado es para validar diseño.

## Qué hay hecho

- **Homepage** completa: hero, recetarios, galería, cómo funciona, reseñas, sobre mí (carrusel), newsletter y pie.
- Responsive (mobile-first), con menú móvil, fondos fusionados entre secciones y goteo de marca.
- Animaciones suaves (entradas, fundido cruzado, transiciones de página) que respetan `prefers-reduced-motion`.
- Página 404 de marca.

- **Catálogo** (`/recetarios`) y **pantalla del recetario** (`/recetarios/[slug]`): vista previa si no lo tienes
  (qué hay dentro, páginas de muestra, el resto desenfocado, reseñas) y descarga si lo tienes. Botón de compra siempre a mano.
- **Acceso** con modales (entrar, crear cuenta, recuperar contraseña) y sesión de PRUEBA (ver `src/lib/fake-auth.ts`),
  **Mis recetarios** y **Mi perfil**, con barra de navegación inferior en móvil.

**Aún no existen** `/privacidad` ni `/aviso-legal`; sus enlaces muestran el 404 de marca.

## Datos de ejemplo (importante)

Las cifras (+50 recetas, 4,9★…), las reseñas, los precios y la tasa de Bs (`BS_RATE_PLACEHOLDER`) son
**inventados**. Están marcados con `PLACEHOLDER-PROD` en el código y, en desarrollo, se ven con un
recuadro rosa discontinuo (en producción no se muestra). Hay que sustituirlos antes de salir a producción.

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack, Cache Components) |
| UI | React 19, Tailwind CSS 4 (tokens de marca en `src/app/globals.css`) |
| Lenguaje | TypeScript estricto |
| Fuentes | `next/font`: Montserrat Alternates (Google) y Pacifico (local) |
| Imágenes | WEBP optimizadas con `sharp` |

## Empezar

Requiere Node 20 o superior.

```bash
npm install
npm run dev      # http://localhost:3000
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm start` | Sirve el build de producción |
| `npm run lint` | ESLint |
| `npm run images` | Regenera las imágenes WEBP (ver abajo) |
| `npm run recetarios` | Genera portadas, ilustraciones y miniaturas de cada recetario desde sus PDF (ver abajo) |

## Estructura

```
src/
├── app/            Rutas, layout, estilos globales (tokens de marca) y 404
├── components/
│   ├── layout/     Header, Footer
│   ├── sections/   Secciones de la homepage
│   ├── ui/         Piezas reutilizables (Section, Button, Drip, Price, Icons…)
│   └── motion/     Reveal, InView, transiciones de página
├── lib/            Contenido de ejemplo (content.ts), formato, superficies, utilidades
├── hooks/          Hooks de cliente
├── assets/         Imágenes WEBP y marca (SVG)
└── fonts/          Fuentes locales
scripts/            optimize-images.mjs
```

## Convenciones

- **Responsive indispensable**: toda pantalla se verifica en móvil (390 px), tablet, portátil y escritorio, sin scroll horizontal y con objetivos táctiles de 44 px.
- **Server components por defecto**; `"use client"` solo en hojas pequeñas que necesitan interactividad.
- **Datos separados de la presentación** (`src/lib/content.ts`) y **tokens de marca en un único sitio** (`globals.css`); no se inventan colores.
- **Componentes pequeños y reutilizables**: lo que se repite sube a `components/ui`.
- **Movimiento**: solo `transform`, `opacity` y `filter`; bucles decorativos solo con la sección en pantalla y sin `prefers-reduced-motion`.
- UI en español; código e identificadores en inglés.

## Imágenes

Los originales (JPG) viven fuera de este repo, en `../prototype/assets/img`, y **no se modifican**.
`npm run images` los convierte a `src/assets/img/**.webp`, que sí están en el repo. Para desplegar
no hace falta ejecutarlo; solo cuando se añadan o cambien fotos.

## Despliegue (Vercel)

- Si este repo es solo `web/`, basta con importarlo; Vercel detecta Next.js.
- Si se sube la carpeta completa del proyecto, poner **Root Directory = `web`**.
- No requiere variables de entorno por ahora.

## Documentación relacionada

Estos documentos están en la carpeta `docs/` del proyecto completo (fuera de este repo):

- `docs/flujos-pendientes-back.md` — casos de uso que necesitan backend.
- `docs/placeholders-produccion.md` — lista de datos de ejemplo a sustituir.
- `docs/payments-venezuela.md` — diseño de pagos de doble vía (Stripe/PayPal y Pago Móvil/Zelle/USDT).

> Si usas un agente de IA, lee antes `AGENTS.md`: Next.js 16 tiene cambios respecto a lo habitual.

## Recetarios: de los PDF a la web

Los PDF de los recetarios **no se publican nunca** (ni en `public/`, ni en este repo): viven fuera, en `../recetarios/`.
Para la vista previa se generan imágenes con `npm run recetarios` (necesita `pymupdf` y `pillow` en Python; no son
dependencias de la web):

```bash
python3 -m venv /tmp/pdfenv && /tmp/pdfenv/bin/pip install pymupdf pillow
/tmp/pdfenv/bin/python scripts/recetarios-assets.py
```

Salen `public/recetarios/<slug>/` (portada, ilustración, páginas de muestra nítidas y el resto ya desenfocadas) y
`src/lib/recetarios.generated.json`. Las páginas bloqueadas se desenfocan **al generarlas**, nunca con CSS. En producción
esto lo hará el servidor al publicar un recetario desde el admin.
