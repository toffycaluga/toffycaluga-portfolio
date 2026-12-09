import type { L } from './i18n';
import type { Product } from './products';

export interface Case {
  seo: { title: L; description: L };
  /** De qué me encargué, en concreto. */
  duties: L[];
  diagram: {
    columns: { title: L; nodes: { id: string; label: L; note?: L }[] }[];
    /** Conexiones entre columnas vecinas. */
    edges: [string, string][];
    /** Recorridos que se pueden resaltar. Máximo 4. */
    flows: { title: L; text: L; nodes: string[] }[];
  };
  engineering: { challenge: L; decision: L; why: L }[];
  security: L[];
  testing: { what: L; how: L }[];
  limits: L[];
}

export const cases: Record<Product['slug'], Case> = {
  circusclick: {
    seo: {
      title: { es: 'CircusClick: arquitectura de un SaaS de ticketing', en: 'CircusClick: architecture of a ticketing SaaS' },
      description: { es: 'Caso de estudio: API multi-tenant, reservas sin sobreventa, pagos idempotentes y entradas QR, con uso en un evento real.', en: 'Case study: a multi-tenant API, reservations without overselling, idempotent payments and QR tickets, used at a real event.' },
    },
    duties: [
      { es: 'Modelo de datos, migraciones y API REST', en: 'Data model, migrations and REST API' },
      { es: 'Venta pública, paneles, puntos de venta y control de accesos', en: 'Public sales, dashboards, points of sale and entry control' },
      { es: 'Integración de pagos, facturación electrónica y correo', en: 'Payment, electronic invoicing and email integrations' },
      { es: 'Pruebas y operación', en: 'Tests and operation' },
    ],
    diagram: {
      columns: [
        {
          title: { es: 'Aplicaciones', en: 'Applications' },
          nodes: [
            { id: 'web', label: { es: 'Venta pública', en: 'Public sales' }, note: { es: 'Next.js', en: 'Next.js' } },
            { id: 'pos', label: { es: 'Punto de venta', en: 'Point of sale' }, note: { es: 'Web y escritorio', en: 'Web and desktop' } },
            { id: 'gate', label: { es: 'Control de accesos', en: 'Entry control' }, note: { es: 'Lector QR', en: 'QR scanner' } },
            { id: 'panel', label: { es: 'Panel de gestión', en: 'Management dashboard' }, note: { es: 'Next.js', en: 'Next.js' } },
          ],
        },
        {
          title: { es: 'API REST con Express', en: 'REST API with Express' },
          nodes: [
            { id: 'stock', label: { es: 'Disponibilidad y reservas', en: 'Availability and holds' } },
            { id: 'orders', label: { es: 'Órdenes y pagos', en: 'Orders and payments' } },
            { id: 'auth', label: { es: 'Sesión, roles y organización', en: 'Session, roles and tenant' } },
            { id: 'tickets', label: { es: 'Entradas QR', en: 'QR tickets' } },
            { id: 'cash', label: { es: 'Caja y conciliación', en: 'Tills and reconciliation' } },
          ],
        },
        {
          title: { es: 'Datos y servicios', en: 'Data and services' },
          nodes: [
            { id: 'flow', label: { es: 'Pasarela Flow', en: 'Flow payments' } },
            { id: 'db', label: { es: 'PostgreSQL', en: 'PostgreSQL' }, note: { es: 'Prisma', en: 'Prisma' } },
            { id: 'tax', label: { es: 'Facturación.cl', en: 'Facturación.cl' }, note: { es: 'Boleta electrónica', en: 'Electronic receipts' } },
            { id: 'mail', label: { es: 'Resend', en: 'Resend' }, note: { es: 'Correo', en: 'Email' } },
          ],
        },
      ],
      edges: [
        ['web', 'stock'], ['web', 'orders'], ['pos', 'stock'], ['pos', 'auth'], ['pos', 'cash'], ['gate', 'auth'], ['gate', 'tickets'], ['panel', 'auth'], ['panel', 'cash'],
        ['stock', 'db'], ['orders', 'flow'], ['orders', 'db'], ['auth', 'db'], ['tickets', 'db'], ['tickets', 'tax'], ['tickets', 'mail'], ['cash', 'db'],
      ],
      flows: [
        {
          title: { es: 'Compra en línea', en: 'Online purchase' },
          text: {
            es: 'La venta pública reserva lugares, crea la orden y deriva al pago. La pasarela avisa a la API, que confirma la orden dentro de una transacción.',
            en: 'Public sales holds the places, creates the order and hands over to payment. The provider notifies the API, which confirms the order inside a transaction.',
          },
          nodes: ['web', 'stock', 'orders', 'flow', 'db'],
        },
        {
          title: { es: 'Venta en taquilla', en: 'Box office sale' },
          text: {
            es: 'El cajero entra con su rol y su organización. La venta usa la misma disponibilidad que internet y queda asociada a una caja que se concilia al cierre.',
            en: 'The cashier signs in with a role and a tenant. The sale uses the same availability as the web and belongs to a till reconciled at closing.',
          },
          nodes: ['pos', 'auth', 'stock', 'cash', 'db'],
        },
        {
          title: { es: 'Entrega de entradas', en: 'Ticket delivery' },
          text: {
            es: 'Con la orden pagada se emiten las entradas. La boleta y el correo van después: si uno falla, la compra sigue siendo válida.',
            en: 'Once the order is paid, tickets are issued. The receipt and email come afterwards: if one fails, the purchase is still valid.',
          },
          nodes: ['orders', 'tickets', 'db', 'tax', 'mail'],
        },
        {
          title: { es: 'Acceso al recinto', en: 'Venue entry' },
          text: {
            es: 'El lector envía el código a la API. Solo una entrada válida, de esa función y de esa organización, pasa a usada.',
            en: 'The scanner sends the code to the API. Only a valid ticket for that show and tenant is marked as used.',
          },
          nodes: ['gate', 'auth', 'tickets', 'db'],
        },
      ],
    },
    engineering: [
      {
        challenge: { es: 'Internet y taquilla venden la última entrada a la vez', en: 'Web and box office sell the last ticket at once' },
        decision: { es: 'La disponibilidad se comprueba con bloqueos dentro de la transacción de venta.', en: 'Availability is checked under locks inside the sale transaction.' },
        why: {
          es: 'Una comprobación previa deja una ventana entre mirar y vender. Con el bloqueo, la segunda compra espera y se rechaza. El precio es algo de espera en los momentos de más demanda.',
          en: 'Checking beforehand leaves a gap between looking and selling. With the lock, the second purchase waits and is refused. The cost is some waiting at peak demand.',
        },
      },
      {
        challenge: { es: 'El aviso de pago llega repetido o tarde', en: 'The payment notice arrives twice or late' },
        decision: { es: 'La confirmación es idempotente y corre en una transacción serializable.', en: 'Confirmation is idempotent and runs in a serializable transaction.' },
        why: {
          es: 'No controlo cuándo ni cuántas veces avisa un proveedor externo. Repetir la confirmación debe dejar el mismo resultado: una orden pagada y un solo juego de entradas.',
          en: 'I don’t control when or how often an external provider notifies. Repeating a confirmation must leave the same result: one paid order and one set of tickets.',
        },
      },
      {
        challenge: { es: 'Varias organizaciones comparten la misma plataforma', en: 'Several organisations share one platform' },
        decision: { es: 'Cada ruta valida la pertenencia a la organización, y una matriz de pruebas lo exige.', en: 'Every route checks tenant membership, and a test matrix enforces it.' },
        why: {
          es: 'Una sola base simplifica la operación y las migraciones. A cambio, el aislamiento depende del código, así que se prueba ruta por ruta en lugar de darlo por hecho.',
          en: 'A single database simplifies operation and migrations. In return, isolation depends on code, so it is tested route by route instead of assumed.',
        },
      },
      {
        challenge: { es: 'Ocho aplicaciones cambian a la vez', en: 'Eight applications change together' },
        decision: { es: 'Un monorepo con paquetes compartidos y una API central.', en: 'A monorepo with shared packages and a central API.' },
        why: {
          es: 'Las reglas de venta viven en un solo lugar y un cambio se revisa completo. Separar servicios habría añadido coordinación que el producto no necesitaba.',
          en: 'Sales rules live in one place and a change is reviewed as a whole. Splitting services would have added coordination the product did not need.',
        },
      },
    ],
    security: [
      { es: 'Sesión JWT en una cookie que el navegador no expone a los scripts', en: 'JWT session in a cookie that the browser hides from scripts' },
      { es: 'Permisos por rol dentro de cada organización', en: 'Role permissions within each tenant' },
      { es: 'Límites de peticiones distintos para acceso, compra, pagos y puerta', en: 'Separate rate limits for sign-in, checkout, payments and entry' },
      { es: 'Datos bancarios de liquidación cifrados, con rotación de claves', en: 'Encrypted payout bank details, with key rotation' },
    ],
    testing: [
      { what: { es: 'Concurrencia', en: 'Concurrency' }, how: { es: 'Compras simultáneas en línea y en taquilla por el último lugar.', en: 'Simultaneous online and box office purchases for the last place.' } },
      { what: { es: 'Aislamiento', en: 'Isolation' }, how: { es: 'Rutas anidadas recorridas con usuarios de otra organización.', en: 'Nested routes exercised as users from another tenant.' } },
      { what: { es: 'Pagos', en: 'Payments' }, how: { es: 'Avisos repetidos, fallos y reinicios durante la confirmación.', en: 'Repeated notices, failures and restarts during confirmation.' } },
      { what: { es: 'Interfaces', en: 'Interfaces' }, how: { es: 'Componentes con Vitest y Testing Library; API con Supertest.', en: 'Components with Vitest and Testing Library; API with Supertest.' } },
    ],
    limits: [
      { es: 'Los pagos en línea funcionan en Chile. Otros países requieren integrar su proveedor.', en: 'Online payments work in Chile. Other countries need their own provider.' },
      { es: 'El uso acreditado corresponde a un festival. Las 193 operaciones son del canal en línea.', en: 'Documented use covers one festival. The 193 operations are from the online channel.' },
      { es: 'La liquidación a cada organización todavía tiene pasos manuales.', en: 'Payouts to each organisation still involve manual steps.' },
    ],
  },

  popclick: {
    seo: {
      title: { es: 'PopClick: un punto de venta offline-first', en: 'PopClick: an offline-first point of sale' },
      description: { es: 'Caso de estudio: ventas sin conexión con Electron y SQLite, permisos firmados con Ed25519, sincronización y conciliación de caja.', en: 'Case study: offline sales with Electron and SQLite, Ed25519-signed permissions, synchronization and till reconciliation.' },
    },
    duties: [
      { es: 'Aplicación de escritorio con Electron', en: 'Desktop application with Electron' },
      { es: 'Protocolo de sincronización y conciliación', en: 'Synchronization and reconciliation protocol' },
      { es: 'API de inventario, ventas, cajas y equipos', en: 'Inventory, sales, till and device API' },
      { es: 'Versión web de administración y pruebas', en: 'Web administration and tests' },
    ],
    diagram: {
      columns: [
        {
          title: { es: 'En el mostrador', en: 'At the counter' },
          nodes: [
            { id: 'ui', label: { es: 'Pantalla de venta', en: 'Sales screen' }, note: { es: 'React', en: 'React' } },
            { id: 'printer', label: { es: 'Impresora térmica', en: 'Thermal printer' }, note: { es: 'ESC/POS', en: 'ESC/POS' } },
          ],
        },
        {
          title: { es: 'Electron, sin depender de la red', en: 'Electron, independent of the network' },
          nodes: [
            { id: 'permit', label: { es: 'Permiso de venta firmado', en: 'Signed permission to sell' }, note: { es: 'Ed25519', en: 'Ed25519' } },
            { id: 'sales', label: { es: 'Ventas, stock y caja locales', en: 'Local sales, stock and till' }, note: { es: 'SQLite', en: 'SQLite' } },
            { id: 'queue', label: { es: 'Cola numerada', en: 'Numbered queue' } },
            { id: 'receipt', label: { es: 'Comprobante', en: 'Receipt' } },
          ],
        },
        {
          title: { es: 'API central', en: 'Central API' },
          nodes: [
            { id: 'devices', label: { es: 'Autorización de equipos', en: 'Device authorization' } },
            { id: 'intake', label: { es: 'Recepción de ventas', en: 'Sales intake' } },
            { id: 'stock', label: { es: 'Inventario', en: 'Inventory' }, note: { es: 'PostgreSQL', en: 'PostgreSQL' } },
            { id: 'tills', label: { es: 'Cajas y conciliación', en: 'Tills and reconciliation' } },
          ],
        },
      ],
      edges: [['ui', 'permit'], ['ui', 'sales'], ['printer', 'receipt'], ['permit', 'devices'], ['sales', 'stock'], ['queue', 'intake'], ['queue', 'tills']],
      flows: [
        {
          title: { es: 'Vender sin red', en: 'Sell offline' },
          text: {
            es: 'La aplicación comprueba el permiso firmado, registra la venta y descuenta el stock en el equipo. El comprobante sale de la impresora sin esperar a nadie.',
            en: 'The application checks the signed permission, records the sale and deducts stock on the device. The receipt prints without waiting for anyone.',
          },
          nodes: ['ui', 'permit', 'sales', 'queue', 'receipt', 'printer'],
        },
        {
          title: { es: 'Sincronizar', en: 'Synchronize' },
          text: {
            es: 'Al volver la red, la cola envía las ventas en orden. Una venta solo sale de la cola cuando el servidor responde con su resultado.',
            en: 'When the network returns, the queue sends sales in order. A sale leaves the queue only once the server replies with its result.',
          },
          nodes: ['queue', 'intake', 'stock'],
        },
        {
          title: { es: 'Cerrar la caja', en: 'Close the till' },
          text: {
            es: 'El equipo declara su última venta. La API compara la secuencia antes de cerrar y deja las diferencias a la vista.',
            en: 'The device declares its last sale. The API compares the sequence before closing and leaves any difference in plain sight.',
          },
          nodes: ['ui', 'sales', 'queue', 'tills'],
        },
        {
          title: { es: 'Renovar el permiso', en: 'Renew permission' },
          text: {
            es: 'Mientras hay conexión, la API firma hasta cuándo puede vender ese equipo. Cambiar la base local no amplía el plazo.',
            en: 'While online, the API signs how long that device may sell. Editing the local database does not extend it.',
          },
          nodes: ['devices', 'permit'],
        },
      ],
    },
    engineering: [
      {
        challenge: { es: 'Un equipo sin red no puede preguntar si sigue autorizado', en: 'An offline device cannot ask whether it is still authorized' },
        decision: { es: 'La API firma un permiso con caducidad y el equipo lo verifica con una clave pública.', en: 'The API signs an expiring permission and the device verifies it with a public key.' },
        why: {
          es: 'Con una firma asimétrica, el equipo puede comprobar el permiso pero no fabricarlo. Ningún secreto del servidor viaja en la aplicación.',
          en: 'With an asymmetric signature, the device can check the permission but not forge it. No server secret ships with the application.',
        },
      },
      {
        challenge: { es: 'Una venta no puede perderse ni contarse dos veces', en: 'A sale can be neither lost nor counted twice' },
        decision: { es: 'Cada equipo numera sus ventas sin huecos y reintenta con la misma clave.', en: 'Each device numbers its sales without gaps and retries with the same key.' },
        why: {
          es: 'La numeración revela si falta algo y la clave evita duplicados. Si el disco falla al guardar, la venta no se da por hecha.',
          en: 'The numbering reveals anything missing and the key prevents duplicates. If the disk fails while saving, the sale is not considered done.',
        },
      },
      {
        challenge: { es: 'El stock real cambió mientras el equipo estaba aislado', en: 'Real stock changed while the device was isolated' },
        decision: { es: 'La venta cobrada se registra siempre; la diferencia pasa a conciliación.', en: 'A paid sale is always recorded; the difference goes to reconciliation.' },
        why: {
          es: 'El cliente ya pagó y se llevó el producto: rechazar la venta falsearía la caja. El inventario nunca queda en negativo y una persona resuelve lo que no cuadra.',
          en: 'The customer already paid and left with the product: refusing the sale would falsify the till. Inventory never goes negative and a person resolves the mismatch.',
        },
      },
    ],
    security: [
      { es: 'Permisos ligados a un equipo y a un negocio, rechazados si se alteran', en: 'Permissions tied to one device and business, refused if altered' },
      { es: 'Un reloj atrasado no prolonga la autorización', en: 'A clock set back does not extend authorization' },
      { es: 'Credencial del equipo cifrada por el sistema operativo', en: 'Device credential encrypted by the operating system' },
      { es: 'Interfaz aislada del sistema: sin acceso directo a Node.js', en: 'Interface isolated from the system: no direct Node.js access' },
    ],
    testing: [
      { what: { es: 'Almacén local', en: 'Local store' }, how: { es: 'Cierres a mitad de escritura, fallos de disco y reapertura.', en: 'Crashes mid-write, disk failures and reopening.' } },
      { what: { es: 'Sincronización', en: 'Synchronization' }, how: { es: 'Reintentos, lotes simultáneos y ventas fuera de secuencia.', en: 'Retries, simultaneous batches and out-of-sequence sales.' } },
      { what: { es: 'Autorización', en: 'Authorization' }, how: { es: 'Firmas alteradas, otro equipo, plazo vencido y reloj atrasado.', en: 'Altered signatures, another device, expired term and wrong clock.' } },
      { what: { es: 'Caja', en: 'Till' }, how: { es: 'Cierre y última sincronización a la vez, sin dejar ventas fuera.', en: 'Closing and final sync at once, leaving no sale out.' } },
    ],
    limits: [
      { es: 'Las funciones descritas están implementadas y con pruebas. No presento un despliegue comercial como resultado.', en: 'The features described are implemented and tested. I do not claim a commercial deployment as a result.' },
      { es: 'La aplicación de escritorio es para Windows y sus actualizaciones aún se instalan a mano.', en: 'The desktop application targets Windows and updates are still installed by hand.' },
      { es: 'Solo el equipo responsable de un puesto puede vender su stock sin conexión.', en: 'Only the device responsible for a stand can sell its stock offline.' },
    ],
  },

  lirkus: {
    seo: {
      title: { es: 'Lirkus: una red profesional full stack', en: 'Lirkus: a full stack professional network' },
      description: { es: 'Caso de estudio: Next.js, tRPC y PostgreSQL, autorización en la API, tiempo real con SSE y CI/CD con pruebas E2E.', en: 'Case study: Next.js, tRPC and PostgreSQL, API-level authorization, real time over SSE and CI/CD with E2E tests.' },
    },
    duties: [
      { es: 'Modelo de datos y API con tRPC', en: 'Data model and tRPC API' },
      { es: 'Aplicación web con Next.js', en: 'Web application with Next.js' },
      { es: 'Mensajería en tiempo real e internacionalización', en: 'Real-time messaging and internationalization' },
      { es: 'Pruebas, CI/CD e imagen Docker', en: 'Tests, CI/CD and Docker image' },
    ],
    diagram: {
      columns: [
        {
          title: { es: 'Web con Next.js', en: 'Web with Next.js' },
          nodes: [
            { id: 'session', label: { es: 'Inicio de sesión', en: 'Sign-in' } },
            { id: 'client', label: { es: 'Cliente tipado', en: 'Typed client' }, note: { es: 'tRPC', en: 'tRPC' } },
            { id: 'chat', label: { es: 'Mensajería', en: 'Messaging' } },
          ],
        },
        {
          title: { es: 'API con tRPC', en: 'tRPC API' },
          nodes: [
            { id: 'token', label: { es: 'Verificación del token', en: 'Token verification' } },
            { id: 'zod', label: { es: 'Validación de datos', en: 'Data validation' }, note: { es: 'Zod', en: 'Zod' } },
            { id: 'access', label: { es: 'Reglas de acceso', en: 'Access rules' } },
            { id: 'sse', label: { es: 'Canal de eventos', en: 'Event channel' }, note: { es: 'SSE', en: 'SSE' } },
          ],
        },
        {
          title: { es: 'Identidad, datos y registro', en: 'Identity, data and logs' },
          nodes: [
            { id: 'supabase', label: { es: 'Supabase Auth', en: 'Supabase Auth' } },
            { id: 'db', label: { es: 'PostgreSQL', en: 'PostgreSQL' }, note: { es: 'Prisma', en: 'Prisma' } },
            { id: 'logs', label: { es: 'Logs estructurados', en: 'Structured logs' }, note: { es: 'Pino', en: 'Pino' } },
          ],
        },
      ],
      edges: [['session', 'token'], ['client', 'token'], ['client', 'zod'], ['client', 'access'], ['chat', 'sse'], ['chat', 'token'], ['token', 'supabase'], ['access', 'db'], ['zod', 'logs'], ['sse', 'db']],
      flows: [
        {
          title: { es: 'Identificarse', en: 'Sign in' },
          text: {
            es: 'Supabase Auth emite el token. La API verifica su firma con claves públicas antes de ejecutar cualquier operación protegida.',
            en: 'Supabase Auth issues the token. The API verifies its signature with public keys before running any protected operation.',
          },
          nodes: ['session', 'token', 'supabase'],
        },
        {
          title: { es: 'Guardar un cambio', en: 'Save a change' },
          text: {
            es: 'La petición pasa por identidad, validación y reglas de acceso. Solo entonces llega a la base de datos.',
            en: 'The request goes through identity, validation and access rules. Only then does it reach the database.',
          },
          nodes: ['client', 'token', 'zod', 'access', 'db'],
        },
        {
          title: { es: 'Recibir un mensaje', en: 'Receive a message' },
          text: {
            es: 'La web mantiene una conexión por usuario. El canal entrega los mensajes nuevos y se renueva cuando caduca el token.',
            en: 'The web keeps one connection per user. The channel delivers new messages and renews itself when the token expires.',
          },
          nodes: ['chat', 'token', 'sse', 'db'],
        },
        {
          title: { es: 'Investigar un error', en: 'Trace an error' },
          text: {
            es: 'Cada petición lleva un identificador que también recibe el cliente. Con él se localiza en los logs lo que reporta una persona.',
            en: 'Every request carries an identifier that the client also receives. It locates in the logs whatever a person reports.',
          },
          nodes: ['client', 'zod', 'logs'],
        },
      ],
    },
    engineering: [
      {
        challenge: { es: 'Cada persona ve y edita solo lo que le corresponde', en: 'Each person sees and edits only what is theirs' },
        decision: { es: 'La API concentra la autorización: verifica el token y aplica reglas de acceso comunes.', en: 'The API centralizes authorization: it verifies the token and applies shared access rules.' },
        why: {
          es: 'Con un único punto de entrada, las reglas se leen, se reutilizan y se prueban juntas. Las pantallas no deciden permisos.',
          en: 'With a single point of entry, rules are read, reused and tested together. Screens do not decide permissions.',
        },
      },
      {
        challenge: { es: 'Mensajes al momento sin exponer la sesión', en: 'Instant messages without exposing the session' },
        decision: { es: 'SSE con el token en una cabecera, nunca en la URL.', en: 'SSE with the token in a header, never in the URL.' },
        why: {
          es: 'El chat solo necesita empujar eventos hacia el navegador: enviar ya es una operación normal de la API. SSE cubre eso con menos piezas que WebSocket.',
          en: 'Chat only needs to push events to the browser: sending is already a normal API operation. SSE covers that with fewer parts than WebSocket.',
        },
      },
      {
        challenge: { es: 'Web y API evolucionan a la vez', en: 'Web and API evolve together' },
        decision: { es: 'Contrato tipado con tRPC y validación con Zod en la entrada.', en: 'A typed contract with tRPC and Zod validation at the boundary.' },
        why: {
          es: 'Un cambio incompatible falla al compilar, y los datos se comprueban también en ejecución. El coste es acoplar ambos lados a TypeScript.',
          en: 'An incompatible change fails at compile time, and data is also checked at runtime. The cost is coupling both sides to TypeScript.',
        },
      },
      {
        challenge: { es: 'Una interfaz en nueve idiomas', en: 'An interface in nine languages' },
        decision: { es: 'La API devuelve códigos de error estables y la web los traduce.', en: 'The API returns stable error codes and the web translates them.' },
        why: {
          es: 'Los textos cambian sin tocar el servidor, y las pruebas comprueban códigos en lugar de frases.',
          en: 'Wording changes without touching the server, and tests check codes instead of sentences.',
        },
      },
    ],
    security: [
      { es: 'Firma del token verificada en el servidor con claves públicas', en: 'Token signature verified on the server with public keys' },
      { es: 'Filtros comunes de visibilidad, bloqueo y moderación', en: 'Shared filters for visibility, blocking and moderation' },
      { es: 'Límites de peticiones, más estrictos en acciones propensas al spam', en: 'Rate limits, stricter on spam-prone actions' },
      { es: 'Orígenes permitidos por lista exacta', en: 'Exact allowlist of origins' },
    ],
    testing: [
      { what: { es: 'Integración', en: 'Integration' }, how: { es: 'Operaciones de la API contra una base PostgreSQL de pruebas.', en: 'API operations against a PostgreSQL test database.' } },
      { what: { es: 'Componentes', en: 'Components' }, how: { es: 'Comportamiento de la interfaz con Vitest.', en: 'Interface behaviour with Vitest.' } },
      { what: { es: 'E2E', en: 'E2E' }, how: { es: 'Recorridos en navegador con Playwright, incluido el teclado.', en: 'Browser journeys with Playwright, including keyboard use.' } },
      { what: { es: 'CI/CD', en: 'CI/CD' }, how: { es: 'GitHub Actions ejecuta las pruebas y verifica la imagen Docker de la API.', en: 'GitHub Actions runs the tests and verifies the API Docker image.' } },
    ],
    limits: [
      { es: 'El tiempo real está pensado para una instancia de la API. Crecer a varias exige un bus compartido, como Redis o LISTEN/NOTIFY.', en: 'Real time is designed for a single API instance. Growing to several requires a shared bus, such as Redis or LISTEN/NOTIFY.' },
      { es: 'El producto disponible es la versión web.', en: 'The product available today is the web version.' },
      { es: 'No publico cifras de uso.', en: 'I do not publish usage figures.' },
    ],
  },
};
