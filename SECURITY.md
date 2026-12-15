# Política de Seguridad — Space Lab (`space-lab-sesiones-educ`)

## Versiones con soporte

| Componente | Versión soportada |
| --- | --- |
| Aplicación web (`sesiones.sypablitodp.site`) | Rama `main` desplegada desde `dist/` |
| Motor local (`pablitopyhost`) | Última release estable (`v1.4.x`) |
| Supabase Edge Functions | Rama `main` (`ai-gateway`, routers protegidos por secreto interno y `pablito-mailer`) |

## Cómo reportar una vulnerabilidad

Si detectas una vulnerabilidad de seguridad (exposición de datos, omisión de autenticación/RLS, XSS, abuso de créditos IA o fallos en el motor local):

1. **No abras un issue público** con detalles explotables.
2. Envía un reporte privado al equipo mantenedor indicando pasos de reproducción, impacto y versión afectada.
3. Incluye encabezados o capturas redactando tokens, JWT o contraseñas.

## Controles clave del proyecto

- Las claves de proveedores IA residen únicamente en Supabase Secrets y nunca se exponen al navegador.
- Las llamadas del navegador pasan exclusivamente por `ai-gateway`; los routers por proveedor (`deepseek-router`, `openai-router`, `gemini-router`) exigen el encabezado interno `X-Internal-Gateway-Secret`.
- La publicación web en GitHub Pages usa `scripts/build_pages_dist.py --verify` para servir únicamente `dist/` sin exponer archivos del repositorio.
