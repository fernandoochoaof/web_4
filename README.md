# ARKO — E-commerce Modular

Tienda online de alto rendimiento para **Arko Modular**, especializada en mobiliario industrial y ebanistería de alta precisión. Construida con tecnologías de vanguardia como Next.js 15, React 19 y Tailwind CSS 4.

---

## 🚀 Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| **Framework** | Next.js 15 (App Router) |
| **UI Library** | React 19 |
| **Estilos** | Tailwind CSS 4 (Next-gen CSS) |
| **Base de Datos** | PostgreSQL + Prisma 6.19 |
| **Pagos** | MercadoPago SDK v2 |
| **Seguridad** | Bcrypt (Hashing) + 2FA Ready |
| **Validación** | Zod |
| **Iconografía** | Lucide React |

---

## 🛠️ Estructura del Proyecto

```text
ecommerce_project3/
├── app/
│   ├── (store)/            # Tienda (Páginas públicas y cliente)
│   │   ├── catalogo/       # Catálogo completo de productos
│   │   ├── colecciones/    # Filtro por colecciones
│   │   ├── products/[id]/  # Detalle individual de producto
│   │   ├── checkout/       # Proceso de pago dinámico
│   │   ├── login/register/ # Autenticación de clientes
│   │   └── success/failure # Retorno de pasarela de pagos
│   ├── admin/              # Panel administrativo (Protegido)
│   │   ├── inventory/      # Gestión de productos y stock
│   │   ├── hero/           # Personalización visual del sitio
│   │   ├── orders/         # Control y tracking de pedidos
│   │   ├── customers/      # Directorio de clientes
│   │   └── users/          # Gestión de administradores
│   ├── api/                # Endpoints de API y Webhooks
│   └── login-admin/        # Acceso exclusivo para administradores
├── components/             # Componentes modulares y UI reutilizable
├── server/
│   ├── actions/            # Server Actions (Lógica de mutación de datos)
│   ├── services/           # Capa de servicios y queries (Prisma)
│   ├── db/client.ts        # Singleton de Prisma Client
│   └── api/mercadopago.ts  # Configuración SDK de MercadoPago
├── lib/                    # Utilidades, validación de envs y cn()
├── prisma/                 # Schema, migraciones y seeders
└── middleware.ts           # Protección de rutas administrativas
```

---

## ✨ Características Principales

### 1. Panel de Administración Avanzado
- **Dashboard en Tiempo Real:** Visualización de métricas y estados de pedidos.
- **Gestión de Inventario:** CRUD completo de productos con control de SKU y stock automático.
- **Personalización Visual (Hero):** Módulo exclusivo para cambiar tipografías (fuente, peso, tamaño), colores de fondo y gestionar un carrusel dinámico de imágenes mediante JSON.

### 2. Flujo de Pago Inteligente (MercadoPago)
- **Integración con Server Actions:** Creación de preferencias de pago seguras desde el servidor.
- **Webhook Automatizado:** Notificaciones IPN que actualizan el estado de la orden (`APPROVED`, `REJECTED`, `CANCELLED`) y decrementan el stock automáticamente tras una compra exitosa.
- **Atomicidad:** Uso de transacciones de base de datos para evitar inconsistencias en el inventario.

### 3. Seguridad y Acceso
- **Auth Personalizada:** Sistema de sesiones basado en cookies HttpOnly y `admin_session`.
- **Estructura 2FA:** Preparado para autenticación de dos factores (TOTP) en el esquema de base de datos.
- **Middlewares:** Protección robusta de rutas `/admin/*`.

---

## ⚙️ Instalación y Configuración

### 1. Clonar e instalar
```bash
git clone <repo-url>
cd ecommerce_project3
npm install
```

### 2. Variables de Entorno
Crea un archivo `.env.local` basado en `.env.example`:
```env
DATABASE_URL="postgresql://user:pass@localhost:5432/arko"
MP_ACCESS_TOKEN="tu_access_token_de_mercadopago"
MP_WEBHOOK_URL="https://tu-dominio.com/api/mercadopago/webhook"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Base de Datos (Docker)
```bash
docker-compose up -d
npm run db:setup
npm run db:seed     # Inserta datos iniciales de prueba
```

### 4. Desarrollo
```bash
npm run dev
```

---

## 📈 Scripts Disponibles

- `npm run dev`: Inicia el servidor de desarrollo.
- `npm run build`: Genera el cliente Prisma y compila la app.
- `npm run db:setup`: Sincroniza el esquema con la base de datos.
- `npm run db:studio`: Interfaz gráfica para explorar la base de datos.
- `npm run validate`: Ejecuta Type-check, Lint y Prettier.

---

## 🗺️ Roadmap Actualizado
- [x] Migración a Tailwind CSS 4.
- [x] Módulo de personalización dinámica (Hero).
- [ ] Implementación final de 2FA en el login administrativo.
- [ ] Integración con Supabase Storage para imágenes.
- [ ] Sistema de notificaciones por correo (Resend).
