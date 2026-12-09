import type { L } from './i18n';
import type { ShotId } from './products';

/** Recorrido de CircusClick. `path` son las piezas que intervienen, en orden. */
export const tour: { id: string; title: L; text: L; behind: L; path: L[]; shot: ShotId; alt: L }[] = [
  {
    id: 'compra',
    title: { es: 'Compra', en: 'Choose' },
    text: { es: 'El comprador elige zona y cantidad en la venta pública.', en: 'The buyer picks a zone and quantity on the public site.' },
    behind: {
      es: 'La API reserva los lugares durante un tiempo limitado. Taquilla e internet consultan la misma disponibilidad, así que no compiten por el mismo asiento.',
      en: 'The API holds the places for a limited time. Box office and web read the same availability, so they never sell the same seat twice.',
    },
    path: [{ es: 'Venta pública', en: 'Public sales' }, { es: 'Reserva temporal', en: 'Temporary hold' }, { es: 'PostgreSQL', en: 'PostgreSQL' }],
    shot: 'circusclick-zonas',
    alt: { es: 'Mapa de zonas para elegir una entrada', en: 'Seating map used to choose a ticket' },
  },
  {
    id: 'pago',
    title: { es: 'Pago', en: 'Pay' },
    text: { es: 'Revisa el resumen y paga en línea.', en: 'They review the order and pay online.' },
    behind: {
      es: 'La pasarela avisa a la API cuando el pago se aprueba. La confirmación es idempotente: si el aviso llega dos veces, la orden se confirma una sola.',
      en: 'The provider notifies the API when the payment is approved. Confirmation is idempotent: if the notice arrives twice, the order is confirmed once.',
    },
    path: [{ es: 'Resumen de compra', en: 'Order summary' }, { es: 'Pasarela Flow', en: 'Flow provider' }, { es: 'Confirmación idempotente', en: 'Idempotent confirmation' }],
    shot: 'circusclick-resumen',
    alt: { es: 'Reserva creada, con el tiempo restante para pagar', en: 'Reservation created, with the time left to pay' },
  },
  {
    id: 'entrada',
    title: { es: 'Entrada QR', en: 'QR ticket' },
    text: { es: 'Recibe una entrada digital con su propio código.', en: 'They receive a digital ticket with its own code.' },
    behind: {
      es: 'Con el pago confirmado, la plataforma emite las entradas, genera la boleta electrónica y las envía por correo.',
      en: 'Once the payment is confirmed, the platform issues the tickets, creates the electronic receipt and emails them.',
    },
    path: [{ es: 'Emisión de entradas', en: 'Ticket issuing' }, { es: 'Facturación electrónica', en: 'Electronic invoicing' }, { es: 'Correo transaccional', en: 'Transactional email' }],
    shot: 'circusclick-entrada',
    alt: { es: 'Entrada digital válida con código QR', en: 'Valid digital ticket with a QR code' },
  },
  {
    id: 'acceso',
    title: { es: 'Acceso', en: 'Entry' },
    text: { es: 'En la puerta, el personal escanea el código.', en: 'At the door, staff scan the code.' },
    behind: {
      es: 'El control de accesos valida la entrada contra la misma API y la marca como usada. El recuento de asistencia se actualiza con cada ingreso.',
      en: 'Entry control validates the ticket against the same API and marks it as used. Attendance updates with every admission.',
    },
    path: [{ es: 'Control de accesos', en: 'Entry control' }, { es: 'Permisos por rol', en: 'Role permissions' }, { es: 'Entrada usada', en: 'Ticket used' }],
    shot: 'circusclick-acceso',
    alt: { es: 'Control de accesos tras validar una entrada', en: 'Entry control after validating a ticket' },
  },
];
