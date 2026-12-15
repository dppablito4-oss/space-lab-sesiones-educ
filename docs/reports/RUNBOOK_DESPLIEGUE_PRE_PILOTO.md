# Runbook de Despliegue Pre-Piloto (10–20 Docentes)

Checklist operativo para ejecutar de forma coordinada los cambios de Bloque 1 y Bloque 2 antes de abrir el piloto.

## 1. Contención post-exposición (antes de abrir el piloto)
1. Revisar logs de Supabase Edge Functions (`pablito-mailer`, `deepseek-router`, `openai-router`, `gemini-router`) para descartar invocaciones externas no autorizadas previas.
2. Confirmar que ningún archivo servido anteriormente desde la raíz de GitHub Pages (`database_setup.sql`, `backend/`, `supabase/`, `plantilla.html`) contuvo claves o tokens activos; rotar cualquier credencial si hubiera duda.
3. Configurar límites duros de gasto mensual/diario en los paneles de OpenAI, DeepSeek y Gemini mientras `BILLING_ENFORCEMENT` permanezca apagado.

## 2. Secreto interno para routers IA (orden obligatorio)
Para evitar downtime al desplegar los routers protegidos:
1. Generar un secreto aleatorio fuerte (`openssl rand -hex 32`).
2. Guardarlo en Supabase Secrets **antes** del despliegue de funciones:
   ```bash
   supabase secrets set INTERNAL_GATEWAY_SECRET="<secreto-generado>"
   ```
3. Desplegar `ai-gateway` primero y luego `deepseek-router`, `openai-router`, `gemini-router` y `pablito-mailer`:
   ```bash
   supabase functions deploy ai-gateway
   supabase functions deploy deepseek-router openai-router gemini-router pablito-mailer
   ```
4. Verificar que una llamada directa a `deepseek-router` sin `X-Internal-Gateway-Secret` devuelve `403 DIRECT_ROUTER_ACCESS_DENIED`, mientras que `ai-gateway` funciona con normalidad.

## 3. Respaldo, rollback y 2 migraciones SQL pendientes
1. Tomar respaldo cifrado/snapshot de producción y verificar su descarga.
2. Documentar el script o punto de restauración (*rollback*) antes de aplicar cambios de esquema.
3. Ejecutar la suite de validación completa (`Validate & Build` en CI).
4. Aplicar las 2 migraciones SQL pendientes en producción coordinadas con las Edge Functions y el frontend.

## 4. Aislamiento de GitHub Pages (`dist/`) y gobernanza
1. En GitHub → **Settings → Pages → Build and deployment**, cambiar **Source** de *Deploy from a branch (`main` / root)* a **GitHub Actions**.
2. Ejecutar el workflow `Deploy GitHub Pages (dist)` y verificar:
   - `https://sesiones.sypablitodp.site/` carga sin errores de consola.
   - `https://sesiones.sypablitodp.site/database_setup.sql` y `/backend/main.py` devuelven **404**.
3. En GitHub → **Settings → Branches**, activar **Branch Protection** en `main` exigiendo el check `Validate & Build`.
4. Configurar cabecera HTTP `Content-Security-Policy-Report-Only` en Cloudflare/proxy frente a `sesiones.sypablitodp.site` (no mediante `<meta>`).

## 5. Release `v1.4.6` y confirmación de piloto
1. Compilar y publicar la GitHub Release `v1.4.6` con `pablitopyhost.exe`.
2. Actualizar `descargas_landing.html` y `react-ui/src/surfaces/Downloads.tsx` de `v1.4.5` a `v1.4.6` y correr `npm run build:public`.
3. Confirmar recepción real de correos de alerta y validar la lista privada de 10–20 docentes piloto.
