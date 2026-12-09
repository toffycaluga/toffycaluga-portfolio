# Portafolio de Abraham Lillo

Portafolio profesional bilingüe, con ToffyBoy como modo retro.

Astro, TypeScript y CSS propio. Contacto con una función de Vercel y Resend.

## Uso

Requiere Node 22.23.4 o posterior.

```bash
npm install
npm run dev        # desarrollo en http://localhost:4321
npm run check      # tipos y traducciones
npm test           # contenido y datos
npm run test:e2e   # build, rutas, accesibilidad y responsive
BROWSER=firefox npm run test:e2e   # también webkit
npm run serve      # dist/ con las cabeceras de vercel.json
npm run brand      # imágenes para compartir e iconos
npm run original   # ToffyBoy original en http://localhost:4330
```

La primera vez, instala el navegador de pruebas con `npx playwright install chromium`.

## Estructura

```
src/data/      contenido en español e inglés, única fuente
src/pages/     rutas
src/styles/    sistema de diseño
src/retro/     ToffyBoy
src/assets/    capturas
public/cv/     currículums públicos
api/           formulario de contacto
docs/          decisiones y contacto
```

Antes de desplegar, configura el formulario con [docs/contacto.md](docs/contacto.md).

La implementación original de ToffyBoy permanece en la raíz como respaldo.
