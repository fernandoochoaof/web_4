# Changelog — Arko E-commerce Professionalization

Todas las mejoras y cambios realizados para profesionalizar el proyecto se detallan a continuación.

## [1.1.0] - 2026-04-15

### Añadido
- **`lib/siteConfig.ts`**: Centralización de la configuración del sitio (SEO, metadatos, enlaces sociales y branding).
- **`app/loading.tsx`**: Componente de carga global para mejorar la percepción de velocidad (Skeleton state).
- **`app/error.tsx`**: Manejo de errores global con UI amigable y opción de recuperación (reset).
- **`CHANGELOG.md`**: Registro histórico de cambios del proyecto.

### Cambios y Mejoras
- **Validación de Entorno**: Refactorización de `lib/env.ts` utilizando **Zod**. Ahora todas las variables de entorno se validan al inicio de la aplicación con tipado estricto.
- **SEO & Metadatos**: Actualización de `app/layout.tsx` para usar `siteConfig` y campos de metadatos profesionales (OpenGraph, Twitter Cards, robots, metadataBase).
- **Webhook de MercadoPago**: Refactorización crítica en `app/api/mercadopago/webhook/route.ts`:
  - Implementación de **Prisma Transactions** para asegurar la atomicidad del pago y el ajuste de stock.
  - Implementación de **Idempotencia**: Se verifica el estado de la orden antes de procesar para evitar decrementos dobles de stock.
  - Manejo de errores más robusto y mapeo de estados exhaustivo.
- **Middleware**: Mejora en `middleware.ts` con mejor estructura, comentarios claros sobre el Edge Runtime y prevención de bucles en `/admin`.
- **Server Actions**: Actualización de `checkoutActions.ts` para utilizar el objeto de entorno validado (`env`) en lugar de `process.env` directo.

### Seguridad
- Validación estricta de variables críticas como `MP_ACCESS_TOKEN` y `NEXTAUTH_SECRET` mediante esquemas de Zod.
- Mejora en la lógica de protección de rutas administrativas.
- Prevención de fugas de stock por reintentos de webhooks fallidos.

---
*Este proyecto ahora cumple con estándares profesionales de producción para Next.js 15 y Prisma 7.*
