import type { L } from './i18n';

export type ShotId =
  | 'circusclick-pos' | 'circusclick-zonas' | 'circusclick-resumen' | 'circusclick-entrada' | 'circusclick-acceso' | 'circusclick-duplicado' | 'circusclick-panel'
  | 'popclick-venta' | 'popclick-cobro' | 'popclick-cierre' | 'popclick-inventario' | 'popclick-movil'
  | 'lirkus-inicio' | 'lirkus-perfil' | 'lirkus-publicacion' | 'lirkus-red';

export interface Product {
  slug: 'circusclick' | 'popclick' | 'lirkus';
  name: string;
  kind: L;
  url?: string;
  status: L;
  summary: L;
  problem: L;
  solution: L;
  role: L;
  stack: string[];
  results: L[];
  /** La primera es la imagen principal. */
  shots: { id: ShotId; alt: L; credit?: { text: string; url: string } }[];
}

export const products: Product[] = [
  {
    slug: 'circusclick',
    name: 'CircusClick',
    kind: { es: 'Plataforma SaaS multi-tenant de ticketing', en: 'Multi-tenant SaaS ticketing platform' },
    url: 'https://www.circusclick.com',
    status: { es: 'En producción', en: 'In production' },
    summary: {
      es: 'Reúne venta en línea, taquilla y control de accesos sobre una misma API.',
      en: 'Brings online sales, box office and entry control together on a single API.',
    },
    problem: {
      es: 'Un espectáculo vende por internet y en taquilla al mismo tiempo, y en la puerta necesita saber qué entradas son válidas. Si cada canal lleva su propia cuenta, aparecen la sobreventa y las cajas que no cuadran.',
      en: 'A live show sells online and at the box office at the same time, and the door needs to know which tickets are valid. When each channel keeps its own count, overselling and unbalanced tills follow.',
    },
    solution: {
      es: 'Una plataforma en la que todos los canales comparten disponibilidad, precios y entradas. El comprador recibe un código QR y la puerta lo valida contra la misma información.',
      en: 'A platform where every channel shares availability, prices and tickets. Buyers receive a QR code and the door validates it against the same data.',
    },
    role: {
      es: 'Fundador e ingeniero. Me encargo de la arquitectura, el modelo de datos, la API, las interfaces, las integraciones y las pruebas.',
      en: 'Founder and engineer. I own the architecture, data model, API, interfaces, integrations and tests.',
    },
    stack: ['TypeScript', 'Node.js', 'Express', 'Next.js', 'React', 'Prisma', 'PostgreSQL', 'AWS S3', 'Vitest', 'Supertest', 'Testing Library'],
    results: [
      {
        es: 'Validación comercial en un evento real: el Festival de Circo de Chile, del 6 al 8 de octubre de 2026.',
        en: 'Commercially validated at a real event: the Festival de Circo de Chile, October 6–8, 2026.',
      },
      {
        es: '193 operaciones en línea procesadas y conciliadas con la pasarela: 191 compras y 2 mejoras de ubicación. Una compra puede incluir varias entradas.',
        en: '193 online operations processed and reconciled with the payment provider: 191 purchases and 2 seat upgrades. A purchase can include several tickets.',
      },
      { es: 'Venta en línea, taquilla y control de accesos con QR sobre un monorepo de 8 aplicaciones.', en: 'Online sales, box office and QR entry control on a monorepo of 8 applications.' },
      { es: 'Pagos y facturación electrónica integrados.', en: 'Payments and electronic invoicing integrated.' },
    ],
    shots: [
      { id: 'circusclick-pos', alt: { es: 'Punto de venta con mapa de localidades y carrito', en: 'Point of sale with seating map and cart' } },
      { id: 'circusclick-panel', alt: { es: 'Panel con la ocupación de cada zona y canal', en: 'Dashboard with occupancy by zone and channel' } },
      { id: 'circusclick-duplicado', alt: { es: 'Un segundo escaneo del mismo código se rechaza', en: 'A second scan of the same code is refused' } },
    ],
  },
  {
    slug: 'popclick',
    name: 'PopClick',
    kind: { es: 'Gestión comercial y punto de venta offline-first', en: 'Offline-first retail management and point of sale' },
    status: { es: 'En desarrollo activo', en: 'In active development' },
    summary: {
      es: 'Un punto de venta que sigue vendiendo cuando se cae la conexión y concilia al recuperarla.',
      en: 'A point of sale that keeps selling when the connection drops and reconciles when it returns.',
    },
    problem: {
      es: 'En un recinto temporal la conexión falla justo cuando hay más público. Un punto de venta que depende de internet deja de cobrar en el peor momento.',
      en: 'At temporary venues the connection fails just when the crowd is largest. A point of sale that depends on the internet stops charging at the worst moment.',
    },
    solution: {
      es: 'Una aplicación de escritorio que guarda cada venta en una base local y la envía a la API cuando vuelve la red, junto a una versión web para administrar productos, inventario y cajas.',
      en: 'A desktop application that stores each sale in a local database and sends it to the API once the network returns, plus a web version to manage products, inventory and tills.',
    },
    role: {
      es: 'Diseño y desarrollo completos: aplicación de escritorio, sincronización, API, interfaz web y pruebas.',
      en: 'End-to-end design and development: desktop application, synchronization, API, web interface and tests.',
    },
    stack: ['TypeScript', 'Electron', 'SQLite', 'Next.js', 'React', 'Express', 'PostgreSQL', 'Ed25519', 'ESC/POS', 'Vitest'],
    results: [
      { es: 'Venta sin conexión, sincronización y conciliación implementadas.', en: 'Offline sales, synchronization and reconciliation implemented.' },
      {
        es: 'Pruebas automatizadas de reintentos, envíos simultáneos y cierres de caja con ventas pendientes.',
        en: 'Automated tests for retries, simultaneous uploads and till closing with pending sales.',
      },
    ],
    shots: [
      { id: 'popclick-venta', alt: { es: 'Pantalla de venta con productos y carrito', en: 'Sales screen with products and cart' } },
      { id: 'popclick-inventario', alt: { es: 'Inventario por punto de venta', en: 'Inventory by point of sale' } },
      { id: 'popclick-movil', alt: { es: 'Resumen del negocio en un teléfono', en: 'Business summary on a phone' } },
      { id: 'popclick-cobro', alt: { es: 'Cobro con selección del medio de pago', en: 'Checkout with payment method selection' } },
      { id: 'popclick-cierre', alt: { es: 'Cierre de caja con el efectivo esperado', en: 'Till closing with the expected cash' } },
    ],
  },
  {
    slug: 'lirkus',
    name: 'Lirkus',
    kind: { es: 'Plataforma social profesional', en: 'Professional social platform' },
    url: 'https://www.lirkus.com',
    status: { es: 'En línea', en: 'Live' },
    summary: {
      es: 'Red profesional con perfiles, portafolios, ofertas laborales y mensajería en tiempo real.',
      en: 'A professional network with profiles, portfolios, job listings and real-time messaging.',
    },
    problem: {
      es: 'En las artes circenses, el trabajo de un artista, sus contactos y las ofertas suelen estar repartidos entre redes generales y mensajes privados.',
      en: 'In the circus arts, an artist’s work, contacts and job offers tend to be scattered across general social networks and private messages.',
    },
    solution: {
      es: 'Un espacio común donde mostrar el trabajo, conectar con otros profesionales, publicar ofertas y postular.',
      en: 'A shared place to show work, connect with other professionals, post jobs and apply.',
    },
    role: {
      es: 'Diseño y desarrollo del producto: modelo de datos, API, interfaz web, pruebas y CI/CD.',
      en: 'Product design and development: data model, API, web interface, tests and CI/CD.',
    },
    stack: ['TypeScript', 'Next.js', 'React', 'tRPC', 'Zod', 'Prisma', 'PostgreSQL', 'Supabase Auth', 'Docker', 'GitHub Actions', 'Vitest', 'Playwright'],
    results: [
      { es: 'Producto web en línea.', en: 'Web product live.' },
      {
        es: 'CI con pruebas de integración, componentes y E2E, y verificación de la imagen Docker de la API.',
        en: 'CI with integration, component and E2E tests, plus verification of the API Docker image.',
      },
    ],
    shots: [
      { id: 'lirkus-inicio', alt: { es: 'Página de inicio de Lirkus', en: 'Lirkus home page' } },
      {
        id: 'lirkus-perfil',
        alt: { es: 'Perfil profesional de ejemplo', en: 'Sample professional profile' },
        credit: { text: 'Collin Knopp-Schwyn, CC BY 4.0', url: 'https://commons.wikimedia.org/wiki/File:CJ_silks_August.jpg' },
      },
      {
        id: 'lirkus-publicacion',
        alt: { es: 'Publicación de ejemplo', en: 'Sample post' },
        credit: { text: 'H. Powers, CC BY 2.0', url: 'https://commons.wikimedia.org/wiki/File:Circus_Smirkus_-_Static_Trapeze.jpg' },
      },
      { id: 'lirkus-red', alt: { es: 'Red de contactos de ejemplo', en: 'Sample network' } },
    ],
  },
];
