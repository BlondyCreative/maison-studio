# Conectar Maison Studio con Facebook + Instagram

La sección **Métricas** y el botón **Publicar** de la biblioteca usan la Graph API de
Meta. Necesitas tres datos en tu `.env.local`:

```
META_ACCESS_TOKEN=...   # token de Página con permisos pages_*
META_PAGE_ID=...        # id numérico de tu Página de Facebook
META_IG_USER_ID=...     # id de la cuenta de Instagram Business vinculada
META_GRAPH_VERSION=v21.0
```

> ⚠️ El token que compartiste en el chat (app *businessAutomation*) **no sirve**: es un
> token de **usuario** con permisos `ads_management` + `public_profile`. Para publicar y
> leer métricas hace falta un token de **Página** con permisos `pages_*` e `instagram_*`.
> Además quedó expuesto, así que conviene regenerarlo. Sigue estos pasos para crear el correcto.

---

## Requisitos previos

1. **Una Página de Facebook** (no un perfil personal — Meta ya no permite publicar en perfiles).
   Si no tienes, créala en <https://www.facebook.com/pages/create>.
2. **Una cuenta de Instagram Business o Creator**, **vinculada a esa Página**.
   En la app de Instagram: *Configuración → Cuenta → Cambiar a cuenta profesional*, y luego
   vincúlala a la Página desde *Configuración de la Página → Cuentas vinculadas* en Facebook.

---

## Paso 1 — Permisos (Graph API Explorer, rápido para empezar)

1. Entra a <https://developers.facebook.com/tools/explorer/>.
2. Arriba a la derecha elige tu app (**businessAutomation** o la que uses).
3. En **Add a Permission** marca:
   - `pages_show_list`
   - `pages_read_engagement`
   - `pages_manage_posts`
   - `read_insights`
   - `instagram_basic`
   - `instagram_content_publish`
   - `instagram_manage_insights`
   - `business_management`
4. Pulsa **Generate Access Token** y acepta los permisos para tu Página.
   Esto te da un **token de usuario** con los scopes correctos.

## Paso 2 — Obtener el `META_PAGE_ID` y el token de Página

Con ese token de usuario, en el Explorer haz una petición `GET` a:

```
me/accounts?fields=id,name,access_token,instagram_business_account
```

En la respuesta verás tu Página:

```json
{
  "data": [{
    "id": "1234567890",                 ← este es META_PAGE_ID
    "name": "Shoteby State",
    "access_token": "EAA...",           ← este es META_ACCESS_TOKEN (token de Página)
    "instagram_business_account": { "id": "1789..." }  ← este es META_IG_USER_ID
  }]
}
```

> Si `instagram_business_account` no aparece, la cuenta de IG no está vinculada a la Página
> (revisa los requisitos previos).

## Paso 3 — (Recomendado) Token de larga duración

El token de Página del Explorer caduca en ~1–2 h. Para uno que dure ~60 días, intercámbialo:

```bash
curl "https://graph.facebook.com/v21.0/oauth/access_token?grant_type=fb_exchange_token&client_id=TU_APP_ID&client_secret=TU_APP_SECRET&fb_exchange_token=EL_TOKEN_DE_PAGINA"
```

`TU_APP_ID` y `TU_APP_SECRET` están en *App → Settings → Basic* del panel de desarrolladores.
Un token de Página derivado de un token de usuario de larga duración **no caduca** mientras
sigas administrando la Página.

## Paso 4 — Configurar el proyecto

1. Pega los valores en `.env.local`:
   ```
   META_ACCESS_TOKEN=EAA...        (token de Página del Paso 2/3)
   META_PAGE_ID=1234567890
   META_IG_USER_ID=1789...
   META_GRAPH_VERSION=v21.0
   ```
2. Aplica la migración de base de datos:
   ```
   supabase db push
   ```
   (o ejecuta `supabase/migrations/20260608140000_meta_integration.sql` en tu base).
3. Reinicia el servidor: `npm run dev`.

## Paso 5 — Probar

1. Ve a **Crear contenido** → genera y **Guarda en biblioteca** (ahora la imagen se guarda
   en Storage con URL pública, necesaria para publicar).
2. En **Mi biblioteca**, pulsa **Publicar** en una pieza.
3. Abre **Métricas**: a los pocos minutos verás vistas, alcance e interacciones, más el
   resumen automático con recomendaciones.

---

## Notas

- **Modo desarrollo de la app:** mientras la app de Meta esté en modo *Development*, solo
  funcionará con cuentas que tengan un rol en la app (admin/desarrollador/tester). Para usarla
  con otras cuentas hay que pasar **App Review** de los permisos `pages_*` e `instagram_*`.
- Las métricas se leen **en vivo** en cada carga de la página de Métricas. Meta tarda unos
  minutos en reportar insights tras publicar.
- Algunas métricas de IG (p. ej. *impressions*) cambiaron de nombre en versiones recientes;
  el código ya contempla los nombres nuevos (*views*) y degrada con elegancia si alguna falta.
