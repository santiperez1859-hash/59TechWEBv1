# 59 Tech Premium Web

Web estática premium para 59 Tech con landing one-page inmersiva, esfera canvas scroll-driven, menú Cuenta, pagos internos, panel admin y FacturApp integrado como módulo privado.

## Estructura

- `index.html`: estructura principal, landing, cuenta, pagos y admin.
- `styles.css`: sistema visual responsive, 3D, cuenta, admin y FacturApp iframe.
- `app.js`: routing estático, cuenta local/Supabase-ready, panel admin simplificado, Google/Supabase-ready y esfera.
- `assets/brand/`: logos reales extraídos de `LOGO.zip`.
- `facturapp/index.html`: FacturApp original integrado y repintado con paleta 59 Tech.
- `supabase/schema.sql`: tablas y RLS para producción.
- `netlify.toml`: build estático compatible con Netlify.

## Ejecutar localmente

```bash
npm run dev
```

Abrí `http://localhost:4173`.

## Build

```bash
npm run build
```

El build queda en `dist/`.

## Netlify

Configuración:

```text
Build command: npm run build
Publish directory: dist
Functions directory: netlify/functions
```

## Cuenta y admin

La landing pública muestra solo:

- INICIO
- SERVICIOS
- NOSOTROS
- botón Cuenta

Cuenta abre un panel con Ingresar, Crear cuenta, Pagar servicio, Mi cuenta o Panel interno según sesión. Los clientes no ven accesos internos.

Fallback local para desarrollo:

- Admin: `santiperez1859@gmail.com`
- Clave: configurada en `app.js` solo como hash SHA-256.

Producción debe usar Supabase Auth + `profiles.role = admin`. No pongas contraseñas reales en frontend.

El botón `Conectar con Google` funciona de dos formas:

- En local, crea una sesión cliente con el correo escrito en el campo de login.
- En producción, si configurás Supabase URL + anon key y el proveedor Google en Supabase Auth, usa OAuth real y restaura la sesión al volver.

## Supabase producción

Variables server-side para seed admin:

```bash
SUPABASE_URL=https://TU-PROYECTO.supabase.co
SUPABASE_SERVICE_ROLE_KEY=...
ADMIN_EMAIL=santiperez1859@gmail.com
ADMIN_INITIAL_PASSWORD=...
SEED_ADMIN_TOKEN=un-token-largo-privado
```

En `config.js` solo van valores públicos:

```js
window.FT_CONFIG = {
  supabaseUrl: "https://TU-PROYECTO.supabase.co",
  supabaseAnonKey: "TU_ANON_KEY_PUBLICA",
  mercadoPagoLink: "PENDIENTE_LINK_MERCADO_PAGO",
};
```

## FacturApp

FacturApp está disponible en `/admin` como pestaña `Facturación` para admin. Se carga mediante iframe desde `/facturapp/index.html`.

Notas:

- El link público no aparece en la landing ni en cuentas cliente.
- Como el deploy es estático, la seguridad real de producción debe apoyarse en Supabase/Auth, RLS y backend.
- El HTML original conserva localStorage, import/export, impresión y PDF.
- Se reemplazó la paleta azul/ice por negro, rojo, gris y blanco de 59 Tech, también en la salida de impresión/PDF.
- Los módulos duplicados de clientes, pagos, servicios y facturas se quitaron del admin visible porque FacturApp concentra esa operación.

## Pagos

La página `/pagar` sigue existiendo como ruta interna accesible desde Cuenta. Incluye Prex, Mercado Pago placeholder, QR, efectivo, redes de cobranza y WhatsApp con mensaje prearmado.

## Validación

```bash
npm run build
node tools/verify-local.mjs
```

La verificación headless revisa navegación, Cuenta, login admin, cliente sin admin, FacturApp y canvas no vacío.

## Abrir con doble clic

Para revisar sin comandos, abrí:

```text
abrir-con-google/index.html
```

Esa carpeta es solo para vista rápida local. Para Netlify usá el build normal de `dist/`.
