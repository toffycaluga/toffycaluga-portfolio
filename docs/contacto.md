# API de contacto

`POST /api/contact` recibe `name`, `email`, `message` y `website` (campo trampa, vacío) en JSON.

## Límite de peticiones

La API consulta una regla del Firewall de Vercel con el ID `contact-form`.

| Pregunta | Respuesta (documentación de Vercel, 09-12-2026) |
|---|---|
| ¿En qué planes está? | En todos. Hobby permite 1 regla de límite por proyecto, dentro de 3 reglas propias. Pro, 40 |
| ¿Cuánto cuesta? | Hobby incluye 1.000.000 de peticiones permitidas. En Pro se paga por uso: entre 0,50 y 0,80 USD por millón, según la región |
| ¿Qué ventana admite? | De 10 segundos a 10 minutos en Hobby y Pro, con ventana fija y recuento por IP |
| ¿Es global? | No del todo: cada región lleva su contador. Alguien que use varias regiones podría superar el límite |

Solo cuentan los envíos del formulario, así que el uso esperado es mínimo.

### Configuración exacta

1. Proyecto en Vercel > **Firewall** > **Configure** > **+ New Rule**.
2. Nombre: `Formulario de contacto`.
3. **If**: `@vercel/firewall`. **Rate limit ID**: `contact-form`.
4. **Then**: Rate Limit, Fixed Window. Ventana de **600 s**, límite de **5** y clave **IP**.
5. Al superarlo, la acción por defecto (429).
6. **Save Rule** > **Review Changes** > **Publish**. Sin publicar no tiene efecto.

Para que funcione también en los despliegues de prueba:

- Settings > Deployment Protection > **Protection Bypass for Automation**: activado.
- Settings > Environment Variables > **Automatically expose System Environment Variables**: activado.

### Si la regla falta o no responde

El formulario **no envía nada**. Responde 503 y muestra el correo como alternativa. Es intencionado: en un entorno serverless, un contador en memoria no limita, porque cada instancia lleva el suyo.

### Alternativa

Si no quieres usar el Firewall, retira el formulario y deja el correo visible. Es gratis y no requiere servidor. Un contador externo, como Redis, también serviría, pero añade un servicio y una credencial más.

## Variables de entorno

`RESEND_API_KEY`, `CONTACT_TO_EMAIL` y `CONTACT_FROM_EMAIL`. El remitente debe pertenecer a un dominio verificado en Resend.

## Respuestas

| Estado | `error` | Cuándo |
|---|---|---|
| 200 | | Enviado, o campo trampa relleno |
| 400 | `invalid` | Falta un dato, no es válido o supera su longitud |
| 403 | `forbidden` | La petición viene de otro sitio |
| 413 | `too_large` | Cuerpo de más de 20 KB |
| 429 | `too_many` | Límite superado |
| 503 | `unavailable` | Falla Resend, la configuración o el límite |

## Logs

Solo contienen un código, por ejemplo `[contact] resend: validation_error`. Nunca incluyen nombre, correo, mensaje ni IP.

| Código | Qué revisar |
|---|---|
| `rate_limit: not-found` | Falta la regla `contact-form` o no está publicada |
| `rate_limit: blocked` | El Firewall o la protección del despliegue bloquea la comprobación |
| `not_configured` | Falta una variable de entorno |
| `resend: ...` | Error devuelto por Resend |
